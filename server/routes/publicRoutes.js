const express = require('express');
const crypto = require('node:crypto');
const { getDb } = require('../db');
const { requirePublicApiKey } = require('../middleware/security');

const router = express.Router();

// Optional API key check on all public read endpoints (active when PUBLIC_API_KEY env var is set)
router.use(requirePublicApiKey);

function sendWithEtag(req, res, payload, maxAgeSec = 60) {
  const json = JSON.stringify(payload);
  const etag = `"${crypto.createHash('sha256').update(json).digest('hex').slice(0, 16)}"`;
  res.setHeader('ETag', etag);
  res.setHeader('Cache-Control', `public, max-age=${maxAgeSec}, stale-while-revalidate=300`);
  if (req.headers['if-none-match'] === etag) {
    return res.status(304).end();
  }
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  return res.send(json);
}

router.get('/pages', (req, res) => {
  const rows = getDb()
    .prepare("SELECT * FROM pages WHERE status = 'published' ORDER BY section_slug, sort_order")
    .all();
  sendWithEtag(req, res, {
    company: 'BKM Industries Limited',
    updatedAt: rows.reduce((latest, r) => (r.updated_at > latest ? r.updated_at : latest), ''),
    count: rows.length,
    pages: rows.map((r) => ({
      sectionSlug: r.section_slug,
      pageSlug: r.page_slug,
      sectionLabel: r.section_label,
      pageLabel: r.page_label,
      pageTitle: r.page_title,
      mainHeading: r.main_heading,
      urlSlug: r.url_slug,
      version: Number(r.version || 1),
      seo: {
        title: r.seo_title,
        description: r.seo_description,
        ogImage: r.featured_image,
        ogImageAlt: r.featured_image_alt,
      },
      publishedAt: r.published_at,
      content: JSON.parse(r.content_json || '{}'),
    })),
  });
});

router.get('/pages/:section/:slug', (req, res) => {
  const { section, slug } = req.params;
  const preview = req.query.preview === '1';
  const row = getDb()
    .prepare('SELECT * FROM pages WHERE section_slug = ? AND page_slug = ?')
    .get(section, slug);
  if (!row) return res.status(404).json({ error: 'Page not found.' });
  if (row.status !== 'published' && !preview) {
    return res.status(404).json({ error: 'This page is not published yet.' });
  }
  const contentJson = preview && row.draft_json ? row.draft_json : row.content_json;
  const payload = {
    sectionSlug: row.section_slug,
    pageSlug: row.page_slug,
    sectionLabel: row.section_label,
    pageLabel: row.page_label,
    pageTitle: row.page_title,
    mainHeading: row.main_heading,
    urlSlug: row.url_slug,
    status: row.status,
    version: Number(row.version || 1),
    isPreview: preview,
    seo: {
      title: row.seo_title,
      description: row.seo_description,
      ogImage: row.featured_image,
      ogImageAlt: row.featured_image_alt,
    },
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
    content: JSON.parse(contentJson || '{}'),
  };
  if (preview) {
    res.setHeader('Cache-Control', 'no-store');
    return res.json(payload);
  }
  return sendWithEtag(req, res, payload);
});

router.get('/navigation', (req, res) => {
  const rows = getDb()
    .prepare('SELECT * FROM navigation WHERE is_visible = 1 ORDER BY location, sort_order')
    .all();
  const buildTree = (location) => {
    const locRows = rows.filter((r) => r.location === location);
    const parents = locRows.filter((r) => !r.parent_id);
    return parents.map((p) => ({
      id: p.id,
      label: p.label,
      url: p.url,
      openNewTab: Boolean(p.open_new_tab),
      children: locRows
        .filter((c) => c.parent_id === p.id)
        .map((c) => ({ id: c.id, label: c.label, url: c.url, openNewTab: Boolean(c.open_new_tab) })),
    }));
  };
  sendWithEtag(req, res, { header: buildTree('header'), footer: buildTree('footer') }, 120);
});

router.get('/settings', (req, res) => {
  const rows = getDb()
    .prepare("SELECT key, value_json FROM settings WHERE key IN ('general', 'seo')")
    .all();
  const out = {};
  for (const r of rows) out[r.key] = JSON.parse(r.value_json);
  sendWithEtag(req, res, out, 120);
});

module.exports = router;
