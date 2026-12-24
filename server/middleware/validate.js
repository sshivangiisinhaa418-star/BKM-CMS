// Strict input validation helpers (zero external dependencies)

const VALID_SECTIONS = new Set([
  'who-we-are',
  'our-businesses',
  'esg-sustainability',
  'investors',
  'careers',
  'media',
]);
const VALID_PAGE_STATUSES = new Set(['published', 'draft', 'review']);
const VALID_ROLES = new Set(['admin', 'editor', 'reviewer', 'viewer']);
const VALID_USER_STATUSES = new Set(['active', 'inactive']);
const VALID_NAV_LOCATIONS = new Set(['header', 'footer']);

function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  const trimmed = email.trim();
  return trimmed.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

function validatePasswordStrength(password) {
  if (typeof password !== 'string' || password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (password.length > 128) {
    return 'Password must not exceed 128 characters.';
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include at least one letter and one number.';
  }
  return null;
}

function sanitizeUrlSlug(raw, fallbackSection, fallbackSlug) {
  if (typeof raw !== 'string' || !raw.trim()) return `/${fallbackSection}/${fallbackSlug}`;
  let cleaned = raw.trim().replace(/\.\.+/g, '').replace(/[^a-zA-Z0-9\-_/]/g, '');
  if (!cleaned.startsWith('/')) cleaned = `/${cleaned}`;
  cleaned = cleaned.replace(/\/+/g, '/');
  return cleaned.slice(0, 140);
}

function parsePositiveId(value) {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

function safeString(value, maxLen = 500) {
  if (value === undefined || value === null) return '';
  return String(value).trim().slice(0, maxLen);
}

function isSafeHttpOrRelativeUrl(url) {
  if (typeof url !== 'string') return false;
  const t = url.trim();
  if (!t) return true;
  if (t.startsWith('/') && !t.startsWith('//')) return true;
  try {
    const parsed = new URL(t);
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol);
  } catch {
    return false;
  }
}

function isValidIsoDate(val) {
  if (!val) return true;
  const d = new Date(val);
  return !Number.isNaN(d.getTime());
}

module.exports = {
  VALID_SECTIONS,
  VALID_PAGE_STATUSES,
  VALID_ROLES,
  VALID_USER_STATUSES,
  VALID_NAV_LOCATIONS,
  isValidEmail,
  validatePasswordStrength,
  sanitizeUrlSlug,
  parsePositiveId,
  safeString,
  isSafeHttpOrRelativeUrl,
  isValidIsoDate,
};
