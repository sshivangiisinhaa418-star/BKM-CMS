const fs = require('node:fs');
const { getDb, DB_PATH } = require('../db');

function formatPageRow(row, includeContent = true) {
  if (!row) return null;
  const base = {
    id: row.id,
    sectionSlug: row.section_slug,
    pageSlug: row.page_slug,
    sectionLabel: row.section_label,
    pageLabel: row.page_label,
    code: row.code,
    sortOrder: row.sort_order,
    pageTitle: row.page_title,
    mainHeading: row.main_heading,
    urlSlug: row.url_slug,
    status: row.status,
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    featuredImage: row.featured_image,
    featuredImageAlt: row.featured_image_alt,
    isCustom: Boolean(row.is_custom),
    version: Number(row.version || 1),
    hasDraft: Boolean(row.draft_json),
    scheduledAt: row.scheduled_at || null,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
    updatedBy: row.updated_by,
  };
  if (includeContent) {
    base.content = JSON.parse(row.content_json || '{}');
    base.draft = row.draft_json ? JSON.parse(row.draft_json) : null;
  }
  return base;
}

function recordRevision(pageRow, action, summary, user, overrides = {}) {
  const db = getDb();
  const maxVer = db.prepare('SELECT COALESCE(MAX(version_number), 0) AS m FROM page_revisions WHERE page_id = ?').get(pageRow.id).m;
  db.prepare(`
    INSERT INTO page_revisions (page_id, version_number, action, summary, page_title, main_heading, seo_title, seo_description, content_json, author_name, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    pageRow.id,
    maxVer + 1,
    action,
    summary,
    overrides.pageTitle ?? pageRow.page_title,
    overrides.mainHeading ?? pageRow.main_heading,
    overrides.seoTitle ?? pageRow.seo_title,
    overrides.seoDescription ?? pageRow.seo_description,
    overrides.contentJson ?? pageRow.content_json,
    user,
    new Date().toISOString()
  );

  // Keep latest 50 revisions per page so SQLite stays lean forever
  db.prepare(`
    DELETE FROM page_revisions
    WHERE page_id = ? AND id NOT IN (
      SELECT id FROM page_revisions WHERE page_id = ? ORDER BY version_number DESC LIMIT 50
    )
  `).run(pageRow.id, pageRow.id);
}

function pruneSystemData() {
  const db = getDb();
  const now = new Date().toISOString();
  const expiredSessions = db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(now);
  db.prepare('DELETE FROM audit_logs WHERE id NOT IN (SELECT id FROM audit_logs ORDER BY id DESC LIMIT 500)').run();
  return { prunedSessions: Number(expiredSessions.changes || 0) };
}

function getSystemDiagnostics() {
  const db = getDb();
  const countOf = (table) => db.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get().c;
  const dbSizeBytes = fs.existsSync(DB_PATH) ? fs.statSync(DB_PATH).size : 0;
  return {
    nodeVersion: process.version,
    uptimeSeconds: Math.floor(process.uptime()),
    authMode: process.env.AUTH_REQUIRED === 'true' ? 'strict' : 'studio-optional',
    database: {
      engine: 'SQLite (node:sqlite WAL)',
      path: DB_PATH,
      sizeBytes: dbSizeBytes,
      tables: {
        pages: countOf('pages'),
        pageRevisions: countOf('page_revisions'),
        media: countOf('media'),
        mediaFolders: countOf('media_folders'),
        navigation: countOf('navigation'),
        users: countOf('users'),
        activeSessions: countOf('sessions'),
        auditLogs: countOf('audit_logs'),
      },
    },
    memoryMb: Math.round((process.memoryUsage().rss / 1024 / 1024) * 10) / 10,
  };
}

function getNextPageCode(sectionSlug) {
  const count = getDb().prepare('SELECT COUNT(*) AS c FROM pages WHERE section_slug = ?').get(sectionSlug).c;
  return String.fromCharCode(65 + (count % 26));
}

function getSectionLabel(sectionSlug) {
  const map = {
    'who-we-are': 'Who We Are',
    'our-businesses': 'Our Businesses',
    'esg-sustainability': 'ESG & Sustainability',
    investors: 'Investors',
    careers: 'Careers',
    media: 'Media',
  };
  return map[sectionSlug] || sectionSlug;
}

module.exports = {
  formatPageRow,
  recordRevision,
  pruneSystemData,
  getSystemDiagnostics,
  getNextPageCode,
  getSectionLabel,
};
