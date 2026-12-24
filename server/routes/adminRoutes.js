const express = require('express');
const { getDb, hashPassword, logAudit } = require('../db');
const { requireRole, sanitizePayload } = require('../middleware/security');
const {
  VALID_NAV_LOCATIONS,
  VALID_ROLES,
  VALID_USER_STATUSES,
  isValidEmail,
  validatePasswordStrength,
  parsePositiveId,
  safeString,
  isSafeHttpOrRelativeUrl,
} = require('../middleware/validate');
const { getSystemDiagnostics } = require('../services/contentService');
const { sendSignedWebhook } = require('../services/webhookService');
const { formatPageRow } = require('../services/contentService');

const router = express.Router();

function actorName(req) {
  return req.user?.name || req.body?.updatedBy || 'Arjun Mehta';
}

// ============================================================================
// NAVIGATION MANAGER
// ============================================================================
router.get('/navigation', requireRole('viewer'), (_req, res) => {
  const rows = getDb().prepare('SELECT * FROM navigation ORDER BY location ASC, sort_order ASC, id ASC').all();
  res.json({
    items: rows.map((r) => ({
      id: r.id,
      location: r.location,
      parentId: r.parent_id,
      label: r.label,
      url: r.url,
      sectionSlug: r.section_slug,
      pageSlug: r.page_slug,
      sortOrder: r.sort_order,
      isVisible: Boolean(r.is_visible),
      openNewTab: Boolean(r.open_new_tab),
    })),
  });
});

router.post('/navigation', requireRole('editor'), (req, res) => {
  const location = VALID_NAV_LOCATIONS.has(req.body?.location) ? req.body.location : 'header';
  const label = safeString(req.body?.label, 120);
  const url = safeString(req.body?.url, 300);
  if (!label || !url) return res.status(400).json({ error: 'Label and URL are required.' });
  if (!isSafeHttpOrRelativeUrl(url)) return res.status(400).json({ error: 'Invalid or unsafe destination URL.' });
  const parentId = req.body?.parentId ? parsePositiveId(req.body.parentId) : null;
  const db = getDb();
  const maxOrder = db
    .prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM navigation WHERE location = ? AND (parent_id IS ? OR parent_id = ?)')
    .get(location, parentId, parentId).m;
  const result = db
    .prepare('INSERT INTO navigation (location, parent_id, label, url, section_slug, page_slug, sort_order, is_visible, open_new_tab) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(location, parentId, label, url, req.body?.sectionSlug || null, req.body?.pageSlug || null, maxOrder + 1, req.body?.isVisible === false ? 0 : 1, req.body?.openNewTab ? 1 : 0);
  logAudit(actorName(req), 'Added Nav Link', 'Navigation', label, `${location} → ${url}`);
  res.status(201).json({ id: Number(result.lastInsertRowid) });
});

router.put('/navigation/:id', requireRole('editor'), (req, res) => {
  const id = parsePositiveId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid navigation ID.' });
  const db = getDb();
  const existing = db.prepare('SELECT * FROM navigation WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Navigation item not found.' });
  const label = req.body?.label !== undefined ? safeString(req.body.label, 120) : existing.label;
  const url = req.body?.url !== undefined ? safeString(req.body.url, 300) : existing.url;
  if (!isSafeHttpOrRelativeUrl(url)) return res.status(400).json({ error: 'Invalid or unsafe destination URL.' });
  db.prepare('UPDATE navigation SET label = ?, url = ?, is_visible = ?, open_new_tab = ?, sort_order = ?, parent_id = ? WHERE id = ?').run(
    label,
    url,
    req.body?.isVisible === undefined ? existing.is_visible : req.body.isVisible ? 1 : 0,
    req.body?.openNewTab === undefined ? existing.open_new_tab : req.body.openNewTab ? 1 : 0,
    req.body?.sortOrder ?? existing.sort_order,
    req.body?.parentId === undefined ? existing.parent_id : req.body.parentId,
    id
  );
  logAudit(actorName(req), 'Updated Nav Link', 'Navigation', label, url);
  res.json({ ok: true });
});

router.post('/navigation/reorder', requireRole('editor'), (req, res) => {
  const { items } = req.body || {};
  if (!Array.isArray(items)) return res.status(400).json({ error: 'items array required.' });
  const db = getDb();
  const stmt = db.prepare('UPDATE navigation SET sort_order = ? WHERE id = ?');
  db.exec('BEGIN;');
  try {
    for (const item of items) {
      const id = parsePositiveId(item.id);
      if (id) stmt.run(Number(item.sortOrder) || 0, id);
    }
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    return res.status(500).json({ error: err.message });
  }
  logAudit(actorName(req), 'Reordered Navigation', 'Navigation', 'Menu Order', `Updated ${items.length} items`);
  res.json({ ok: true });
});

router.delete('/navigation/:id', requireRole('editor'), (req, res) => {
  const id = parsePositiveId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid navigation ID.' });
  const db = getDb();
  const existing = db.prepare('SELECT * FROM navigation WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Navigation item not found.' });
  db.prepare('DELETE FROM navigation WHERE id = ?').run(id);
  logAudit(actorName(req), 'Deleted Nav Link', 'Navigation', existing.label, existing.url);
  res.json({ ok: true });
});

// ============================================================================
// USER MANAGEMENT (Strict RBAC: Admin for writes)
// ============================================================================
router.get('/users', requireRole('viewer'), (_req, res) => {
  const rows = getDb()
    .prepare('SELECT id, name, email, role, department, status, last_login, created_at FROM users ORDER BY created_at ASC')
    .all();
  res.json({
    users: rows.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      department: u.department,
      status: u.status,
      lastLogin: u.last_login,
      createdAt: u.created_at,
    })),
  });
});

router.post('/users', requireRole('admin'), (req, res) => {
  const name = safeString(req.body?.name, 100);
  const email = safeString(req.body?.email, 160).toLowerCase();
  const role = VALID_ROLES.has(req.body?.role) ? req.body.role : 'editor';
  const status = VALID_USER_STATUSES.has(req.body?.status) ? req.body.status : 'active';
  const department = safeString(req.body?.department || 'Corporate Communications', 100);
  const password = req.body?.password || '';

  if (!name || !isValidEmail(email)) return res.status(400).json({ error: 'Valid name and email are required.' });
  const pwErr = validatePasswordStrength(password || 'ChangeMe123');
  if (pwErr) return res.status(400).json({ error: pwErr });

  try {
    const result = getDb()
      .prepare('INSERT INTO users (name, email, password_hash, role, department, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(name, email, hashPassword(password || 'ChangeMe123'), role, department, status, new Date().toISOString());
    logAudit(actorName(req), 'Created User', 'User', name, `${email} (${role})`);
    res.status(201).json({ id: Number(result.lastInsertRowid) });
  } catch {
    res.status(409).json({ error: 'A user with this email already exists.' });
  }
});

router.put('/users/:id', requireRole('admin'), (req, res) => {
  const id = parsePositiveId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid user ID.' });
  const db = getDb();
  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'User not found.' });

  const name = req.body?.name !== undefined ? safeString(req.body.name, 100) : existing.name;
  const email = req.body?.email !== undefined ? safeString(req.body.email, 160).toLowerCase() : existing.email;
  if (!isValidEmail(email)) return res.status(400).json({ error: 'Invalid email format.' });
  const role = req.body?.role && VALID_ROLES.has(req.body.role) ? req.body.role : existing.role;
  const status = req.body?.status && VALID_USER_STATUSES.has(req.body.status) ? req.body.status : existing.status;
  const department = req.body?.department !== undefined ? safeString(req.body.department, 100) : existing.department;

  let nextHash = existing.password_hash;
  if (req.body?.password && String(req.body.password).trim().length > 0) {
    const pwErr = validatePasswordStrength(String(req.body.password));
    if (pwErr) return res.status(400).json({ error: pwErr });
    nextHash = hashPassword(String(req.body.password));
  }

  db.prepare('UPDATE users SET name = ?, email = ?, role = ?, department = ?, status = ?, password_hash = ? WHERE id = ?').run(
    name, email, role, department, status, nextHash, id
  );
  if (status === 'inactive') {
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(id);
  }
  logAudit(actorName(req), 'Updated User', 'User', name, `Role: ${role}, Status: ${status}`);
  res.json({ ok: true });
});

router.delete('/users/:id', requireRole('admin'), (req, res) => {
  const id = parsePositiveId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid user ID.' });
  const db = getDb();
  if (db.prepare('SELECT COUNT(*) AS c FROM users').get().c <= 1) {
    return res.status(400).json({ error: 'Cannot delete the last remaining user.' });
  }
  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'User not found.' });
  db.prepare('DELETE FROM users WHERE id = ?').run(id);
  logAudit(actorName(req), 'Deleted User', 'User', existing.name, existing.email);
  res.json({ ok: true });
});

// ============================================================================
// SETTINGS, DIAGNOSTICS, WEBHOOKS & BACKUPS
// ============================================================================
router.get('/settings', requireRole('viewer'), (_req, res) => {
  const rows = getDb().prepare('SELECT * FROM settings').all();
  const settings = {};
  for (const r of rows) settings[r.key] = JSON.parse(r.value_json);
  res.json({ settings });
});

router.put('/settings/:key', requireRole('admin'), (req, res) => {
  const key = safeString(req.params.key, 40).replace(/[^a-zA-Z0-9_\-]/g, '');
  if (!key) return res.status(400).json({ error: 'Invalid settings key.' });
  const cleanValue = sanitizePayload(req.body || {});
  getDb()
    .prepare(`
      INSERT INTO settings (key, value_json, updated_at) VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at
    `)
    .run(key, JSON.stringify(cleanValue), new Date().toISOString());
  logAudit(actorName(req), 'Updated Settings', 'Settings', key, 'Saved configuration updates');
  res.json({ ok: true, key, value: cleanValue });
});

router.post('/settings/test-webhook', requireRole('admin'), async (req, res) => {
  const webhookUrl = safeString(req.body?.webhookUrl, 500);
  if (!webhookUrl) return res.status(400).json({ error: 'Enter a webhook URL first.' });
  try {
    const cfgRow = getDb().prepare("SELECT value_json FROM settings WHERE key = 'integration'").get();
    const secret = cfgRow ? JSON.parse(cfgRow.value_json).webhookSecret || process.env.WEBHOOK_SECRET || '' : '';
    const result = await sendSignedWebhook({ url: webhookUrl, event: 'webhook.test', payload: { test: true }, secret });
    logAudit(actorName(req), 'Tested Webhook', 'Settings', webhookUrl, `HTTP ${result.status} (${result.latencyMs}ms)`);
    res.json(result);
  } catch (err) {
    const isValidation = /blocked|invalid/i.test(err.message || '');
    res.status(isValidation ? 400 : 502).json({ ok: false, error: err.message });
  }
});

router.get('/audit-logs', requireRole('viewer'), (_req, res) => {
  const rows = getDb().prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 80').all();
  res.json({ logs: rows });
});

router.get('/system/diagnostics', requireRole('viewer'), (_req, res) => {
  res.json(getSystemDiagnostics());
});

router.get('/backup/export', requireRole('admin'), (_req, res) => {
  const db = getDb();
  const snapshot = {
    exportedAt: new Date().toISOString(),
    system: 'BKM Industries Limited CMS',
    pages: db.prepare('SELECT * FROM pages').all().map((p) => formatPageRow(p, true)),
    navigation: db.prepare('SELECT * FROM navigation').all(),
    media: db.prepare('SELECT id, filename, display_name, url, folder_id, media_type, mime_type, size_bytes, alt_text, created_at FROM media').all(),
    settings: Object.fromEntries(db.prepare('SELECT key, value_json FROM settings').all().map((r) => [r.key, JSON.parse(r.value_json)])),
  };
  res.setHeader('Content-Disposition', 'attachment; filename="bkm-cms-backup.json"');
  res.json(snapshot);
});

router.post('/backup/restore', requireRole('admin'), (req, res) => {
  const snapshot = req.body;
  if (!snapshot || !Array.isArray(snapshot.pages)) {
    return res.status(400).json({ error: 'Invalid backup snapshot format. Expected { pages: [...] }.' });
  }
  const db = getDb();
  const now = new Date().toISOString();
  const user = actorName(req);
  let restoredPages = 0;

  db.exec('BEGIN;');
  try {
    const updatePage = db.prepare(`
      UPDATE pages SET
        page_title = ?, main_heading = ?, url_slug = ?, status = ?,
        seo_title = ?, seo_description = ?, featured_image = ?, featured_image_alt = ?,
        content_json = ?, updated_at = ?, updated_by = ?
      WHERE section_slug = ? AND page_slug = ?
    `);
    for (const p of snapshot.pages) {
      if (!p.sectionSlug || !p.pageSlug) continue;
      const result = updatePage.run(
        safeString(p.pageTitle || p.pageLabel, 200),
        safeString(p.mainHeading || p.pageLabel, 200),
        safeString(p.urlSlug || `/${p.sectionSlug}/${p.pageSlug}`, 160),
        p.status || 'published',
        safeString(p.seoTitle, 200),
        safeString(p.seoDescription, 400),
        safeString(p.featuredImage, 300),
        safeString(p.featuredImageAlt, 240),
        JSON.stringify(sanitizePayload(p.content || {})),
        now,
        user,
        p.sectionSlug,
        p.pageSlug
      );
      if (result.changes > 0) restoredPages += 1;
    }

    if (snapshot.settings && typeof snapshot.settings === 'object') {
      const upsertSetting = db.prepare(`
        INSERT INTO settings (key, value_json, updated_at) VALUES (?, ?, ?)
        ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at
      `);
      for (const [k, v] of Object.entries(snapshot.settings)) {
        upsertSetting.run(safeString(k, 40), JSON.stringify(sanitizePayload(v)), now);
      }
    }
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    return res.status(500).json({ error: `Restore rolled back: ${err.message}` });
  }
  logAudit(user, 'Restored Backup', 'System', 'JSON Snapshot', `Restored ${restoredPages} page(s)`);
  res.json({ ok: true, restoredPages });
});

module.exports = router;
