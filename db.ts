import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { AdminCertificate, AdminStats, PublicCertificate } from '../src/types';

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_PATH = path.resolve(DATA_DIR, 'kitaballah.sqlite');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS certificates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cert_number INTEGER NOT NULL UNIQUE,
    student_name TEXT NOT NULL,
    description TEXT NOT NULL,
    image_url TEXT NOT NULL,
    likes_count INTEGER NOT NULL DEFAULT 0,
    shares_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS certificate_likes (
    cert_id INTEGER NOT NULL,
    visitor_key TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (cert_id, visitor_key),
    FOREIGN KEY (cert_id) REFERENCES certificates(id) ON DELETE CASCADE
  );
`);

function getMeta(key: string): string | null {
  const row = db.prepare('SELECT value FROM meta WHERE key = ?').get(key) as
    | { value: string }
    | undefined;
  return row ? row.value : null;
}

function setMeta(key: string, value: string): void {
  db.prepare(
    'INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
  ).run(key, value);
}

// Seed the two official certificates on first launch only
const alreadySeeded = getMeta('seeded');
if (!alreadySeeded) {
  const now = new Date().toISOString();
  const countRow = db.prepare('SELECT COUNT(*) AS count FROM certificates').get() as { count: number };

  if (countRow.count === 0) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const insertStmt = db.prepare(`
        INSERT INTO certificates (
          cert_number, student_name, description, image_url,
          likes_count, shares_count, created_at, updated_at
        ) VALUES (?, ?, ?, ?, 0, 0, ?, ?)
      `);

      insertStmt.run(
        1,
        'Mohammed Ali',
        'For outstanding performance in Quran memorization from Surat Al-Mulk, Surat Al-Qalam, and Surat Al-Haqqah. Taught by Aya Ayman.',
        '/assets/aistudio/____1_1120f5c1.jpeg',
        now,
        now,
      );

      insertStmt.run(
        2,
        'Mohammed Ali',
        'Best Award — Certificate of Appreciation for outstanding performance in Quran memorization from Surat Al-Mulk, Surat Al-Qalam, and Surat Al-Haqqah. Taught by Aya Ayman.',
        '/assets/aistudio/____6f61c2d3.jpeg',
        now,
        now,
      );

      setMeta('next_cert_seq', '2');
      setMeta('seeded', '1');
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  } else {
    const maxRow = db.prepare('SELECT COALESCE(MAX(cert_number), 0) AS maxNum FROM certificates').get() as {
      maxNum: number;
    };
    if (!getMeta('next_cert_seq')) {
      setMeta('next_cert_seq', String(maxRow.maxNum));
    }
    setMeta('seeded', '1');
  }
}

export function getNextSeqPreview(): number {
  const raw = getMeta('next_cert_seq');
  const current = raw ? Number.parseInt(raw, 10) : 0;
  return (Number.isFinite(current) && current >= 0 ? current : 0) + 1;
}

export function getClaimedPasscodeHash(): string | null {
  return getMeta('owner_passcode_hash');
}

export function claimOwnerPasscodeOnce(hash: string): boolean {
  db.exec('BEGIN IMMEDIATE');
  try {
    const existing = getMeta('owner_passcode_hash');
    if (existing) {
      db.exec('ROLLBACK');
      return false;
    }
    setMeta('owner_passcode_hash', hash);
    db.exec('COMMIT');
    return true;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

interface RawCertificateRow {
  id: number;
  cert_number: number;
  student_name: string;
  description: string;
  image_url: string;
  likes_count: number;
  shares_count: number;
  created_at: string;
  updated_at: string;
  liked?: number;
}

export function listPublicCertificates(visitorKey: string): PublicCertificate[] {
  const rows = db
    .prepare(
      `
      SELECT
        c.id,
        c.cert_number,
        c.student_name,
        c.description,
        c.image_url,
        c.created_at,
        c.updated_at,
        CASE WHEN l.visitor_key IS NOT NULL THEN 1 ELSE 0 END AS liked
      FROM certificates c
      LEFT JOIN certificate_likes l
        ON l.cert_id = c.id AND l.visitor_key = ?
      ORDER BY c.cert_number ASC
      `,
    )
    .all(visitorKey) as unknown as RawCertificateRow[];

  return rows.map((row) => ({
    id: row.id,
    certNumber: row.cert_number,
    studentName: row.student_name,
    description: row.description,
    imageUrl: row.image_url,
    liked: Boolean(row.liked),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

export function listAdminCertificates(): {
  certificates: AdminCertificate[];
  stats: AdminStats;
} {
  const rows = db
    .prepare(
      `
      SELECT
        id, cert_number, student_name, description, image_url,
        likes_count, shares_count, created_at, updated_at
      FROM certificates
      ORDER BY cert_number ASC
      `,
    )
    .all() as unknown as RawCertificateRow[];

  const certificates: AdminCertificate[] = rows.map((row) => ({
    id: row.id,
    certNumber: row.cert_number,
    studentName: row.student_name,
    description: row.description,
    imageUrl: row.image_url,
    liked: false,
    likesCount: row.likes_count,
    sharesCount: row.shares_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));

  const totalLikes = certificates.reduce((sum, item) => sum + item.likesCount, 0);
  const totalShares = certificates.reduce((sum, item) => sum + item.sharesCount, 0);

  return {
    certificates,
    stats: {
      totalCertificates: certificates.length,
      totalLikes,
      totalShares,
      nextCertNumber: getNextSeqPreview(),
    },
  };
}

export function createCertificate(input: {
  studentName: string;
  description: string;
  imageUrl: string;
}): AdminCertificate {
  const now = new Date().toISOString();
  db.exec('BEGIN IMMEDIATE');
  try {
    const rawSeq = getMeta('next_cert_seq');
    const currentSeq = rawSeq ? Number.parseInt(rawSeq, 10) : 0;
    const nextNumber = (Number.isFinite(currentSeq) && currentSeq >= 0 ? currentSeq : 0) + 1;

    setMeta('next_cert_seq', String(nextNumber));

    const result = db
      .prepare(
        `
        INSERT INTO certificates (
          cert_number, student_name, description, image_url,
          likes_count, shares_count, created_at, updated_at
        ) VALUES (?, ?, ?, ?, 0, 0, ?, ?)
        `,
      )
      .run(nextNumber, input.studentName, input.description, input.imageUrl, now, now);

    db.exec('COMMIT');

    return {
      id: Number(result.lastInsertRowid),
      certNumber: nextNumber,
      studentName: input.studentName,
      description: input.description,
      imageUrl: input.imageUrl,
      liked: false,
      likesCount: 0,
      sharesCount: 0,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function updateCertificate(
  certNumber: number,
  input: { studentName: string; description: string; imageUrl?: string },
): { certificate: AdminCertificate; replacedImageUrl: string | null } | null {
  const existing = db
    .prepare('SELECT * FROM certificates WHERE cert_number = ?')
    .get(certNumber) as RawCertificateRow | undefined;

  if (!existing) {
    return null;
  }

  const now = new Date().toISOString();
  const nextImageUrl = input.imageUrl ?? existing.image_url;
  const replacedImageUrl =
    input.imageUrl && existing.image_url !== input.imageUrl ? existing.image_url : null;

  db.prepare(
    `
    UPDATE certificates
    SET student_name = ?, description = ?, image_url = ?, updated_at = ?
    WHERE cert_number = ?
    `,
  ).run(input.studentName, input.description, nextImageUrl, now, certNumber);

  return {
    replacedImageUrl,
    certificate: {
      id: existing.id,
      certNumber: existing.cert_number,
      studentName: input.studentName,
      description: input.description,
      imageUrl: nextImageUrl,
      liked: false,
      likesCount: existing.likes_count,
      sharesCount: existing.shares_count,
      createdAt: existing.created_at,
      updatedAt: now,
    },
  };
}

export function deleteCertificate(certNumber: number): { deletedImageUrl: string } | null {
  const existing = db
    .prepare('SELECT id, image_url FROM certificates WHERE cert_number = ?')
    .get(certNumber) as { id: number; image_url: string } | undefined;

  if (!existing) {
    return null;
  }

  db.prepare('DELETE FROM certificates WHERE cert_number = ?').run(certNumber);
  return { deletedImageUrl: existing.image_url };
}

export function recordCertificateLike(
  certNumber: number,
  visitorKeys: string[],
): 'liked' | 'already_liked' | 'not_found' {
  db.exec('BEGIN IMMEDIATE');
  try {
    const cert = db
      .prepare('SELECT id FROM certificates WHERE cert_number = ?')
      .get(certNumber) as { id: number } | undefined;

    if (!cert) {
      db.exec('ROLLBACK');
      return 'not_found';
    }

    const uniqueKeys = [...new Set(visitorKeys.filter(Boolean))];
    for (const key of uniqueKeys) {
      const existing = db
        .prepare('SELECT 1 FROM certificate_likes WHERE cert_id = ? AND visitor_key = ?')
        .get(cert.id, key);
      if (existing) {
        db.exec('ROLLBACK');
        return 'already_liked';
      }
    }

    const now = new Date().toISOString();
    const primaryKey = uniqueKeys[0];
    if (!primaryKey) {
      db.exec('ROLLBACK');
      return 'already_liked';
    }

    const insertResult = db
      .prepare('INSERT OR IGNORE INTO certificate_likes (cert_id, visitor_key, created_at) VALUES (?, ?, ?)')
      .run(cert.id, primaryKey, now);

    if (insertResult.changes === 0) {
      db.exec('ROLLBACK');
      return 'already_liked';
    }

    db.prepare('UPDATE certificates SET likes_count = likes_count + 1 WHERE id = ?').run(cert.id);
    db.exec('COMMIT');
    return 'liked';
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function recordCertificateShare(certNumber: number): boolean {
  const result = db
    .prepare('UPDATE certificates SET shares_count = shares_count + 1 WHERE cert_number = ?')
    .run(certNumber);
  return result.changes > 0;
}
