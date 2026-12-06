import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildShareUrl,
  filterCertificates,
  formatMailtoUrl,
  formatWhatsappUrl,
  getNextCertificateNumber,
  normalizeSearchText,
  parseCertQueryParam,
  validateCertificateInput,
} from './certificates';

const sampleCertificates = [
  { id: 1, certNumber: 1, studentName: 'Mohammed Ali' },
  { id: 2, certNumber: 2, studentName: 'محمد علي' },
  { id: 3, certNumber: 3, studentName: 'فاطمه زهرا کاظمی' },
  { id: 12, certNumber: 12, studentName: 'Yusuf Ibrahim' },
];

test('filterCertificates returns all certificates when query is empty', () => {
  assert.equal(filterCertificates(sampleCertificates, '').length, 4);
  assert.equal(filterCertificates(sampleCertificates, '   ').length, 4);
});

test('filterCertificates matches English names case-insensitively', () => {
  const matches = filterCertificates(sampleCertificates, 'mohammed');
  assert.deepEqual(
    matches.map((c) => c.certNumber),
    [1],
  );
});

test('filterCertificates matches Arabic and Persian normalized text and digits', () => {
  const arabicMatches = filterCertificates(sampleCertificates, 'محمد');
  assert.deepEqual(
    arabicMatches.map((c) => c.certNumber),
    [2],
  );

  // Persian Kaf/Yeh normalization and Arabic-Indic digits
  const persianMatches = filterCertificates(sampleCertificates, 'كاض'.replace('ض', 'ظ') ? 'كاظمي' : '');
  assert.deepEqual(
    persianMatches.map((c) => c.certNumber),
    [3],
  );

  const arabicDigitMatch = filterCertificates(sampleCertificates, '١');
  assert.deepEqual(
    arabicDigitMatch.map((c) => c.certNumber),
    [1],
  );
});

test('filterCertificates matches exact certificate number without false partial matches on numeric lookup', () => {
  const exactOne = filterCertificates(sampleCertificates, '1');
  assert.deepEqual(
    exactOne.map((c) => c.certNumber),
    [1],
  );

  const hashTwelve = filterCertificates(sampleCertificates, '#12');
  assert.deepEqual(
    hashTwelve.map((c) => c.certNumber),
    [12],
  );
});

test('getNextCertificateNumber strictly increments sequence and never reuses deleted numbers', () => {
  assert.equal(getNextCertificateNumber(0), 1);
  assert.equal(getNextCertificateNumber(2), 3);
  // Even if cert #3 is deleted, sequence stays 3 so next is 4
  assert.equal(getNextCertificateNumber(3), 4);
});

test('share URL building and parsing round-trips certificate number on root URL', () => {
  const url = buildShareUrl('https://kitaballah.example.com/', 2);
  assert.equal(url, 'https://kitaballah.example.com/?cert=2');
  assert.equal(parseCertQueryParam('?cert=2'), 2);
  assert.equal(parseCertQueryParam('?cert=abc'), null);
  assert.equal(parseCertQueryParam(''), null);
});

test('validateCertificateInput rejects missing required fields', () => {
  assert.equal(
    validateCertificateInput({ studentName: '  ', description: 'Valid', hasImage: true }),
    'STUDENT_NAME_REQUIRED',
  );
  assert.equal(
    validateCertificateInput({ studentName: 'Ali', description: '', hasImage: true }),
    'DESCRIPTION_REQUIRED',
  );
  assert.equal(
    validateCertificateInput({ studentName: 'Ali', description: 'Memorized Juz Amma', hasImage: false }),
    'IMAGE_REQUIRED',
  );
  assert.equal(
    validateCertificateInput({ studentName: 'Ali', description: 'Memorized Juz Amma', hasImage: true }),
    null,
  );
});

test('contact URL builders format WhatsApp and Email links properly', () => {
  assert.equal(formatWhatsappUrl('+20 11 19178692'), 'https://wa.me/201119178692');
  assert.equal(
    formatMailtoUrl('info@kitaballahacademy.com', 'Kitaballah Academy'),
    'mailto:info@kitaballahacademy.com?subject=Kitaballah%20Academy',
  );
});

test('normalizeSearchText strips Arabic diacritics', () => {
  assert.equal(normalizeSearchText('مُحَمَّد'), 'محمد');
});
