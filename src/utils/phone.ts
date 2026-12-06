/**
 * Normalizes Indonesian mobile phone numbers (e.g. +62812..., 62812..., 0812-3456-7890)
 * into canonical local format starting with `08` (e.g. `081234567890`).
 */
export function normalizeIndonesianPhone(raw: string): string {
  const cleaned = String(raw ?? '')
    .trim()
    .replace(/[\s\-().]/g, '');

  if (cleaned.startsWith('+62')) {
    return '0' + cleaned.slice(3);
  }
  if (cleaned.startsWith('62')) {
    return '0' + cleaned.slice(2);
  }
  return cleaned;
}

/**
 * Validates canonical Indonesian mobile phone format:
 * starts with `08`, second digit `1-9`, total length 10-14 digits.
 */
export function isValidIndonesianPhone(raw: string): boolean {
  const normalized = normalizeIndonesianPhone(raw);
  return /^08[1-9][0-9]{7,11}$/.test(normalized);
}

/**
 * Formats a canonical Indonesian phone number for readable UI display (e.g. 0812-3456-7890).
 */
export function formatIndonesianPhone(raw: string): string {
  const n = normalizeIndonesianPhone(raw);
  if (n.length <= 4) return n;
  if (n.length <= 8) return `${n.slice(0, 4)}-${n.slice(4)}`;
  return `${n.slice(0, 4)}-${n.slice(4, 8)}-${n.slice(8)}`;
}

/**
 * Computes a deterministic SHA-256 hex digest of a normalized Indonesian phone number
 * for privacy-preserving 1-phone-1-account uniqueness enforcement in Firestore.
 */
export async function hashNormalizedPhone(raw: string): Promise<string> {
  const normalized = normalizeIndonesianPhone(raw);
  const bytes = new TextEncoder().encode(`eduvai_phone_v1:${normalized}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export const PHONE_AUTH_EMAIL_DOMAIN = 'phone.eduvai.app';

export function phoneToFirebaseEmail(raw: string): string {
  return `${normalizeIndonesianPhone(raw)}@${PHONE_AUTH_EMAIL_DOMAIN}`;
}

export function isSyntheticPhoneAuthEmail(email?: string | null): boolean {
  return Boolean(email && /^08[1-9][0-9]{7,11}@phone\.eduvai\.app$/.test(email));
}
