import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import {
  claimInitialPasscode,
  extractBearerToken,
  getAuthMode,
  issueOwnerToken,
  parseCookieHeader,
  requireOwnerAuth,
  signVisitorId,
  verifyOwnerPasscode,
  verifyOwnerToken,
  verifySignedVisitorCookie,
} from './server/auth';
import {
  UPLOADS_DIR,
  createCertificate,
  deleteCertificate,
  listAdminCertificates,
  listPublicCertificates,
  recordCertificateLike,
  recordCertificateShare,
  updateCertificate,
} from './server/db';

dotenv.config();

const PORT = 3000;
const VISITOR_COOKIE_NAME = 'kb_visitor';

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

// Simple in-memory rate limiter for owner login attempts
const loginFailures = new Map<string, { count: number; resetAt: number }>();
const LOGIN_WINDOW_MS = 5 * 60 * 1000;
const MAX_LOGIN_FAILURES = 15;

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const entry = loginFailures.get(ip);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    loginFailures.delete(ip);
    return false;
  }
  return entry.count >= MAX_LOGIN_FAILURES;
}

function recordLoginFailure(ip: string): void {
  const now = Date.now();
  const entry = loginFailures.get(ip);
  if (!entry || now > entry.resetAt) {
    loginFailures.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearLoginFailures(ip: string): void {
  loginFailures.delete(ip);
}

function isHttpsRequest(req: express.Request): boolean {
  return req.secure || req.headers['x-forwarded-proto'] === 'https';
}

function resolveOrIssueVisitor(req: express.Request, res: express.Response): {
  primaryKey: string;
  fallbackIpKey: string;
  hadCookie: boolean;
} {
  const cookies = parseCookieHeader(req.headers.cookie);
  let visitorId = verifySignedVisitorCookie(cookies[VISITOR_COOKIE_NAME]);
  const hadCookie = Boolean(visitorId);

  if (!visitorId) {
    visitorId = crypto.randomUUID();
    const signed = signVisitorId(visitorId);
    const cookieParts = [
      `${VISITOR_COOKIE_NAME}=${encodeURIComponent(signed)}`,
      'Path=/',
      'HttpOnly',
      `Max-Age=${60 * 60 * 24 * 365}`,
    ];
    if (isHttpsRequest(req)) {
      cookieParts.push('SameSite=None', 'Secure', 'Partitioned');
    } else {
      cookieParts.push('SameSite=Lax');
    }
    res.setHeader('Set-Cookie', cookieParts.join('; '));
  }

  const ua = String(req.headers['user-agent'] || '');
  const fallbackHash = crypto
    .createHash('sha256')
    .update(`${getClientIp(req)}|${ua}`)
    .digest('hex');

  return {
    primaryKey: hadCookie ? `cookie:${visitorId}` : `ip:${fallbackHash}`,
    fallbackIpKey: `ip:${fallbackHash}`,
    hadCookie,
  };
}

function detectImageExtension(buffer: Buffer, mimeType: string): 'jpg' | 'png' | 'webp' | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff &&
    (mimeType === 'image/jpeg' || mimeType === 'image/jpg')
  ) {
    return 'jpg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    mimeType === 'image/png'
  ) {
    return 'png';
  }

  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP' &&
    mimeType === 'image/webp'
  ) {
    return 'webp';
  }

  return null;
}

function saveUploadedImage(file: Express.Multer.File): string | null {
  const ext = detectImageExtension(file.buffer, file.mimetype);
  if (!ext) return null;

  const filename = `${crypto.randomUUID()}.${ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, filename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    return null;
  }

  fs.writeFileSync(targetPath, file.buffer);
  return `/uploads/${filename}`;
}

function safelyRemoveUploadedFile(imageUrl: string | null | undefined): void {
  if (!imageUrl || !imageUrl.startsWith('/uploads/')) return;
  const filename = imageUrl.slice('/uploads/'.length);
  if (!/^[0-9a-f-]+\.(jpg|png|webp)$/i.test(filename)) return;
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) return;
  if (fs.existsSync(resolved)) {
    fs.unlinkSync(resolved);
  }
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 8 * 1024 * 1024,
    files: 1,
  },
});

// Serve uploaded certificate images safely from disk
app.get('/uploads/:filename', (req, res) => {
  const { filename } = req.params;
  if (!/^[0-9a-f-]+\.(jpg|png|webp)$/i.test(filename)) {
    res.status(404).end();
    return;
  }
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).end();
    return;
  }
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.sendFile(resolved);
});

// Public certificate listing (strictly omits likesCount and sharesCount)
app.get('/api/certificates', (req, res) => {
  const visitor = resolveOrIssueVisitor(req, res);
  const items = listPublicCertificates(
    visitor.hadCookie ? visitor.primaryKey : visitor.fallbackIpKey,
  );
  res.json({ certificates: items });
});

// Public single-like per visitor per certificate (server-enforced)
app.post('/api/certificates/:certNumber/like', (req, res) => {
  const certNumber = Number.parseInt(req.params.certNumber, 10);
  if (!Number.isSafeInteger(certNumber) || certNumber <= 0) {
    res.status(400).json({ error: 'invalid_certificate_number' });
    return;
  }

  const visitor = resolveOrIssueVisitor(req, res);
  const keysToCheck = visitor.hadCookie
    ? [visitor.primaryKey, visitor.fallbackIpKey]
    : [visitor.fallbackIpKey];

  const outcome = recordCertificateLike(certNumber, keysToCheck);
  if (outcome === 'not_found') {
    res.status(404).json({ error: 'certificate_not_found' });
    return;
  }
  if (outcome === 'already_liked') {
    res.status(409).json({ error: 'already_liked', liked: true });
    return;
  }

  res.json({ liked: true });
});

// Public share tracking
app.post('/api/certificates/:certNumber/share', (req, res) => {
  const certNumber = Number.parseInt(req.params.certNumber, 10);
  if (!Number.isSafeInteger(certNumber) || certNumber <= 0) {
    res.status(400).json({ error: 'invalid_certificate_number' });
    return;
  }

  const updated = recordCertificateShare(certNumber);
  if (!updated) {
    res.status(404).json({ error: 'certificate_not_found' });
    return;
  }

  res.json({ ok: true });
});

// Auth status
app.get('/api/auth/status', (req, res) => {
  const token = extractBearerToken(req);
  res.json({
    authenticated: verifyOwnerToken(token),
    mode: getAuthMode(),
  });
});

// First-run atomic passcode claim (only active if ACADEMY_OWNER_PASSCODE env is unset and unclaimed)
app.post('/api/auth/claim', (req, res) => {
  if (getAuthMode() !== 'unclaimed') {
    res.status(409).json({ error: 'already_configured' });
    return;
  }

  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
  if (passcode.length < 6 || passcode.length > 128) {
    res.status(400).json({ error: 'invalid_passcode_length' });
    return;
  }

  const claimed = claimInitialPasscode(passcode);
  if (!claimed) {
    res.status(409).json({ error: 'already_configured' });
    return;
  }

  const session = issueOwnerToken();
  res.json({ token: session.token, expiresAt: session.expiresAt, mode: getAuthMode() });
});

// Owner login
app.post('/api/auth/login', (req, res) => {
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    res.status(429).json({ error: 'too_many_attempts' });
    return;
  }

  const mode = getAuthMode();
  if (mode === 'unclaimed') {
    res.status(409).json({ error: 'setup_required' });
    return;
  }

  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
  if (!verifyOwnerPasscode(passcode)) {
    recordLoginFailure(ip);
    res.status(401).json({ error: 'invalid_passcode' });
    return;
  }

  clearLoginFailures(ip);
  const session = issueOwnerToken();
  res.json({ token: session.token, expiresAt: session.expiresAt, mode });
});

// Protected Owner Dashboard endpoints
app.get('/api/admin/certificates', requireOwnerAuth, (_req, res) => {
  const data = listAdminCertificates();
  res.json(data);
});

app.post(
  '/api/admin/certificates',
  requireOwnerAuth,
  (req, res, next) => {
    upload.single('image')(req, res, (err) => {
      if (err) {
        res.status(400).json({ error: 'invalid_image_upload' });
        return;
      }
      next();
    });
  },
  (req, res) => {
    const studentName = typeof req.body?.studentName === 'string' ? req.body.studentName.trim() : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';

    if (!studentName || studentName.length > 160) {
      res.status(400).json({ error: 'student_name_required' });
      return;
    }
    if (!description || description.length > 1000) {
      res.status(400).json({ error: 'description_required' });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: 'image_required' });
      return;
    }

    const imageUrl = saveUploadedImage(req.file);
    if (!imageUrl) {
      res.status(400).json({ error: 'invalid_image_format' });
      return;
    }

    const created = createCertificate({ studentName, description, imageUrl });
    res.status(201).json({ certificate: created });
  },
);

app.put(
  '/api/admin/certificates/:certNumber',
  requireOwnerAuth,
  (req, res, next) => {
    upload.single('image')(req, res, (err) => {
      if (err) {
        res.status(400).json({ error: 'invalid_image_upload' });
        return;
      }
      next();
    });
  },
  (req, res) => {
    const certNumber = Number.parseInt(req.params.certNumber, 10);
    if (!Number.isSafeInteger(certNumber) || certNumber <= 0) {
      res.status(400).json({ error: 'invalid_certificate_number' });
      return;
    }

    const studentName = typeof req.body?.studentName === 'string' ? req.body.studentName.trim() : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';

    if (!studentName || studentName.length > 160) {
      res.status(400).json({ error: 'student_name_required' });
      return;
    }
    if (!description || description.length > 1000) {
      res.status(400).json({ error: 'description_required' });
      return;
    }

    let nextImageUrl: string | undefined;
    if (req.file) {
      const saved = saveUploadedImage(req.file);
      if (!saved) {
        res.status(400).json({ error: 'invalid_image_format' });
        return;
      }
      nextImageUrl = saved;
    }

    const result = updateCertificate(certNumber, {
      studentName,
      description,
      imageUrl: nextImageUrl,
    });

    if (!result) {
      if (nextImageUrl) safelyRemoveUploadedFile(nextImageUrl);
      res.status(404).json({ error: 'certificate_not_found' });
      return;
    }

    if (result.replacedImageUrl) {
      safelyRemoveUploadedFile(result.replacedImageUrl);
    }

    res.json({ certificate: result.certificate });
  },
);

app.delete('/api/admin/certificates/:certNumber', requireOwnerAuth, (req, res) => {
  const certNumber = Number.parseInt(req.params.certNumber, 10);
  if (!Number.isSafeInteger(certNumber) || certNumber <= 0) {
    res.status(400).json({ error: 'invalid_certificate_number' });
    return;
  }

  const deleted = deleteCertificate(certNumber);
  if (!deleted) {
    res.status(404).json({ error: 'certificate_not_found' });
    return;
  }

  safelyRemoveUploadedFile(deleted.deletedImageUrl);
  res.json({ ok: true, deletedCertNumber: certNumber });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kitaballah Academy server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
