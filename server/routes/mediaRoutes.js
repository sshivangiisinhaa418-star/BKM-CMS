const express = require('express');
const multer = require('multer');
const path = require('node:path');
const fs = require('node:fs');
const { getDb, logAudit } = require('../db');
const { IMAGES_DIR, DOCS_DIR } = require('../generateAssets');
const { requireRole } = require('../middleware/security');
const { verifyAndSanitizeUpload, safeResolveWithin } = require('../middleware/fileSecurity');
const { parsePositiveId, safeString } = require('../middleware/validate');

const router = express.Router();

function actorName(req) {
  return req.user?.name || req.body?.updatedBy || 'Arjun Mehta';
}

function safeFilename(originalName) {
  const ext = path.extname(originalName).toLowerCase().replace(/[^a-z0-9.]/g, '');
  const base = path
    .basename(originalName, path.extname(originalName))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'asset';
  return `${base}-${Date.now()}${ext}`;
}

function getMediaUsageMap() {
  const db = getDb();
  const usageMap = {};
  const pages = db.prepare('SELECT section_slug, page_slug, page_label, featured_image, content_json, draft_json FROM pages').all();

  const recordUsage = (text, pageLabel, route) => {
    if (!text) return;
    const matches = text.match(/\/uploads\/[a-zA-Z0-9._\-\/]+/g);
    if (!matches) return;
    for (const url of new Set(matches)) {
      if (!usageMap[url]) usageMap[url] = [];
      if (!usageMap[url].some((u) => u.route === route)) {
        usageMap[url].push({ pageLabel, route });
      }
    }
  };

  for (const p of pages) {
    const route = `/content/${p.section_slug}/${p.page_slug}`;
    recordUsage(p.featured_image, p.page_label, route);
    recordUsage(p.content_json, p.page_label, route);
    recordUsage(p.draft_json, `${p.page_label} (Draft)`, route);
  }
  return usageMap;
}

function formatMediaRow(m, usedIn = []) {
  return {
    id: m.id,
    filename: m.filename,
    originalName: m.original_name,
    displayName: m.display_name,
    url: m.url,
    folderId: m.folder_id,
    folderName: m.folder_name || 'Unfiled',
    folderSlug: m.folder_slug || 'unfiled',
    mediaType: m.media_type,
    mimeType: m.mime_type,
    sizeBytes: m.size_bytes,
    width: m.width,
    height: m.height,
    altText: m.alt_text,
    uploadedBy: m.uploaded_by,
    createdAt: m.created_at,
    updatedAt: m.updated_at,
    usedIn,
  };
}

const storage = multer.diskStorage({
  destination: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isDoc = file.mimetype === 'application/pdf' || ['.pdf', '.doc', '.docx'].includes(ext);
    const targetDir = isDoc ? DOCS_DIR : IMAGES_DIR;
    fs.mkdirSync(targetDir, { recursive: true });
    cb(null, targetDir);
  },
  filename: (_req, file, cb) => cb(null, safeFilename(file.originalname)),
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml',
      'application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.pdf', '.doc', '.docx'];
    if (allowed.includes(file.mimetype) && allowedExt.includes(ext)) {
      cb(null, true);
    } else if (allowedExt.includes(ext)) {
      cb(null, true); // Binary magic-byte check immediately follows
    } else {
      cb(new Error('Unsupported file type. Upload JPG, PNG, WebP, GIF, SVG, PDF, DOC, or DOCX.'));
    }
  },
});

// Folders
router.get('/folders', (_req, res) => {
  const rows = getDb()
    .prepare(`
      SELECT f.*, COUNT(m.id) AS count
      FROM media_folders f
      LEFT JOIN media m ON m.folder_id = f.id
      GROUP BY f.id
      ORDER BY f.name ASC
    `)
    .all();
  res.json({ folders: rows });
});

router.post('/folders', requireRole('editor'), (req, res) => {
  const name = safeString(req.body?.name, 80);
  if (!name) return res.status(400).json({ error: 'Folder name is required.' });
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (!slug) return res.status(400).json({ error: 'Folder name must contain letters or numbers.' });
  const now = new Date().toISOString();
  try {
    const result = getDb()
      .prepare('INSERT INTO media_folders (name, slug, created_at) VALUES (?, ?, ?)')
      .run(name, slug, now);
    logAudit(actorName(req), 'Created Folder', 'Media', name, '');
    res.status(201).json({ folder: { id: Number(result.lastInsertRowid), name, slug, count: 0, created_at: now } });
  } catch {
    res.status(409).json({ error: 'A folder with that name already exists.' });
  }
});

router.delete('/folders/:id', requireRole('editor'), (req, res) => {
  const id = parsePositiveId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid folder ID.' });
  const db = getDb();
  const folder = db.prepare('SELECT * FROM media_folders WHERE id = ?').get(id);
  if (!folder) return res.status(404).json({ error: 'Folder not found.' });
  db.prepare('DELETE FROM media_folders WHERE id = ?').run(id);
  logAudit(actorName(req), 'Deleted Folder', 'Media', folder.name, 'Items moved to unfiled');
  res.json({ ok: true });
});

// Media listing
router.get('/', (req, res) => {
  const db = getDb();
  const { type, folderId, search, unusedOnly } = req.query;
  let sql = `
    SELECT m.*, f.name AS folder_name, f.slug AS folder_slug
    FROM media m
    LEFT JOIN media_folders f ON f.id = m.folder_id
    WHERE 1=1
  `;
  const params = [];
  if (type === 'image' || type === 'document') {
    sql += ' AND m.media_type = ?';
    params.push(type);
  }
  if (folderId && folderId !== 'all') {
    if (folderId === 'unfiled') {
      sql += ' AND m.folder_id IS NULL';
    } else {
      const fid = parsePositiveId(folderId);
      if (fid) {
        sql += ' AND m.folder_id = ?';
        params.push(fid);
      }
    }
  }
  if (search) {
    sql += ' AND (lower(m.display_name) LIKE ? OR lower(m.alt_text) LIKE ? OR lower(m.filename) LIKE ?)';
    const q = `%${safeString(search, 120).toLowerCase()}%`;
    params.push(q, q, q);
  }
  sql += ' ORDER BY m.created_at DESC, m.id DESC';

  const usageMap = getMediaUsageMap();
  let items = db.prepare(sql).all(...params).map((m) => formatMediaRow(m, usageMap[m.url] || []));
  if (unusedOnly === '1') items = items.filter((item) => item.usedIn.length === 0);
  res.json({ items });
});

// Secure upload with binary signature check + SVG XSS sanitizer
router.post('/upload', requireRole('editor'), upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });

  const check = verifyAndSanitizeUpload(req.file.path, req.file.originalname);
  if (!check.ok) {
    fs.unlink(req.file.path, () => {});
    return res.status(400).json({ error: check.error });
  }

  const isDoc = check.mediaType === 'document';
  const url = isDoc ? `/uploads/documents/${req.file.filename}` : `/uploads/images/${req.file.filename}`;
  const db = getDb();

  let folderId = parsePositiveId(req.body.folderId);
  if (!folderId) {
    const defaultSlug = isDoc ? 'documents' : 'general';
    folderId = db.prepare('SELECT id FROM media_folders WHERE slug = ?').get(defaultSlug)?.id || null;
  }

  const displayName = safeString(
    req.body.displayName || path.basename(req.file.originalname, path.extname(req.file.originalname)).replace(/[-_]+/g, ' '),
    160
  );
  const altText = safeString(req.body.altText || displayName, 240);
  const stat = fs.statSync(req.file.path);
  const now = new Date().toISOString();
  const user = actorName(req);

  const result = db
    .prepare(`
      INSERT INTO media (filename, original_name, display_name, url, folder_id, media_type, mime_type, size_bytes, alt_text, uploaded_by, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(req.file.filename, safeString(req.file.originalname, 200), displayName, url, folderId, check.mediaType, req.file.mimetype, stat.size, altText, user, now, now);

  const row = db
    .prepare('SELECT m.*, f.name AS folder_name, f.slug AS folder_slug FROM media m LEFT JOIN media_folders f ON f.id = m.folder_id WHERE m.id = ?')
    .get(Number(result.lastInsertRowid));
  logAudit(user, isDoc ? 'Uploaded PDF' : 'Uploaded Image', 'Media', displayName, `${url} (sig: ${check.signature})`);
  res.status(201).json({ item: formatMediaRow(row, []) });
});

router.put('/:id', requireRole('editor'), (req, res) => {
  const id = parsePositiveId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid media ID.' });
  const db = getDb();
  const existing = db.prepare('SELECT * FROM media WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Media item not found.' });

  const { displayName, altText, folderId } = req.body || {};
  const nextFolderId = folderId === undefined
    ? existing.folder_id
    : folderId === null || folderId === ''
      ? null
      : parsePositiveId(folderId);

  db.prepare('UPDATE media SET display_name = ?, alt_text = ?, folder_id = ?, updated_at = ? WHERE id = ?').run(
    displayName !== undefined ? safeString(displayName, 160) : existing.display_name,
    altText !== undefined ? safeString(altText, 240) : existing.alt_text,
    nextFolderId,
    new Date().toISOString(),
    id
  );
  const updated = db
    .prepare('SELECT m.*, f.name AS folder_name, f.slug AS folder_slug FROM media m LEFT JOIN media_folders f ON f.id = m.folder_id WHERE m.id = ?')
    .get(id);
  logAudit(actorName(req), 'Updated Media', 'Media', updated.display_name, 'Updated metadata');
  res.json({ item: formatMediaRow(updated, getMediaUsageMap()[updated.url] || []) });
});

router.post('/:id/replace', requireRole('editor'), upload.single('file'), (req, res) => {
  const id = parsePositiveId(req.params.id);
  if (!req.file) return res.status(400).json({ error: 'Replacement file is required.' });
  if (!id) {
    fs.unlink(req.file.path, () => {});
    return res.status(400).json({ error: 'Invalid media ID.' });
  }
  const db = getDb();
  const existing = db.prepare('SELECT * FROM media WHERE id = ?').get(id);
  if (!existing) {
    fs.unlink(req.file.path, () => {});
    return res.status(404).json({ error: 'Media item not found.' });
  }

  // Enforce same category + binary signature verification + SVG sanitizer
  const check = verifyAndSanitizeUpload(req.file.path, req.file.originalname, existing.media_type);
  if (!check.ok) {
    fs.unlink(req.file.path, () => {});
    return res.status(400).json({ error: check.error });
  }

  const baseDir = existing.media_type === 'document' ? DOCS_DIR : IMAGES_DIR;
  const targetPath = safeResolveWithin(baseDir, existing.filename);
  if (!targetPath) {
    fs.unlink(req.file.path, () => {});
    return res.status(400).json({ error: 'Invalid target file path.' });
  }

  try {
    fs.copyFileSync(req.file.path, targetPath);
    fs.unlinkSync(req.file.path);
  } catch {
    return res.status(500).json({ error: 'Failed to replace file on disk.' });
  }

  const stat = fs.statSync(targetPath);
  db.prepare('UPDATE media SET original_name = ?, mime_type = ?, size_bytes = ?, updated_at = ? WHERE id = ?').run(
    safeString(req.file.originalname, 200),
    req.file.mimetype,
    stat.size,
    new Date().toISOString(),
    id
  );
  logAudit(actorName(req), 'Replaced File', 'Media', existing.display_name, `Replaced ${existing.url}`);
  const updated = db
    .prepare('SELECT m.*, f.name AS folder_name, f.slug AS folder_slug FROM media m LEFT JOIN media_folders f ON f.id = m.folder_id WHERE m.id = ?')
    .get(id);
  res.json({ item: formatMediaRow(updated, getMediaUsageMap()[updated.url] || []) });
});

router.delete('/:id', requireRole('editor'), (req, res) => {
  const id = parsePositiveId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid media ID.' });
  const force = req.query.force === '1';
  const db = getDb();
  const existing = db.prepare('SELECT * FROM media WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Media item not found.' });

  const usedIn = getMediaUsageMap()[existing.url] || [];
  if (usedIn.length > 0 && !force) {
    return res.status(409).json({
      error: `This file is currently used in ${usedIn.length} page(s): ${usedIn.map((u) => u.pageLabel).join(', ')}.`,
      usedIn,
    });
  }

  const baseDir = existing.media_type === 'document' ? DOCS_DIR : IMAGES_DIR;
  const filePath = safeResolveWithin(baseDir, existing.filename);
  if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
  db.prepare('DELETE FROM media WHERE id = ?').run(id);
  logAudit(actorName(req), 'Deleted Media', 'Media', existing.display_name, existing.url);
  res.json({ ok: true });
});

module.exports = router;
