const { DatabaseSync } = require('node:sqlite');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { generateAllAssets } = require('./generateAssets');
const { getSeedPages, getSeedNavigation, getSeedSettings } = require('./seedData');

const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'bkm-cms.sqlite');

let db;

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const [salt, key] = String(storedHash).split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function initDatabase() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS pages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      section_slug TEXT NOT NULL,
      page_slug TEXT NOT NULL,
      section_label TEXT NOT NULL,
      page_label TEXT NOT NULL,
      code TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      page_title TEXT NOT NULL,
      main_heading TEXT NOT NULL,
      url_slug TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'published',
      seo_title TEXT NOT NULL DEFAULT '',
      seo_description TEXT NOT NULL DEFAULT '',
      featured_image TEXT NOT NULL DEFAULT '',
      featured_image_alt TEXT NOT NULL DEFAULT '',
      content_json TEXT NOT NULL,
      draft_json TEXT,
      scheduled_at TEXT,
      published_at TEXT,
      updated_at TEXT NOT NULL,
      updated_by TEXT NOT NULL DEFAULT 'System Admin',
      UNIQUE(section_slug, page_slug)
    );

    CREATE TABLE IF NOT EXISTS page_revisions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      page_id INTEGER NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
      version_number INTEGER NOT NULL DEFAULT 1,
      action TEXT NOT NULL DEFAULT 'Saved Draft',
      summary TEXT NOT NULL DEFAULT '',
      page_title TEXT NOT NULL,
      main_heading TEXT NOT NULL,
      seo_title TEXT NOT NULL DEFAULT '',
      seo_description TEXT NOT NULL DEFAULT '',
      content_json TEXT NOT NULL,
      author_name TEXT NOT NULL DEFAULT 'Arjun Mehta',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS media_folders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS media (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      display_name TEXT NOT NULL,
      url TEXT NOT NULL UNIQUE,
      folder_id INTEGER REFERENCES media_folders(id) ON DELETE SET NULL,
      media_type TEXT NOT NULL DEFAULT 'image',
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL DEFAULT 0,
      width INTEGER,
      height INTEGER,
      alt_text TEXT NOT NULL DEFAULT '',
      uploaded_by TEXT NOT NULL DEFAULT 'System Admin',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS navigation (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      location TEXT NOT NULL DEFAULT 'header',
      parent_id INTEGER REFERENCES navigation(id) ON DELETE CASCADE,
      label TEXT NOT NULL,
      url TEXT NOT NULL,
      section_slug TEXT,
      page_slug TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_visible INTEGER NOT NULL DEFAULT 1,
      open_new_tab INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'editor',
      department TEXT NOT NULL DEFAULT 'Corporate Communications',
      status TEXT NOT NULL DEFAULT 'active',
      last_login TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_name TEXT NOT NULL,
      action TEXT NOT NULL,
      target_type TEXT NOT NULL,
      target_label TEXT NOT NULL,
      details TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
  `);

  // Safe migration for existing databases missing newer architectural columns
  const pageCols = db.prepare('PRAGMA table_info(pages)').all().map((c) => c.name);
  if (!pageCols.includes('scheduled_at')) {
    db.exec('ALTER TABLE pages ADD COLUMN scheduled_at TEXT;');
  }
  if (!pageCols.includes('version')) {
    db.exec('ALTER TABLE pages ADD COLUMN version INTEGER NOT NULL DEFAULT 1;');
  }
  if (!pageCols.includes('is_custom')) {
    db.exec('ALTER TABLE pages ADD COLUMN is_custom INTEGER NOT NULL DEFAULT 0;');
  }

  // Helpful indexes for fast lookups as content & revision history grow
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_pages_section_sort ON pages(section_slug, sort_order);
    CREATE INDEX IF NOT EXISTS idx_revisions_page_ver ON page_revisions(page_id, version_number DESC);
    CREATE INDEX IF NOT EXISTS idx_media_folder_type ON media(folder_id, media_type);
    CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);
  `);

  seedIfEmpty();
  syncRealCompanyMetadata();
  seedRevisionsIfEmpty();
  return db;
}

// Safely upgrade placeholder corporate metadata to real BKM Industries Limited details
function syncRealCompanyMetadata() {
  const now = new Date().toISOString();
  const generalRow = db.prepare("SELECT value_json FROM settings WHERE key = 'general'").get();
  if (generalRow) {
    const gen = JSON.parse(generalRow.value_json);
    if (gen.cin === 'L27100WB1995PLC070912' || !gen.bseScripCode) {
      const updated = {
        ...gen,
        companyName: 'BKM Industries Limited',
        websiteUrl: 'https://bkmindustries.in',
        registeredAddress: '2A, Ganesh Chandra Avenue, 2nd Floor, Room No. 11, Kolkata – 700013, West Bengal, India',
        cin: 'L27100WB2011PLC161235',
        bseScripCode: '539043',
        nseSymbol: 'BKMINDST',
        supportEmail: 'info@bkmindustries.in',
        investorEmail: 'cs@bkmindustries.in',
        manufacturingUnits: 'Silvassa (Dadra & Nagar Haveli) & Kolkata (West Bengal)',
      };
      db.prepare("UPDATE settings SET value_json = ?, updated_at = ? WHERE key = 'general'").run(JSON.stringify(updated), now);
    }
  }
  const seoRow = db.prepare("SELECT value_json FROM settings WHERE key = 'seo'").get();
  if (seoRow) {
    const seo = JSON.parse(seoRow.value_json);
    if (String(seo.robotsTxt || '').includes('www.bkmindustries.com')) {
      seo.robotsTxt = 'User-agent: *\nAllow: /\nSitemap: https://bkmindustries.in/sitemap.xml';
      db.prepare("UPDATE settings SET value_json = ?, updated_at = ? WHERE key = 'seo'").run(JSON.stringify(seo), now);
    }
  }

  // Safely upgrade Investor Contact address to real BKM Industries registered office if still on placeholder
  const contactPage = db.prepare("SELECT id, content_json FROM pages WHERE section_slug = 'investors' AND page_slug = 'investor-contact'").get();
  if (contactPage && contactPage.content_json.includes('2A Park Street, Suite 404')) {
    const updatedJson = contactPage.content_json
      .replaceAll('2A Park Street, Suite 404, Kolkata – 700016, West Bengal, India', '2A, Ganesh Chandra Avenue, 2nd Floor, Room No. 11, Kolkata – 700013, West Bengal, India')
      .replaceAll('Registered Corporate Office, Kolkata – 700016, India', '2A, Ganesh Chandra Avenue, 2nd Floor, Room No. 11, Kolkata – 700013, India')
      .replaceAll('investors@bkmindustries.com', 'cs@bkmindustries.in')
      .replaceAll('info@bkmindustries.com', 'info@bkmindustries.in');
    db.prepare('UPDATE pages SET content_json = ?, updated_at = ? WHERE id = ?').run(updatedJson, now, contactPage.id);
  }

  // Upgrade About Us historical context if still using generic placeholder text
  const journeyPage = db.prepare("SELECT id, content_json FROM pages WHERE section_slug = 'who-we-are' AND page_slug = 'our-journey-history'").get();
  if (journeyPage && !journeyPage.content_json.includes('Manaksia Industries')) {
    const updatedJson = journeyPage.content_json.replace(
      'Headquartered in Kolkata, West Bengal, BKM Industries Limited',
      'Headquartered in Kolkata, West Bengal (formerly known as Manaksia Industries Limited, listed on BSE: 539043 &amp; NSE: BKMINDST), BKM Industries Limited'
    );
    if (updatedJson !== journeyPage.content_json) {
      db.prepare('UPDATE pages SET content_json = ?, updated_at = ? WHERE id = ?').run(updatedJson, now, journeyPage.id);
    }
  }
}

function seedRevisionsIfEmpty() {
  const count = db.prepare('SELECT COUNT(*) AS c FROM page_revisions').get().c;
  if (count > 0) return;
  const pages = db.prepare('SELECT * FROM pages').all();
  const stmt = db.prepare(`
    INSERT INTO page_revisions (page_id, version_number, action, summary, page_title, main_heading, seo_title, seo_description, content_json, author_name, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const baseTime = Date.now() - 1000 * 60 * 60 * 24 * 12;
  for (let i = 0; i < pages.length; i++) {
    const p = pages[i];
    const t1 = new Date(baseTime + i * 1000 * 60 * 35).toISOString();
    const t2 = p.updated_at || new Date().toISOString();
    stmt.run(p.id, 1, 'Initial Publish', 'Baseline corporate website migration to BKM CMS', p.page_title, p.main_heading, p.seo_title, p.seo_description, p.content_json, 'Arjun Mehta', t1);
    stmt.run(p.id, 2, p.status === 'published' ? 'Published Live' : 'Submitted for Review', `Updated ${p.page_label} structured content, SEO & media references`, p.page_title, p.main_heading, p.seo_title, p.seo_description, p.content_json, p.updated_by || 'Arjun Mehta', t2);
  }
}

function seedIfEmpty() {
  const now = new Date().toISOString();
  const assets = generateAllAssets();

  // Seed folders
  const folderCount = db.prepare('SELECT COUNT(*) AS c FROM media_folders').get().c;
  if (folderCount === 0) {
    const folders = [
      { name: 'About Us', slug: 'about-us' },
      { name: 'Leadership', slug: 'leadership' },
      { name: 'Awards', slug: 'awards' },
      { name: 'Businesses', slug: 'businesses' },
      { name: 'Investors', slug: 'investors' },
      { name: 'Documents (PDF)', slug: 'documents' },
      { name: 'General Uploads', slug: 'general' },
    ];
    const stmt = db.prepare('INSERT INTO media_folders (name, slug, created_at) VALUES (?, ?, ?)');
    for (const f of folders) stmt.run(f.name, f.slug, now);
  }

  // Build folder slug->id map
  const folderRows = db.prepare('SELECT id, slug FROM media_folders').all();
  const folderMap = Object.fromEntries(folderRows.map((r) => [r.slug, r.id]));

  // Seed media
  const mediaCount = db.prepare('SELECT COUNT(*) AS c FROM media').get().c;
  if (mediaCount === 0) {
    const insertMedia = db.prepare(`
      INSERT INTO media (filename, original_name, display_name, url, folder_id, media_type, mime_type, size_bytes, width, height, alt_text, uploaded_by, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const img of assets.images) {
      insertMedia.run(
        img.filename,
        img.filename,
        img.displayName,
        img.url,
        folderMap[img.folder] || folderMap['general'] || null,
        'image',
        img.mimeType,
        img.sizeBytes,
        img.width,
        img.height,
        img.alt,
        'Arjun Mehta',
        now,
        now
      );
    }
    for (const doc of assets.documents) {
      insertMedia.run(
        doc.filename,
        doc.filename,
        doc.displayName,
        doc.url,
        folderMap[doc.folder] || folderMap['documents'] || null,
        'document',
        doc.mimeType,
        doc.sizeBytes,
        null,
        null,
        doc.alt,
        'Arjun Mehta',
        now,
        now
      );
    }
  }

  // Seed users
  const userCount = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  if (userCount === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (name, email, password_hash, role, department, status, last_login, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertUser.run('Arjun Mehta', 'admin@bkmindustries.com', hashPassword('Admin@2026'), 'admin', 'Corporate Communications', 'active', now, now);
    insertUser.run('Priya Sengupta', 'investor.editor@bkmindustries.com', hashPassword('Editor@2026'), 'editor', 'Investor Relations', 'active', now, now);
    insertUser.run('Rohan Kulkarni', 'business.editor@bkmindustries.com', hashPassword('Editor@2026'), 'editor', 'Business Marketing', 'active', now, now);
    insertUser.run('Siddharth Rao', 'compliance@bkmindustries.com', hashPassword('Review@2026'), 'reviewer', 'Legal & Secretarial', 'active', null, now);
  }

  // Seed pages
  const pageCount = db.prepare('SELECT COUNT(*) AS c FROM pages').get().c;
  if (pageCount === 0) {
    const seedPages = getSeedPages();
    const insertPage = db.prepare(`
      INSERT INTO pages (
        section_slug, page_slug, section_label, page_label, code, sort_order,
        page_title, main_heading, url_slug, status, seo_title, seo_description,
        featured_image, featured_image_alt, content_json, draft_json,
        published_at, updated_at, updated_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of seedPages) {
      insertPage.run(
        p.section_slug,
        p.page_slug,
        p.section_label,
        p.page_label,
        p.code,
        p.sort_order,
        p.page_title,
        p.main_heading,
        p.url_slug,
        p.status,
        p.seo_title,
        p.seo_description,
        p.featured_image,
        p.featured_image_alt,
        JSON.stringify(p.content),
        null,
        p.status === 'published' ? now : null,
        now,
        p.updated_by || 'Arjun Mehta'
      );
    }
  }

  // Seed navigation
  const navCount = db.prepare('SELECT COUNT(*) AS c FROM navigation').get().c;
  if (navCount === 0) {
    const navGroups = getSeedNavigation();
    const insertNav = db.prepare(`
      INSERT INTO navigation (location, parent_id, label, url, section_slug, page_slug, sort_order, is_visible, open_new_tab)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const group of navGroups) {
      const res = insertNav.run(
        group.location,
        null,
        group.label,
        group.url,
        group.section_slug || null,
        group.page_slug || null,
        group.sort_order,
        1,
        0
      );
      const parentId = Number(res.lastInsertRowid);
      if (group.children) {
        for (const child of group.children) {
          insertNav.run(
            group.location,
            parentId,
            child.label,
            child.url,
            child.section_slug || null,
            child.page_slug || null,
            child.sort_order,
            1,
            0
          );
        }
      }
    }
  }

  // Seed settings
  const settingCount = db.prepare('SELECT COUNT(*) AS c FROM settings').get().c;
  if (settingCount === 0) {
    const defaults = getSeedSettings();
    const insertSetting = db.prepare('INSERT INTO settings (key, value_json, updated_at) VALUES (?, ?, ?)');
    for (const [k, v] of Object.entries(defaults)) {
      insertSetting.run(k, JSON.stringify(v), now);
    }
  }

  // Seed audit logs
  const logCount = db.prepare('SELECT COUNT(*) AS c FROM audit_logs').get().c;
  if (logCount === 0) {
    const insertLog = db.prepare('INSERT INTO audit_logs (user_name, action, target_type, target_label, details, created_at) VALUES (?, ?, ?, ?, ?, ?)');
    const seeded = [
      ['Arjun Mehta', 'Published', 'Page', 'About Us', 'Updated Driving Industrial Impact & Core Values blocks', new Date(Date.now() - 1000 * 60 * 42).toISOString()],
      ['Priya Sengupta', 'Uploaded PDF', 'Media', 'Annual Report 2024-25', 'Uploaded revised PDF document to Documents folder', new Date(Date.now() - 1000 * 60 * 140).toISOString()],
      ['Rohan Kulkarni', 'Published', 'Page', 'Shipbuilding & Marine', 'Added Six Cargo Barges for Inland Trade update', new Date(Date.now() - 1000 * 60 * 280).toISOString()],
      ['Siddharth Rao', 'Reviewed', 'Page', 'SEBI Disclosures', 'Verified Q4 Corporate Governance Report attachment', new Date(Date.now() - 1000 * 60 * 520).toISOString()],
      ['Priya Sengupta', 'Updated', 'Page', 'Corporate Calendar', 'Added AGM: 20 August 2026 & Board Meeting: 14 May 2026', new Date(Date.now() - 1000 * 60 * 960).toISOString()],
    ];
    for (const row of seeded) insertLog.run(...row);
  }
}

function getDb() {
  if (!db) initDatabase();
  return db;
}

function logAudit(userName, action, targetType, targetLabel, details = '') {
  try {
    getDb()
      .prepare('INSERT INTO audit_logs (user_name, action, target_type, target_label, details, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(userName || 'Admin', action, targetType, targetLabel, details, new Date().toISOString());
  } catch (err) {
    console.error('Failed to write audit log:', err.message);
  }
}

module.exports = {
  initDatabase,
  getDb,
  hashPassword,
  verifyPassword,
  logAudit,
  DB_PATH,
};
