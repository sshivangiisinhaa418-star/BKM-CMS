const express = require('express');
const crypto = require('node:crypto');
const { getDb, hashPassword, verifyPassword, logAudit } = require('../db');
const { loginRateLimiter, extractBearerToken } = require('../middleware/security');
const { isValidEmail, validatePasswordStrength } = require('../middleware/validate');

const router = express.Router();

router.post('/login', loginRateLimiter, (req, res) => {
  const { email, password } = req.body || {};
  if (!isValidEmail(email) || typeof password !== 'string' || !password) {
    return res.status(400).json({ error: 'Valid email address and password are required.' });
  }
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE lower(email) = lower(?)').get(email.trim());
  if (!user || !verifyPassword(password, user.password_hash)) {
    logAudit('Auth', 'Failed Sign-In', 'Session', email.trim(), `IP: ${req.ip || 'local'}`);
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  if (user.status !== 'active') {
    return res.status(403).json({ error: 'This account is currently inactive. Contact an administrator.' });
  }

  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const ttlHours = Number(process.env.SESSION_TTL_HOURS || 24 * 7);
  const expiresAt = new Date(now.getTime() + 1000 * 60 * 60 * ttlHours).toISOString();

  db.prepare('INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)').run(
    token,
    user.id,
    expiresAt,
    now.toISOString()
  );
  db.prepare('UPDATE users SET last_login = ? WHERE id = ?').run(now.toISOString(), user.id);
  logAudit(user.name, 'Signed In', 'Session', user.email, `Role: ${user.role}`);

  res.json({
    token,
    expiresAt,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      status: user.status,
    },
  });
});

router.get('/me', (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Not authenticated.' });
  res.json({
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      department: req.user.department,
      status: req.user.status,
    },
  });
});

router.post('/change-password', (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Sign in first to change your password.' });
  const { currentPassword, newPassword } = req.body || {};
  const strengthError = validatePasswordStrength(newPassword);
  if (strengthError) return res.status(400).json({ error: strengthError });

  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user || !verifyPassword(currentPassword || '', user.password_hash)) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }

  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(newPassword), user.id);
  // Revoke all OTHER active sessions for safety
  const currentToken = extractBearerToken(req);
  if (currentToken) {
    db.prepare('DELETE FROM sessions WHERE user_id = ? AND token != ?').run(user.id, currentToken);
  }
  logAudit(user.name, 'Changed Password', 'Security', user.email, 'Revoked other active sessions');
  res.json({ ok: true, message: 'Password updated and other sessions revoked.' });
});

router.post('/logout', (req, res) => {
  const token = extractBearerToken(req);
  if (token) {
    getDb().prepare('DELETE FROM sessions WHERE token = ?').run(token);
  }
  res.json({ ok: true });
});

router.post('/logout-all', (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Not authenticated.' });
  getDb().prepare('DELETE FROM sessions WHERE user_id = ?').run(req.user.id);
  logAudit(req.user.name, 'Signed Out All', 'Session', req.user.email, 'Revoked all active tokens');
  res.json({ ok: true });
});

module.exports = router;
