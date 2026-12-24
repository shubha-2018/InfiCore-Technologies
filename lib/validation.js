export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

/**
 * Normalises a phone number to `+<country><number>` or a plain digit string:
 * strips spaces, dashes, dots and parentheses, and converts `00` prefix to `+`.
 */
export function normalizeMobile(value) {
  let raw = String(value || "").trim();
  if (!raw) return "";
  raw = raw.replace(/[\s\-().]/g, "");
  if (raw.startsWith("00")) raw = `+${raw.slice(2)}`;
  return raw;
}

/** Accepts 10–15 digits with an optional leading `+`. */
export function isValidMobile(value) {
  return /^\+?[1-9]\d{9,14}$/.test(normalizeMobile(value));
}

/**
 * Canonical mobile form used for admin accounts: an Indian 10-digit number
 * (starting 6–9) or `91` + 10 digits is stored as `+91XXXXXXXXXX`, so login
 * works whether the admin types the number with or without the +91 prefix.
 */
export function canonicalMobile(value) {
  const n = normalizeMobile(value);
  if (/^[6-9]\d{9}$/.test(n)) return `+91${n}`;
  if (/^91[6-9]\d{9}$/.test(n)) return `+${n}`;
  return n;
}
