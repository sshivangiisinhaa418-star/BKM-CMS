const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const { sanitizeSvgContent, verifyAndSanitizeUpload } = require('../middleware/fileSecurity');
const { sanitizePayload } = require('../middleware/security');
const { signPayload } = require('../services/webhookService');

const PORT = 4097;
const API_KEY = process.env.PUBLIC_API_KEY || 'ci_smoke_key_only';

function req(method, urlPath, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const request = http.request(
      {
        hostname: '127.0.0.1',
        port: PORT,
        path: urlPath,
        method,
        headers: {
          ...(data ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } : {}),
          ...headers,
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          let json = {};
          try {
            json = JSON.parse(raw || '{}');
          } catch {
            json = {};
          }
          resolve({ status: res.statusCode, headers: res.headers, raw, body: json });
        });
      }
    );
    request.on('error', reject);
    if (data) request.write(data);
    request.end();
  });
}

describe('BKM CMS Security Unit Checks', () => {
  it('strips script and event handler XSS payloads from SVG uploads', () => {
    const dirty = '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>evil()</script><rect width="10" height="10"/></svg>';
    const clean = sanitizeSvgContent(dirty);
    assert.equal(clean.includes('<script'), false);
    assert.equal(clean.includes('onload='), false);
  });

  it('blocks spoofed non-image binary masquerading as PNG', () => {
    const tmpFile = path.join(os.tmpdir(), `bkm-spoof-${Date.now()}.png`);
    fs.writeFileSync(tmpFile, 'NOT_A_REAL_PNG_FILE');
    try {
      const result = verifyAndSanitizeUpload(tmpFile, 'spoof.png');
      assert.equal(result.ok, false);
    } finally {
      fs.unlinkSync(tmpFile);
    }
  });

  it('blocks prototype pollution and strips script tags recursively', () => {
    const parsed = JSON.parse('{"__proto__":{"polluted":true},"html":"<p>ok</p><script>x()</script>"}');
    const safe = sanitizePayload(parsed);
    assert.equal(({}).polluted, undefined);
    assert.equal(safe.html, '<p>ok</p>');
  });

  it('signs outgoing webhook payloads with SHA-256 HMAC hex digest', () => {
    const digest = signPayload('{"event":"page.published"}', 'test-secret');
    assert.match(digest, /^[a-f0-9]{64}$/);
  });
});

describe('BKM CMS Strict Production API Smoke Tests', () => {
  let serverProc;
  let adminToken;
  let reviewerToken;

  before(async () => {
    serverProc = spawn(process.execPath, ['server/index.js'], {
      env: {
        ...process.env,
        PORT: String(PORT),
        AUTH_REQUIRED: 'true',
        PUBLIC_API_KEY: API_KEY,
        ALLOW_PRIVATE_WEBHOOKS: 'false',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Server failed to start within 15s')), 15000);
      serverProc.stdout.on('data', (chunk) => {
        if (chunk.toString().includes(String(PORT))) {
          clearTimeout(timer);
          resolve();
        }
      });
      serverProc.stderr.on('data', (chunk) => {
        process.stderr.write(chunk);
      });
      serverProc.on('exit', (code) => {
        clearTimeout(timer);
        reject(new Error(`Server exited early with code ${code}`));
      });
    });

    const revRes = await req('POST', '/api/auth/login', {
      email: 'compliance@bkmindustries.com',
      password: 'Review@2026',
    });
    assert.equal(revRes.status, 200);
    reviewerToken = revRes.body.token;

    const admRes = await req('POST', '/api/auth/login', {
      email: 'admin@bkmindustries.com',
      password: 'Admin@2026',
    });
    assert.equal(admRes.status, 200);
    adminToken = admRes.body.token;
  });

  after(async () => {
    if (reviewerToken) {
      await req('POST', '/api/auth/logout', null, { Authorization: `Bearer ${reviewerToken}` }).catch(() => {});
    }
    if (adminToken) {
      await req('POST', '/api/auth/logout', null, { Authorization: `Bearer ${adminToken}` }).catch(() => {});
    }
    if (serverProc && !serverProc.killed) {
      serverProc.kill();
    }
  });

  it('serves /api/ready with hardened security headers', async () => {
    const res = await req('GET', '/api/ready');
    assert.equal(res.status, 200);
    assert.equal(res.headers['x-powered-by'], undefined);
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['x-frame-options'], 'SAMEORIGIN');
    assert.ok(res.headers['x-request-id']);
    assert.ok(res.headers['content-security-policy']);
  });

  it('rejects unauthenticated write requests in strict auth mode', async () => {
    assert.equal((await req('PUT', '/api/pages/who-we-are/about-us', {})).status, 401);
    assert.equal((await req('POST', '/api/media/folders', { name: 'Blocked' })).status, 401);
    assert.equal((await req('GET', '/api/backup/export')).status, 401);
  });

  it('enforces RBAC so reviewers cannot perform admin/editor writes', async () => {
    const revAuth = { Authorization: `Bearer ${reviewerToken}` };
    assert.equal((await req('POST', '/api/users', { name: 'X', email: 'x@bkm.in' }, revAuth)).status, 403);
    assert.equal((await req('POST', '/api/media/folders', { name: 'X' }, revAuth)).status, 403);
  });

  it('enforces PUBLIC_API_KEY and supports ETag 304 caching on public API', async () => {
    assert.equal((await req('GET', '/api/public/pages')).status, 401);
    const first = await req('GET', '/api/public/pages', null, { 'X-API-Key': API_KEY });
    assert.equal(first.status, 200);
    assert.ok(first.body.pages.length >= 25, 'Expected published CMS pages (25 published + 1 in review)');

    const allPages = await req('GET', '/api/pages', null, { Authorization: `Bearer ${adminToken}` });
    assert.equal(allPages.status, 200);
    assert.ok(allPages.body.pages.length >= 26, 'Expected all 26 CMS pages seeded');

    const second = await req('GET', '/api/public/pages', null, {
      'X-API-Key': API_KEY,
      'If-None-Match': first.headers.etag,
    });
    assert.equal(second.status, 304);
  });

  it('serves all 6 main navigation sections including ESG, Careers & Media', async () => {
    const res = await req('GET', '/api/public/navigation', null, { 'X-API-Key': API_KEY });
    assert.equal(res.status, 200);
    const labels = res.body.header.map((g) => g.label);
    for (const expected of ['Who We Are', 'Our Businesses', 'ESG & Sustainability', 'Investors', 'Careers', 'Media']) {
      assert.ok(labels.includes(expected), `Missing header nav section: ${expected}`);
    }
  });

  it('protects core pages from deletion and blocks SSRF loopback webhooks', async () => {
    const admAuth = { Authorization: `Bearer ${adminToken}` };
    assert.equal((await req('DELETE', '/api/pages/who-we-are/about-us', null, admAuth)).status, 403);
    assert.equal(
      (await req('POST', '/api/settings/test-webhook', { webhookUrl: `http://127.0.0.1:${PORT}/api/health` }, admAuth)).status,
      400
    );
    assert.equal((await req('GET', '/api/unknown-route')).status, 404);
  });

  it('supports live sitemap.xml and robots.txt generation', async () => {
    const sm = await req('GET', '/sitemap.xml');
    assert.equal(sm.status, 200);
    assert.ok(sm.raw.includes('<urlset'));

    const rb = await req('GET', '/robots.txt');
    assert.equal(rb.status, 200);
    assert.ok(rb.raw.includes('User-agent'));
  });
});
