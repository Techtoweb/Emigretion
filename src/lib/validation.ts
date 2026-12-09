/**
 * Validation constants synchronized verbatim with firebase-blueprint.json
 * and firestore.rules to enforce defensive payload constraints before writes.
 */

export const VALIDATION_LIMITS = {
  idMaxLength: 128,
  nameMaxLength: 120,
  emailMaxLength: 180,
  phoneMaxLength: 32,
  cityMaxLength: 80,
  slugMaxLength: 120,
  titleMaxLength: 160,
  shortTextMaxLength: 240,
  urlMaxLength: 300,
  messageMaxLength: 2000,
  descriptionMaxLength: 5000,
  rlNumberMaxLength: 40,
  refCodeMaxLength: 32,
  maxArrayItems: 12,
  maxFileSizeKb: 10240, // 10 MB
} as const;

export const VALIDATION_PATTERNS = {
  id: /^[a-zA-Z0-9_-]+$/,
  slug: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^[+0-9()\-\s]{7,32}$/,
  dateIso: /^\d{4}-\d{2}-\d{2}$/,
  passport: /^[A-Z0-9-]{5,24}$/,
  rlNumber: /^RL-[0-9]{2,6}$/i,
  refCode: /^CB-[A-Z0-9]{6,16}$/,
} as const;

export const ALLOWED_DOCUMENT_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
] as const;

export function sanitizeString(value: string, maxLength: number): string {
  return value.trim().replace(/\s+/g, ' ').slice(0, maxLength);
}

export function sanitizeMultiline(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, VALIDATION_LIMITS.slugMaxLength);
}

export function generateReferenceCode(prefix: 'APP' | 'CON' | 'TKT'): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `CB-${prefix}${suffix}`;
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length <= VALIDATION_LIMITS.emailMaxLength && VALIDATION_PATTERNS.email.test(trimmed);
}

export function isValidPhone(phone: string): boolean {
  const trimmed = phone.trim();
  return VALIDATION_PATTERNS.phone.test(trimmed);
}

export function isValidPassportNumber(passportNumber: string): boolean {
  const normalized = passportNumber.trim().toUpperCase().replace(/\s+/g, '');
  return VALIDATION_PATTERNS.passport.test(normalized);
}
