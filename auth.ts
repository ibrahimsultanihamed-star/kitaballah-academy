import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import type { AuthMode } from '../src/types';
import { claimOwnerPasscodeOnce, getClaimedPasscodeHash } from './db';

const SIGNING_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

interface SessionPayload {
  role: 'owner';
  exp: number;
  jti: string;
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64').toString('utf8');
}

function signHmac(data: string): string {
  return base64UrlEncode(crypto.createHmac('sha256', SIGNING_SECRET).update(data).digest());
}

function safeEqualStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function getAuthMode(): AuthMode {
  const envPasscode = process.env.ACADEMY_OWNER_PASSCODE?.trim();
  if (envPasscode) {
    return 'env';
  }
  return getClaimedPasscodeHash() ? 'claimed' : 'unclaimed';
}

export function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyScryptHash(passcode: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, storedHex] = parts;
  if (!salt || !storedHex) return false;
  const derived = crypto.scryptSync(passcode, salt, 64);
  const storedBuf = Buffer.from(storedHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function verifyOwnerPasscode(candidate: string): boolean {
  if (!candidate) return false;
  const envPasscode = process.env.ACADEMY_OWNER_PASSCODE?.trim();
  if (envPasscode) {
    return safeEqualStrings(candidate, envPasscode);
  }
  const claimedHash = getClaimedPasscodeHash();
  if (!claimedHash) {
    return false;
  }
  return verifyScryptHash(candidate, claimedHash);
}

export function claimInitialPasscode(passcode: string): boolean {
  if (getAuthMode() !== 'unclaimed') {
    return false;
  }
  const hashed = hashPasscode(passcode);
  return claimOwnerPasscodeOnce(hashed);
}

export function issueOwnerToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload: SessionPayload = {
    role: 'owner',
    exp: expiresAt,
    jti: crypto.randomUUID(),
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = signHmac(encodedPayload);
  return {
    token: `${encodedPayload}.${signature}`,
    expiresAt,
  };
}

export function verifyOwnerToken(token: string | undefined | null): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return false;

  const expectedSig = signHmac(encodedPayload);
  if (!safeEqualStrings(signature, expectedSig)) {
    return false;
  }

  try {
    const payload = JSON.parse(base64UrlDecode(encodedPayload)) as Partial<SessionPayload>;
    return payload.role === 'owner' && typeof payload.exp === 'number' && payload.exp > Date.now();
  } catch {
    return false;
  }
}

export function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || typeof authHeader !== 'string') return null;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

export function requireOwnerAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!verifyOwnerToken(token)) {
    res.status(401).json({ error: 'unauthorized' });
    return;
  }
  next();
}

export function signVisitorId(visitorId: string): string {
  return `${visitorId}.${signHmac(`visitor:${visitorId}`)}`;
}

export function verifySignedVisitorCookie(cookieValue: string | undefined): string | null {
  if (!cookieValue) return null;
  const dotIdx = cookieValue.lastIndexOf('.');
  if (dotIdx <= 0) return null;
  const visitorId = cookieValue.slice(0, dotIdx);
  const sig = cookieValue.slice(dotIdx + 1);
  if (!visitorId || !sig) return null;
  const expected = signHmac(`visitor:${visitorId}`);
  if (!safeEqualStrings(sig, expected)) {
    return null;
  }
  return visitorId;
}

export function parseCookieHeader(header: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!header) return cookies;
  for (const part of header.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = part.slice(0, eqIdx).trim();
    const value = part.slice(eqIdx + 1).trim();
    if (key) {
      cookies[key] = decodeURIComponent(value);
    }
  }
  return cookies;
}
