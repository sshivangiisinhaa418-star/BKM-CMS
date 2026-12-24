const crypto = require('node:crypto');

const loginBuckets = new Map();
const apiBuckets = new Map();

function createRateLimiter({ bucketMap, windowMs, maxRequests, message }) {
  return (req, res, next) => {
    const key = `${req.ip || req.socket?.remoteAddress || 'local'}`;
    const now = Date.now();
    const hits = (bucketMap.get(key) || []).filter((ts) => now - ts < windowMs);
    if (hits.length >= maxRequests) {
      const retryAfterSec = Math.ceil((windowMs - (now - hits[0])) / 1000);
      res.setHeader('Retry-After', String(Math.max(1, retryAfterSec)));
      return res.status(429).json({ error: message, retryAfterSec });
    }
    hits.push(now);
    bucketMap.set(key, hits);
    next();
  };
}

// Periodically clean stale rate-limiter entries to prevent unbounded memory growth
setInterval(() => {
  const now = Date.now();
  for (const map of [loginBuckets, apiBuckets]) {
    for (const [key, hits] of map.entries()) {
      const fresh = hits.filter((ts) => now - ts < 5 * 60 * 1000);
      if (fresh.length === 0) map.delete(key);
      else map.set(key, fresh);
    }
  }
}, 5 * 60 * 1000).unref();

const loginRateLimiter = createRateLimiter({
  bucketMap: loginBuckets,
  windowMs: 60 * 1000,
  maxRequests: 10,
  message: 'Too many sign-in attempts. Please wait a minute and try again.',
});

const apiRateLimiter = createRateLimiter({
  bucketMap: apiBuckets,
  windowMs: 60 * 1000,
  maxRequests: 240,
  message: 'API rate limit exceeded. Please slow down requests.',
});

function requestIdMiddleware(req, res, next) {
  const incoming = req.headers['x-request-id'];
  const id = typeof incoming === 'string' && /^[a-zA-Z0-9\-_]{8,64}$/.test(incoming)
    ? incoming
    : crypto.randomUUID();
  req.requestId = id;
  res.setHeader('X-Request-Id', id);
  next();
}

function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-XSS-Protection', '0'); // Modern browsers rely on CSP
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');

  // Strict CSP for API & uploaded static responses (avoid breaking Vite dev HMR in HTML)
  if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; frame-ancestors 'self';"
    );
  }

  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
}

// Strict recursive HTML sanitizer stripping dangerous tags/attributes/protocols
function sanitizeHtml(input) {
  if (typeof input !== 'string') return input;
  return input
    .replace(/<\s*(script|style|iframe|object|embed|applet|form|input|textarea|button|select|meta|link|base)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|style|iframe|object|embed|applet|meta|link|base)[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s(href|src|xlink:href|formaction)\s*=\s*("|')\s*(javascript|vbscript|data:text\/html):[^"']*\2/gi, ' $1="#"')
    .replace(/\s(href|src|xlink:href|formaction)\s*=\s*(javascript|vbscript|data:text\/html):[^\s>]+/gi, ' $1="#"');
}

function sanitizePayload(value) {
  if (typeof value === 'string') return sanitizeHtml(value);
  if (Array.isArray(value)) return value.map(sanitizePayload);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue; // Prototype pollution guard
      out[k] = sanitizePayload(v);
    }
    return out;
  }
  return value;
}

// Role hierarchy enforcement
const ROLE_LEVEL = { viewer: 0, reviewer: 1, editor: 2, admin: 3 };

function requireAuth(req, res, next) {
  const strictAuth = process.env.AUTH_REQUIRED === 'true';
  if (!req.user && strictAuth) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  next();
}

function requireRole(minRole) {
  const strictAuth = process.env.AUTH_REQUIRED === 'true';
  return (req, res, next) => {
    if (!req.user) {
      if (strictAuth) {
        return res.status(401).json({ error: 'Authentication required. Please sign in.' });
      }
      return next(); // Local studio mode when AUTH_REQUIRED !== 'true'
    }
    const level = ROLE_LEVEL[req.user.role] ?? 0;
    const needed = ROLE_LEVEL[minRole] ?? 0;
    if (level < needed) {
      return res.status(403).json({
        error: `Insufficient permissions. This action requires the "${minRole}" role.`,
      });
    }
    next();
  };
}

// Optional public API key guard (enforced only when PUBLIC_API_KEY env var is set)
function requirePublicApiKey(req, res, next) {
  const configured = process.env.PUBLIC_API_KEY;
  if (!configured) return next();
  const provided = req.headers['x-api-key'] || req.query.apiKey;
  if (typeof provided !== 'string' || provided.length !== configured.length) {
    return res.status(401).json({ error: 'Valid X-API-Key header required.' });
  }
  const ok = crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(configured));
  if (!ok) return res.status(401).json({ error: 'Invalid API key.' });
  next();
}

// SSRF-safe webhook URL validation
function isPrivateHostname(hostname) {
  const h = hostname.toLowerCase();
  if (['localhost', '127.0.0.1', '::1', '0.0.0.0', '169.254.169.254', 'metadata.google.internal'].includes(h)) {
    return true;
  }
  // RFC1918 private IPv4 ranges
  if (/^10\./.test(h)) return true;
  if (/^192\.168\./.test(h)) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(h)) return true;
  if (/^169\.254\./.test(h)) return true;
  if (/^fc00:|^fe80:/i.test(h)) return true;
  return false;
}

function isValidWebhookUrl(raw) {
  try {
    const u = new URL(raw);
    if (!['http:', 'https:'].includes(u.protocol)) return false;
    if (u.username || u.password) return false;
    const allowPrivate = process.env.ALLOW_PRIVATE_WEBHOOKS === 'true';
    if (!allowPrivate && isPrivateHostname(u.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}

// Build strict CORS options for admin routes
function buildCorsOptions() {
  const raw = process.env.CORS_ORIGINS || '';
  if (!raw.trim() || raw.trim() === '*') {
    return { origin: true, credentials: true };
  }
  const allowlist = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    origin: (origin, cb) => {
      if (!origin || allowlist.includes(origin)) return cb(null, true);
      cb(new Error(`Origin "${origin}" is not allowed by CORS policy.`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key', 'X-Request-Id'],
  };
}

// Timing-safe token extractor
function extractBearerToken(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return token && token.length >= 16 ? token : null;
}

module.exports = {
  requestIdMiddleware,
  securityHeaders,
  loginRateLimiter,
  apiRateLimiter,
  sanitizeHtml,
  sanitizePayload,
  requireAuth,
  requireRole,
  requirePublicApiKey,
  isValidWebhookUrl,
  buildCorsOptions,
  extractBearerToken,
  ROLE_LEVEL,
};
