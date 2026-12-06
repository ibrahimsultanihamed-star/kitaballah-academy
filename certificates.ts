import type { PublicCertificate } from '../types';

/**
 * Normalizes Arabic, Persian, and Latin text for forgiving multilingual search.
 */
export function normalizeSearchText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    // Normalize Arabic/Persian Alef variants
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    // Normalize Persian Yeh / Arabic Yeh / Alef Maksura
    .replace(/[\u06CC\u064A\u0649]/g, '\u064A')
    // Normalize Persian Kaf / Arabic Kaf
    .replace(/\u06A9/g, '\u0643')
    // Normalize Teh Marbuta / Heh
    .replace(/\u0629/g, '\u0647')
    // Strip Arabic diacritics (tashkeel)
    .replace(/[\u064B-\u065F\u0670]/g, '')
    // Convert Arabic-Indic and Extended Arabic-Indic digits to ASCII digits
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0));
}

export function filterCertificates<T extends Pick<PublicCertificate, 'certNumber' | 'studentName'>>(
  certificates: T[],
  rawQuery: string,
): T[] {
  const normalized = normalizeSearchText(rawQuery);
  if (!normalized) {
    return certificates;
  }

  const numericQuery = normalized.replace(/^#/, '');
  const isNumericLookup = /^\d+$/.test(numericQuery);

  return certificates.filter((cert) => {
    const normalizedName = normalizeSearchText(cert.studentName);
    const certNumStr = String(cert.certNumber);

    if (isNumericLookup) {
      return certNumStr === numericQuery || normalizedName.includes(numericQuery);
    }

    return normalizedName.includes(normalized) || `#${certNumStr}`.includes(normalized);
  });
}

export function getNextCertificateNumber(currentSeq: number): number {
  if (!Number.isFinite(currentSeq) || currentSeq < 0) {
    return 1;
  }
  return Math.floor(currentSeq) + 1;
}

export function buildShareUrl(origin: string, certNumber: number): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return `${cleanOrigin}/?cert=${encodeURIComponent(String(certNumber))}`;
}

export function parseCertQueryParam(search: string): number | null {
  const params = new URLSearchParams(search);
  const raw = params.get('cert');
  if (!raw || !/^\d+$/.test(raw.trim())) {
    return null;
  }
  const num = Number.parseInt(raw.trim(), 10);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

export interface CertificateValidationInput {
  studentName: string;
  description: string;
  hasImage: boolean;
}

export type CertificateValidationErrorCode =
  | 'STUDENT_NAME_REQUIRED'
  | 'DESCRIPTION_REQUIRED'
  | 'IMAGE_REQUIRED';

export function validateCertificateInput(
  input: CertificateValidationInput,
): CertificateValidationErrorCode | null {
  if (!input.studentName.trim()) {
    return 'STUDENT_NAME_REQUIRED';
  }
  if (!input.description.trim()) {
    return 'DESCRIPTION_REQUIRED';
  }
  if (!input.hasImage) {
    return 'IMAGE_REQUIRED';
  }
  return null;
}

export function formatWhatsappUrl(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  return `https://wa.me/${digits}`;
}

export function formatMailtoUrl(email: string, subject?: string): string {
  if (!subject?.trim()) {
    return `mailto:${email}`;
  }
  return `mailto:${email}?subject=${encodeURIComponent(subject.trim())}`;
}
