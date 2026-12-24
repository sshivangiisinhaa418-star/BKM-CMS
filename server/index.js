const express = require('express');
const cors = require('cors');
const path = require('node:path');
const fs = require('node:fs');
const { initDatabase, getDb, logAudit, DB_PATH } = require('./db');
const { ensureNewSectionsSeeded } = require('./seedNewSections');
const { IMAGES_DIR, DOCS_DIR } = require('./generateAssets');
const {
  requestIdMiddleware,
  securityHeaders,
  apiRateLimiter,
  sanitizePayload,
  requireRole,
  buildCorsOptions,
  extractBearerToken,
} = require('./middleware/security');
const {
  VALID_SECTIONS,
  VALID_PAGE_STATUSES,
  sanitizeUrlSlug,
  parsePositiveId,
  safeString,
  isValidIsoDate,
} = require('./middleware/validate');
const {
  formatPageRow,
  recordRevision,
  pruneSystemData,
  getNextPageCode,
  getSectionLabel,
} = require('./services/contentService');
const { notifyConfiguredWebhook } = require('./services/webhookService');

const authRoutes = require('./routes/authRoutes');
const mediaRoutes = require('./routes/mediaRoutes');
const publicRoutes = require('./routes/publicRoutes');
const adminRoutes = require('./routes/adminRoutes');

initDatabase();
ensureNewSectionsSeeded();

const app = express();
const PORT = Number(process.env.PORT || 4000);

// Hardened Express settings
app.disable('x-powered-by');
app.set('trust proxy', 1);

// Core middleware pipeline
app.use(requestIdMiddleware);
app.use(securityHeaders);
app.use(express.json({ limit: '10mb' }));
app.use('/api', apiRateLimiter);

// Safe static upload serving (prevents SVG script execution & forces download for DOC/DOCX)
app.use(
  '/uploads',
  express.static(path.join(__dirname, '..', 'uploads'), {
    dotfiles: 'deny',
    maxAge: '7d',
    setHeaders: (res, filePath) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      const ext = path.extname(filePath).toLowerCase();
      if (ext === '.svg') {
        res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox;");
      } else if (['.doc', '.docx'].includes(ext)) {
        res.setHeader('Content-Disposition', 'attachment');
      }
    },
  })
);

// Public read-only website API (open CORS for external corporate website)
app.use('/api/public', cors({ origin: true, methods: ['GET', 'OPTIONS'] }), publicRoutes);

// Admin API CORS policy (respects CORS_ORIGINS allowlist in production)
app.use('/api', cors(buildCorsOptions()));

// Attach authenticated user from Bearer token (if provided and valid)
app.use((req, _res, next) => {
  const token = extractBearerToken(req);
  if (token) {
    const session = getDb()
      .prepare(`
        SELECT s.token, s.expires_at, u.id, u.name, u.email, u.role, u.department, u.status
        FROM sessions s JOIN users u ON u.id = s.user_id
        WHERE s.token = ?
      `)
      .get(token);
    if (session && session.status === 'active' && new Date(session.expires_at) > new Date()) {
      req.user = session;
    }
  }
  next();
});

function actorName(req) {
  return req.user?.name || req.body?.updatedBy || 'Arjun Mehta';
}

// Maintenance & scheduled auto-publishing background jobs
pruneSystemData();
setInterval(pruneSystemData, 15 * 60 * 1000).unref();

function publishDueScheduledPages() {
  try {
    const db = getDb();
    const now = new Date().toISOString();
    const due = db.prepare('SELECT * FROM pages WHERE scheduled_at IS NOT NULL AND scheduled_at <= ?').all(now);
    for (const p of due) {
      const nextContent = p.draft_json || p.content_json;
      const nextVersion = Number(p.version || 1) + 1;
      db.prepare("UPDATE pages SET status = 'published', content_json = ?, draft_json = NULL, scheduled_at = NULL, version = ?, published_at = ?, updated_at = ?, updated_by = 'Scheduler' WHERE id = ?")
        .run(nextContent, nextVersion, now, now, p.id);
      recordRevision(p, 'Scheduled Publish', `Automatically published on schedule (${p.scheduled_at})`, 'Scheduler', { contentJson: nextContent });
      logAudit('Scheduler', 'Scheduled Publish', 'Page', p.page_label, `Published live v${nextVersion} at ${p.url_slug}`);
      notifyConfiguredWebhook('page.published', { sectionSlug: p.section_slug, pageSlug: p.page_slug, urlSlug: p.url_slug, scheduled: true });
    }
  } catch (err) {
    console.error('Scheduler check failed:', err.message);
  }
}
setInterval(publishDueScheduledPages, 30 * 1000).unref();

// Modular feature routes
app.use('/api/auth', authRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api', adminRoutes);

// Dashboard overview
app.get('/api/dashboard', requireRole('viewer'), (_req, res) => {
  const db = getDb();
  const pages = db
    .prepare('SELECT section_slug, section_label, page_slug, page_label, status, updated_at, updated_by, code, scheduled_at, CASE WHEN draft_json IS NOT NULL THEN 1 ELSE 0 END AS has_draft FROM pages ORDER BY section_slug, sort_order')
    .all();
  const mediaStats = db.prepare('SELECT media_type, COUNT(*) AS count, COALESCE(SUM(size_bytes),0) AS bytes FROM media GROUP BY media_type').all();
  const userCount = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  const revisionCount = db.prepare('SELECT COUNT(*) AS c FROM page_revisions').get().c;
  const recentLogs = db.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 10').all();
  const generalRow = db.prepare("SELECT value_json FROM settings WHERE key = 'general'").get();
  const company = generalRow ? JSON.parse(generalRow.value_json) : {};

  const statusCounts = { published: 0, draft: 0, review: 0 };
  const sectionCounts = {};
  for (const p of pages) {
    statusCounts[p.status] = (statusCounts[p.status] || 0) + 1;
    if (!sectionCounts[p.section_slug]) {
      sectionCounts[p.section_slug] = { sectionSlug: p.section_slug, sectionLabel: p.section_label, total: 0, published: 0, drafts: 0 };
    }
    sectionCounts[p.section_slug].total += 1;
    if (p.status === 'published') sectionCounts[p.section_slug].published += 1;
    if (p.status === 'draft' || p.has_draft) sectionCounts[p.section_slug].drafts += 1;
  }

  const imageStat = mediaStats.find((m) => m.media_type === 'image') || { count: 0, bytes: 0 };
  const docStat = mediaStats.find((m) => m.media_type === 'document') || { count: 0, bytes: 0 };

  res.json({
    company,
    totals: {
      pages: pages.length,
      published: statusCounts.published,
      drafts: statusCounts.draft,
      inReview: statusCounts.review,
      pendingDraftEdits: pages.filter((p) => p.has_draft).length,
      scheduled: pages.filter((p) => p.scheduled_at).length,
      revisions: revisionCount,
      images: imageStat.count,
      documents: docStat.count,
      storageBytes: imageStat.bytes + docStat.bytes,
      users: userCount,
    },
    sections: Object.values(sectionCounts),
    recentPages: [...pages]
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
      .slice(0, 6)
      .map((p) => ({
        sectionSlug: p.section_slug,
        sectionLabel: p.section_label,
        pageSlug: p.page_slug,
        pageLabel: p.page_label,
        status: p.status,
        hasDraft: Boolean(p.has_draft),
        scheduledAt: p.scheduled_at || null,
        updatedAt: p.updated_at,
        updatedBy: p.updated_by,
      })),
    recentActivity: recentLogs,
  });
});

// Global Quick Search (Ctrl+K)
app.get('/api/search', requireRole('viewer'), (req, res) => {
  const q = safeString(req.query.q, 80).toLowerCase();
  const db = getDb();
  const pages = db.prepare('SELECT section_slug, section_label, page_slug, page_label, status, url_slug FROM pages').all();
  const media = db.prepare('SELECT id, display_name, url, media_type FROM media LIMIT 60').all();
  const users = db.prepare('SELECT id, name, email, role FROM users').all();
  const match = (s) => !q || String(s || '').toLowerCase().includes(q);

  res.json({
    pages: pages
      .filter((p) => match(p.page_label) || match(p.section_label) || match(p.url_slug))
      .slice(0, 10)
      .map((p) => ({
        sectionSlug: p.section_slug,
        sectionLabel: p.section_label,
        pageSlug: p.page_slug,
        pageLabel: p.page_label,
        status: p.status,
        route: `/content/${p.section_slug}/${p.page_slug}`,
      })),
    media: media
      .filter((m) => match(m.display_name) || match(m.url))
      .slice(0, 6)
      .map((m) => ({ id: m.id, displayName: m.display_name, url: m.url, mediaType: m.media_type })),
    users: users.filter((u) => match(u.name) || match(u.email) || match(u.role)).slice(0, 4),
  });
});

// ============================================================================
// PAGES API (18 core BKM pages + dynamic custom pages)
// ============================================================================
app.get('/api/pages', requireRole('viewer'), (req, res) => {
  const rows = getDb()
    .prepare(`
      SELECT * FROM pages
      ORDER BY
        CASE section_slug
          WHEN 'who-we-are' THEN 1
          WHEN 'our-businesses' THEN 2
          WHEN 'esg-sustainability' THEN 3
          WHEN 'investors' THEN 4
          WHEN 'careers' THEN 5
          WHEN 'media' THEN 6
          ELSE 99
        END,
        sort_order ASC
    `)
    .all();
  res.json({ pages: rows.map((r) => formatPageRow(r, req.query.full === '1')) });
});

app.get('/api/pages/:section/:slug', requireRole('viewer'), (req, res) => {
  const { section, slug } = req.params;
  const row = getDb().prepare('SELECT * FROM pages WHERE section_slug = ? AND page_slug = ?').get(section, slug);
  if (!row) return res.status(404).json({ error: 'Page not found.' });
  res.json({ page: formatPageRow(row, true) });
});

app.post('/api/pages', requireRole('editor'), (req, res) => {
  const sectionSlug = safeString(req.body?.sectionSlug, 40);
  if (!VALID_SECTIONS.has(sectionSlug)) {
    return res.status(400).json({ error: 'Section must be who-we-are, our-businesses, or investors.' });
  }
  const cleanLabel = safeString(req.body?.pageLabel, 100);
  if (!cleanLabel) return res.status(400).json({ error: 'Page label is required.' });
  const pageSlug = cleanLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  if (!pageSlug) return res.status(400).json({ error: 'Unable to derive a valid URL slug.' });

  const db = getDb();
  if (db.prepare('SELECT id FROM pages WHERE section_slug = ? AND page_slug = ?').get(sectionSlug, pageSlug)) {
    return res.status(409).json({ error: 'A page with this slug already exists in that section.' });
  }

  const now = new Date().toISOString();
  const user = actorName(req);
  const sectionLabel = getSectionLabel(sectionSlug);
  const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM pages WHERE section_slug = ?').get(sectionSlug).m;
  const code = getNextPageCode(sectionSlug);
  const urlSlug = `/${sectionSlug}/${pageSlug}`;
  const defaultContent = sanitizePayload({
    introduction: `<p>Enter introduction for <strong>${cleanLabel}</strong>.</p>`,
    contentBlocks: [
      {
        id: `blk-${Date.now()}`,
        heading: cleanLabel,
        description: '<p>Add detailed corporate information, images, or documents using the blocks below.</p>',
        image: '',
        imageAlt: '',
        ctaText: '',
        ctaUrl: '',
      },
    ],
  });

  db.prepare(`
    INSERT INTO pages (
      section_slug, page_slug, section_label, page_label, code, sort_order,
      page_title, main_heading, url_slug, status, seo_title, seo_description,
      featured_image, featured_image_alt, content_json, draft_json,
      is_custom, version, published_at, updated_at, updated_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, '', '', ?, NULL, 1, 1, NULL, ?, ?)
  `).run(
    sectionSlug, pageSlug, sectionLabel, cleanLabel, code, maxOrder + 1,
    safeString(req.body?.pageTitle || `${cleanLabel} | BKM Industries Limited`, 200),
    safeString(req.body?.mainHeading || cleanLabel, 200),
    urlSlug,
    `${cleanLabel} | BKM Industries Limited`,
    `${cleanLabel} — Official page of BKM Industries Limited.`,
    JSON.stringify(defaultContent),
    now, user
  );

  const created = db.prepare('SELECT * FROM pages WHERE section_slug = ? AND page_slug = ?').get(sectionSlug, pageSlug);
  recordRevision(created, 'Created Page', `Created custom page ${urlSlug}`, user);
  logAudit(user, 'Created Page', 'Page', cleanLabel, `Added under ${sectionLabel} (${urlSlug})`);
  res.status(201).json({ page: formatPageRow(created, true) });
});

app.put('/api/pages/:section/:slug', requireRole('editor'), (req, res) => {
  const { section, slug } = req.params;
  const db = getDb();
  const existing = db.prepare('SELECT * FROM pages WHERE section_slug = ? AND page_slug = ?').get(section, slug);
  if (!existing) return res.status(404).json({ error: 'Page not found.' });

  const {
    pageTitle,
    mainHeading,
    urlSlug,
    status,
    seoTitle,
    seoDescription,
    featuredImage,
    featuredImageAlt,
    scheduledAt,
    content,
    expectedVersion,
    mode = 'draft',
  } = req.body || {};

  if (scheduledAt && !isValidIsoDate(scheduledAt)) {
    return res.status(400).json({ error: 'Invalid scheduled publish date.' });
  }

  const currentVersion = Number(existing.version || 1);
  if (expectedVersion !== undefined && Number(expectedVersion) !== currentVersion) {
    return res.status(409).json({
      error: `Version conflict: this page was updated by ${existing.updated_by} (v${currentVersion}). Reload to merge latest changes.`,
      currentVersion,
      updatedAt: existing.updated_at,
      updatedBy: existing.updated_by,
    });
  }

  const sanitizedContent = content ? sanitizePayload(content) : null;
  const now = new Date().toISOString();
  const user = actorName(req);
  const nextVersion = currentVersion + 1;

  const nextPageTitle = pageTitle !== undefined ? safeString(pageTitle, 200) : existing.page_title;
  const nextMainHeading = mainHeading !== undefined ? safeString(mainHeading, 200) : existing.main_heading;
  const nextUrlSlug = urlSlug !== undefined ? sanitizeUrlSlug(urlSlug, section, slug) : existing.url_slug;
  const nextSeoTitle = seoTitle !== undefined ? safeString(seoTitle, 200) : existing.seo_title;
  const nextSeoDescription = seoDescription !== undefined ? safeString(seoDescription, 400) : existing.seo_description;
  const nextFeaturedImage = featuredImage !== undefined ? safeString(featuredImage, 300) : existing.featured_image;
  const nextFeaturedImageAlt = featuredImageAlt !== undefined ? safeString(featuredImageAlt, 240) : existing.featured_image_alt;
  const nextScheduledAt = scheduledAt === undefined ? existing.scheduled_at : (scheduledAt || null);
  const validStatus = status && VALID_PAGE_STATUSES.has(status) ? status : existing.status;

  if (mode === 'publish') {
    const nextContent = sanitizedContent ? JSON.stringify(sanitizedContent) : existing.draft_json || existing.content_json;
    db.prepare(`
      UPDATE pages SET
        page_title = ?, main_heading = ?, url_slug = ?, status = 'published',
        seo_title = ?, seo_description = ?, featured_image = ?, featured_image_alt = ?,
        content_json = ?, draft_json = NULL, scheduled_at = NULL, version = ?, published_at = ?, updated_at = ?, updated_by = ?
      WHERE id = ?
    `).run(nextPageTitle, nextMainHeading, nextUrlSlug, nextSeoTitle, nextSeoDescription, nextFeaturedImage, nextFeaturedImageAlt, nextContent, nextVersion, now, now, user, existing.id);
    recordRevision(existing, 'Published Live', `Published live changes to ${nextUrlSlug}`, user, {
      pageTitle: nextPageTitle,
      mainHeading: nextMainHeading,
      seoTitle: nextSeoTitle,
      seoDescription: nextSeoDescription,
      contentJson: nextContent,
    });
    logAudit(user, 'Published', 'Page', existing.page_label, `Published live v${nextVersion} to ${nextUrlSlug}`);
    notifyConfiguredWebhook('page.published', { sectionSlug: section, pageSlug: slug, urlSlug: nextUrlSlug, version: nextVersion });
  } else if (mode === 'meta') {
    db.prepare(`
      UPDATE pages SET
        page_title = ?, main_heading = ?, url_slug = ?, status = ?,
        seo_title = ?, seo_description = ?, featured_image = ?, featured_image_alt = ?,
        scheduled_at = ?, version = ?, updated_at = ?, updated_by = ?
      WHERE id = ?
    `).run(nextPageTitle, nextMainHeading, nextUrlSlug, validStatus, nextSeoTitle, nextSeoDescription, nextFeaturedImage, nextFeaturedImageAlt, nextScheduledAt, nextVersion, now, user, existing.id);
    logAudit(user, 'Updated SEO', 'Page', existing.page_label, `Updated metadata / status (${validStatus})`);
  } else {
    const nextContentStr = sanitizedContent ? JSON.stringify(sanitizedContent) : existing.content_json;
    const nextStatus = status && VALID_PAGE_STATUSES.has(status) ? status : (existing.status === 'published' ? 'published' : 'draft');
    const isAlreadyPublished = existing.status === 'published' && nextStatus === 'published';

    db.prepare(`
      UPDATE pages SET
        page_title = ?, main_heading = ?, url_slug = ?, status = ?,
        seo_title = ?, seo_description = ?, featured_image = ?, featured_image_alt = ?,
        content_json = ?, draft_json = ?, scheduled_at = ?, version = ?, updated_at = ?, updated_by = ?
      WHERE id = ?
    `).run(
      nextPageTitle, nextMainHeading, nextUrlSlug, nextStatus,
      nextSeoTitle, nextSeoDescription, nextFeaturedImage, nextFeaturedImageAlt,
      isAlreadyPublished ? existing.content_json : nextContentStr,
      isAlreadyPublished ? nextContentStr : null,
      nextScheduledAt, nextVersion, now, user, existing.id
    );
    recordRevision(existing, 'Saved Draft', nextScheduledAt ? `Saved draft (scheduled for ${nextScheduledAt})` : 'Saved draft modifications', user, {
      pageTitle: nextPageTitle,
      mainHeading: nextMainHeading,
      seoTitle: nextSeoTitle,
      seoDescription: nextSeoDescription,
      contentJson: nextContentStr,
    });
    logAudit(user, 'Saved Draft', 'Page', existing.page_label, `Saved draft v${nextVersion}`);
  }

  const updated = db.prepare('SELECT * FROM pages WHERE id = ?').get(existing.id);
  res.json({ page: formatPageRow(updated, true) });
});

app.delete('/api/pages/:section/:slug', requireRole('admin'), (req, res) => {
  const { section, slug } = req.params;
  const db = getDb();
  const existing = db.prepare('SELECT * FROM pages WHERE section_slug = ? AND page_slug = ?').get(section, slug);
  if (!existing) return res.status(404).json({ error: 'Page not found.' });
  if (!existing.is_custom) {
    return res.status(403).json({ error: 'Core BKM Industries pages cannot be deleted. Set status to Draft instead.' });
  }
  db.prepare('DELETE FROM pages WHERE id = ?').run(existing.id);
  logAudit(actorName(req), 'Deleted Page', 'Page', existing.page_label, existing.url_slug);
  res.json({ ok: true });
});

app.post('/api/pages/:section/:slug/discard-draft', requireRole('editor'), (req, res) => {
  const { section, slug } = req.params;
  const db = getDb();
  const existing = db.prepare('SELECT * FROM pages WHERE section_slug = ? AND page_slug = ?').get(section, slug);
  if (!existing) return res.status(404).json({ error: 'Page not found.' });
  db.prepare('UPDATE pages SET draft_json = NULL, scheduled_at = NULL, updated_at = ? WHERE id = ?').run(new Date().toISOString(), existing.id);
  logAudit(actorName(req), 'Discarded Draft', 'Page', existing.page_label, 'Reverted to published content');
  res.json({ page: formatPageRow(db.prepare('SELECT * FROM pages WHERE id = ?').get(existing.id), true) });
});

app.get('/api/pages/:section/:slug/revisions', requireRole('viewer'), (req, res) => {
  const { section, slug } = req.params;
  const db = getDb();
  const page = db.prepare('SELECT id FROM pages WHERE section_slug = ? AND page_slug = ?').get(section, slug);
  if (!page) return res.status(404).json({ error: 'Page not found.' });
  const rows = db
    .prepare('SELECT id, version_number, action, summary, page_title, main_heading, seo_title, author_name, created_at FROM page_revisions WHERE page_id = ? ORDER BY version_number DESC LIMIT 25')
    .all(page.id);
  res.json({
    revisions: rows.map((r) => ({
      id: r.id,
      versionNumber: r.version_number,
      action: r.action,
      summary: r.summary,
      pageTitle: r.page_title,
      mainHeading: r.main_heading,
      seoTitle: r.seo_title,
      authorName: r.author_name,
      createdAt: r.created_at,
    })),
  });
});

app.post('/api/pages/:section/:slug/revisions/:revId/restore', requireRole('editor'), (req, res) => {
  const { section, slug } = req.params;
  const revId = parsePositiveId(req.params.revId);
  if (!revId) return res.status(400).json({ error: 'Invalid revision ID.' });
  const db = getDb();
  const page = db.prepare('SELECT * FROM pages WHERE section_slug = ? AND page_slug = ?').get(section, slug);
  if (!page) return res.status(404).json({ error: 'Page not found.' });
  const rev = db.prepare('SELECT * FROM page_revisions WHERE id = ? AND page_id = ?').get(revId, page.id);
  if (!rev) return res.status(404).json({ error: 'Revision not found.' });

  const now = new Date().toISOString();
  const user = actorName(req);
  const nextVersion = Number(page.version || 1) + 1;
  db.prepare('UPDATE pages SET page_title = ?, main_heading = ?, seo_title = ?, seo_description = ?, draft_json = ?, version = ?, updated_at = ?, updated_by = ? WHERE id = ?')
    .run(rev.page_title, rev.main_heading, rev.seo_title, rev.seo_description, rev.content_json, nextVersion, now, user, page.id);
  recordRevision(page, `Restored v${rev.version_number}`, `Restored revision v${rev.version_number} into draft`, user, {
    pageTitle: rev.page_title,
    mainHeading: rev.main_heading,
    seoTitle: rev.seo_title,
    seoDescription: rev.seo_description,
    contentJson: rev.content_json,
  });
  logAudit(user, 'Restored Revision', 'Page', page.page_label, `Restored version v${rev.version_number}`);
  res.json({ page: formatPageRow(db.prepare('SELECT * FROM pages WHERE id = ?').get(page.id), true) });
});

// Dynamic SEO Sitemap & Robots.txt
app.get('/sitemap.xml', (_req, res) => {
  const db = getDb();
  const generalRow = db.prepare("SELECT value_json FROM settings WHERE key = 'general'").get();
  const baseUrl = (generalRow ? JSON.parse(generalRow.value_json).websiteUrl : 'https://bkmindustries.in').replace(/\/$/, '');
  const pages = db.prepare("SELECT url_slug, updated_at FROM pages WHERE status = 'published' ORDER BY section_slug, sort_order").all();
  const urls = pages
    .map((p) => `  <url>\n    <loc>${baseUrl}${p.url_slug}</loc>\n    <lastmod>${String(p.updated_at).slice(0, 10)}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${p.url_slug.endsWith('about-us') || p.url_slug.endsWith('overview') ? '0.9' : '0.8'}</priority>\n  </url>`)
    .join('\n');
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
});

app.get('/robots.txt', (_req, res) => {
  const seoRow = getDb().prepare("SELECT value_json FROM settings WHERE key = 'seo'").get();
  const txt = seoRow ? JSON.parse(seoRow.value_json).robotsTxt : 'User-agent: *\nAllow: /';
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.send(`${txt}\n`);
});

// Liveness & Readiness Probes
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.get('/api/ready', (_req, res) => {
  try {
    const dbOk = fs.existsSync(DB_PATH);
    fs.accessSync(IMAGES_DIR, fs.constants.W_OK);
    fs.accessSync(DOCS_DIR, fs.constants.W_OK);
    getDb().prepare('SELECT 1 AS ok').get();
    res.json({ ready: dbOk, database: 'ok', uploads: 'writable', timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(503).json({ ready: false, error: err.message });
  }
});

// Unknown API route JSON 404
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: `API endpoint not found: ${req.method} ${req.originalUrl}`, requestId: req.requestId });
});

// Serve production Vite build when present
const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { maxAge: '1h' }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// Structured global error handler (never leaks stack traces in production)
app.use((err, req, res, _next) => {
  const status = err.status || (err.code === 'LIMIT_FILE_SIZE' ? 413 : 400);
  const message =
    err.code === 'LIMIT_FILE_SIZE'
      ? 'Uploaded file exceeds the 25 MB maximum size limit.'
      : process.env.NODE_ENV === 'production' && status >= 500
        ? 'Internal server error.'
        : err.message || 'Unexpected server error.';

  console.error(`[${req.requestId}] ${req.method} ${req.originalUrl} -> ${status}:`, err.message);
  res.status(status).json({ error: message, requestId: req.requestId });
});

const server = app.listen(PORT, () => {
  console.log(`BKM Industries CMS API running at http://localhost:${PORT} (auth: ${process.env.AUTH_REQUIRED === 'true' ? 'strict' : 'studio'})`);
});

// Graceful shutdown
function shutdown(signal) {
  console.log(`Received ${signal}. Closing BKM CMS server gracefully...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 8000).unref();
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
