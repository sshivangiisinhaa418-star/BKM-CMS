# BKM Industries Limited — Enterprise Website CMS Admin Panel

A full-stack, production-hardened **Content Management System (CMS)** engineered specifically for **BKM Industries Limited** (`CIN: L27100WB2011PLC161235` · `BSE: 539043` · `NSE: BKMINDST`).

Rather than using generic page templates, this CMS mirrors the **exact corporate website hierarchy, section structure, document categories, press releases, Investor Desk filings, ESG pillars, and Careers job board** across **6 main sections and 26 dedicated page editors**, connected to a secure **Node.js + Express + SQLite** backend with live read-only JSON APIs for the corporate website.

---

## Table of Contents

- [Key Highlights](#key-highlights)
- [Tech Stack & Architecture](#tech-stack--architecture)
- [Complete Website Structure (6 Sections · 26 Pages)](#complete-website-structure-6-sections--26-pages)
- [Centralized Management Modules](#centralized-management-modules)
- [Backend Security & System Design](#backend-security--system-design)
- [Project Folder Structure](#project-folder-structure)
- [Quick Start (Local Development & Production)](#quick-start-local-development--production)
- [Default Sign-In Credentials](#default-sign-in-credentials)
- [API Reference](#api-reference)
- [Environment Configuration](#environment-configuration)
- [Backup, Restore & Live Website Integration](#backup-restore--live-website-integration)
- [Production Deployment Checklist](#production-deployment-checklist)

---

## Key Highlights

- **Exact 6-Section Corporate Hierarchy (26 Dedicated Page Editors):**
  - **Who We Are** (`4` pages)
  - **Our Businesses** (`6` pages)
  - **ESG & Sustainability** (`4` pages)
  - **Investors** (`8` pages)
  - **Careers** (`2` pages)
  - **Media** (`2` pages — *Latest Press Releases* + *Investor Desk* PDF disclosures)
- **Dynamic Custom Pages:** Create new sub-pages under any of the 6 sections directly from the sidebar (`+` button) while keeping all core statutory BKM pages protected from accidental deletion.
- **Consistent Designer-Crafted Editor Shell:** Sticky header with breadcrumbs, live status badge, unsaved-change indicator, **`Ctrl+S` / `Cmd+S`** quick save, **Revision History**, **Preview Website**, **Save Draft**, and **Publish Live**, plus a right sidebar for status, scheduled auto-publish, SEO metadata (with Google Search SERP preview), URL slug, and featured image.
- **Inline `+` (Add / Upload) & Delete Controls Everywhere:** Every image slot, PDF slot, repeatable section, table row, job listing, press release, award, leadership record, and timeline entry provides quick side-by-side add/upload and delete icon controls.
- **Draft vs. Live Isolation & Revision History:** Saving a draft keeps the live public website untouched until published; every save/publish creates a version snapshot with one-click restore (up to 50 revisions per page).
- **Scheduled Auto-Publishing:** Queue future publish timestamps directly from any page editor; the backend scheduler automatically publishes due pages, records a revision, logs to the audit trail, and triggers signed webhooks.
- **Centralized Image & Document (PDF) Library:** Upload (including drag-and-drop), preview, search, organize into folders (create/delete), filter unused or missing alt text, copy URLs, **replace files in-place** (preserving URLs across all linked pages), and run usage-checked deletion.
- **Global Quick Search (`Ctrl+K`):** Command palette searching across all 26+ pages, images, PDFs, team members, and quick actions.
- **Live Website Preview (`/preview/:section/:slug`):** Renders the authentic BKM Industries corporate layout directly from draft or published CMS data, including the exact two-column *Latest Press Releases* + *Investor Desk* Media section, live navigation menu, dynamic `<title>`, CIN, and BSE/NSE ticker.
- **Live SEO & Sitemap Generation:** Real-time `GET /sitemap.xml` and `GET /robots.txt` served straight from SQLite.

---

## Tech Stack & Architecture

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, TypeScript (strict), Vite 6, Tailwind CSS 3.4, React Router 6, Lucide Icons |
| **Typography & UI** | `Plus Jakarta Sans` + `Inter`, Midnight Navy + Precision Cobalt + Emerald + Warm Gold enterprise theme |
| **Backend** | Node.js 24, Express 4 (modular routes, middleware & services), Multer file uploads |
| **Database** | Built-in **SQLite** (`node:sqlite`, WAL mode) stored at `server/data/bkm-cms.sqlite` — zero native C++ build dependencies |
| **Authentication** | Salted `crypto.scryptSync` password hashing, timing-safe verification, DB-backed Bearer sessions, RBAC |
| **Media Storage** | Local disk storage under `uploads/images/` and `uploads/documents/` with binary magic-byte validation & SVG XSS sanitization |

```text
React CMS Studio (Vite :5173)  ──►  Express API (:4000)  ──►  SQLite WAL (server/data/bkm-cms.sqlite)
                                        │
                                        ├──► /api/auth/*      (Login, Logout-All, Change Password)
                                        ├──► /api/pages/*     (CRUD, Drafts, Revisions, Optimistic Lock)
                                        ├──► /api/media/*     (Folders, Magic-Byte Upload, In-Place Replace)
                                        ├──► /api/*           (Nav, Users, Settings, Diagnostics, Backups)
                                        ├──► /api/public/*    (CORS + ETag/304 Live Website JSON API)
                                        ├──► /sitemap.xml     (Dynamic XML Sitemap)
                                        ├──► /robots.txt      (Dynamic Robots Rules)
                                        └──► /uploads/*       (Hardened Static Assets & PDFs)
```

---

## Complete Website Structure (6 Sections · 26 Pages)

### 1. Who We Are (`4` pages)
| Code | Page | Route | Key Editable Features |
| :--- | :--- | :--- | :--- |
| **A** | **About Us** | `/content/who-we-are/about-us` | Page title, main heading, hero intro, *Driving Industrial Impact*, *Our Core Values* cards, *Precision Engineering, Global Impact* metrics, repeatable content blocks, CTAs, images & alt text |
| **B** | **Our Journey & History** | `/content/who-we-are/our-journey-history` | *Humble Beginnings, Extraordinary Vision*, *Chronological Roadmap of Excellence*, *BKM Industries Limited* historical intro, reorderable Timeline Entries (year/heading/desc/image), additional sections |
| **C** | **Leadership** | `/content/who-we-are/leadership` | Intro, individual Leadership Member records (name, designation, bio, profile image, alt text, LinkedIn link — add/edit/reorder/delete), *Three-Tier Governance Framework* diagram & tier cards |
| **D** | **Awards & Recognition** | `/content/who-we-are/awards-recognition` | Intro, *Operational & Engineering Excellence*, *National Packaging Quality Excellence Award*, *5-Star Green Factory Certification*, award entries (name, year, issuer, category, certificate image, featured flag) |

### 2. Our Businesses (`6` pages)
| Code | Page | Route | Key Editable Features |
| :--- | :--- | :--- | :--- |
| **A** | **Overview** | `/content/our-businesses/overview` | Intro, overview description, reorderable Business Category cards (*Tin Cans*, *ROPP Closures*, *Metal Crown Caps*, *Shipbuilding & Marine*, *Digital Services*) |
| **B** | **Tin Cans Packaging** | `/content/our-businesses/tin-cans-packaging` | Banner image, *Precision General Line Tin Cans*, *High-Performance Tin Cans & Containers*, repeatable product blocks with specs & images |
| **C** | **ROPP Closures** | `/content/our-businesses/ropp-closures` | Banner image, *ROPP Caps Aluminium Closures*, *Roll-On Pilfer-Proof Caps & Closures*, repeatable product blocks with specs & images |
| **D** | **Metal Crown Caps** | `/content/our-businesses/metal-crown-caps` | Banner image, *High-Performance Crown Caps & Corks*, *Metal Crown Caps*, repeatable product blocks with specs & images |
| **E** | **Shipbuilding & Marine** | `/content/our-businesses/shipbuilding-marine` | Banner & news update images, *Offshore Logistics Deal Sealed*, *Six Cargo Barges for Inland Trade*, vessel specs, content blocks |
| **F** | **Digital Services** | `/content/our-businesses/digital-services` | Banner, service description, *Digitisation Services Expands*, *North America Client Base*, repeatable business updates |

### 3. ESG & Sustainability (`4` pages)
| Code | Page | Route | Key Editable Features |
| :--- | :--- | :--- | :--- |
| **A** | **ESG & Sustainability** | `/content/esg-sustainability/esg-overview` | *Environmental, Social & Governance (ESG)* intro, 4 core pillars (*Transforming Communities*, *Transforming The Planet*, *Transforming The Workplace*, *Eco-Friendly Metal*), report PDF & feature highlight |
| **B** | **Community Initiatives** | `/content/esg-sustainability/community-initiatives` | *Transforming Communities* — CSR impact metrics, editable community programs (Education, Healthcare, Vocational Livelihood), CSR Policy PDF |
| **C** | **Environmental Policies** | `/content/esg-sustainability/environmental-policies` | *Transforming The Planet* — sustainability metrics, ISO 14001 & circular metal recycling policy PDFs, green manufacturing initiatives |
| **D** | **Workplace Safety** | `/content/esg-sustainability/workplace-safety` | *Transforming The Workplace* — EHS metrics, ISO 45001 safety programs, employee wellness & POSH initiatives, EHS Policy PDF |

### 4. Investors (`8` pages)
| Code | Page | Route | Key Editable Features |
| :--- | :--- | :--- | :--- |
| **A** | **Investor Overview** | `/content/investors/investor-overview` | *Delivering Sustainable Value* intro, hero image, featured PDFs (*Annual Report 2024–25*, *Financial Results 2025–26*, *Corporate Governance Report (Q4)*, *Corporate Governance Policy*) |
| **B** | **Results & Reports** | `/content/investors/results-reports` | Archive of reports with title, reporting period, description, PDF uploader, download button text (add/edit/reorder/delete) |
| **C** | **Shareholder Information** | `/content/investors/shareholder-information` | *Shareholding Pattern (Q4 FY26)* & *Dividend Payment History* PDFs **plus** inline editable structured table rows & headers |
| **D** | **Corporate Governance** | `/content/investors/corporate-governance` | *Governance & Board Policies*, *Ethics, Compliance & Risk Management* sections & downloadable policy PDFs |
| **E** | **Stock Exchange Announcements** | `/content/investors/stock-exchange-announcements` | *Financial Results & Limited Review*, *Board Meeting Outcomes & Submissions*, date, category, PDF attachment & external BSE/NSE links |
| **F** | **SEBI Disclosures** | `/content/investors/sebi-disclosures` | Mandatory LODR filings including *Corporate Governance Report (Q4)* & *Corporate Governance Policy* with period & PDFs |
| **G** | **Corporate Calendar** | `/content/investors/corporate-calendar` | Editable events pre-seeded with *Board Meeting: 14 May 2026* and *AGM: 20 August 2026* (date, time, location, category, description) |
| **H** | **Investor Contact** | `/content/investors/investor-contact` | *Get in Touch* intro, General & Investor Relations / Company Secretary contact records (`2A, Ganesh Chandra Avenue, Kolkata – 700013`) |

### 5. Careers (`2` pages)
| Code | Page | Route | Key Editable Features |
| :--- | :--- | :--- | :--- |
| **A** | **Careers & Culture** | `/content/careers/overview` | Hero banner, primary CTA, HR recruitment contact, *Why Build Your Career Here* benefit cards, employee stories/testimonials |
| **B** | **Open Positions** | `/content/careers/open-positions` | Complete dynamic job board manager: title, department, location, employment type, experience, CTC range, status (`open` / `paused` / `closed`), posted date, description, requirements, apply link/`mailto` |

### 6. Media (`2` pages)
| Code | Page | Route | Key Editable Features |
| :--- | :--- | :--- | :--- |
| **A** | **Press Releases & Investor Desk** | `/content/media/press-releases` | **Latest Press Releases** (`VIEW ALL NEWS`, headline, date, category, summary, full article body, thumbnail, optional PDF, featured toggle) + **Investor Desk** (`FINANCIAL DISCLOSURES` PDF cards: *Annual Report 2024–25*, *Financial Results 2025–26*, *Corporate Governance Report*, *Corporate Governance Policy*) |
| **B** | **Newsroom & Media Kit** | `/content/media/newsroom-media-kit` | Downloadable corporate profile decks & brand kits, press photo gallery, and media enquiries contact desk |

---

## Centralized Management Modules

- **Dashboard Overview (`/`):** Executive welcome banner with live corporate ticker (`CIN`, `BSE`, `NSE`), revision & scheduled publish counts, KPI cards, color-coded **6-section Website Content directory**, recently updated pages table, and live activity audit feed.
- **Image & Document Library (`/media`):**
  - Upload single or multiple images/PDFs via button or **drag-and-drop**.
  - Organize assets into folders (create & delete folders safely).
  - Search by file name/alt text; filter by asset type, **Unused only**, or **Missing alt text**.
  - Edit display names & alt text, copy full asset URLs, **replace files in-place** without breaking page references, and protect referenced assets during deletion.
  - Every page editor embeds reusable **Image Picker** & **Document/PDF Picker** controls with *Choose from Library*, *Upload New*, *Replace*, *Preview*, *Alt Text*, and *Save Selection*.
- **Navigation Manager (`/navigation`):** Manage header dropdowns and footer links synced to `/api/public/navigation`, reorder items, toggle visibility, configure *Open in new tab*, add/edit/delete links.
- **SEO Manager (`/seo`):** Global SEO defaults (`title suffix`, `meta description`, `robots.txt`, `GA ID`), live optimization audit, inline bulk table editing across all 26+ pages, and direct links to live `/sitemap.xml` and `/robots.txt`.
- **User Management (`/users`):** Full CRUD for `admin`, `editor`, `reviewer`, and `viewer` accounts with departments, active/inactive status (automatically revokes sessions on deactivation), and password resets.
- **Settings (`/settings`):**
  - **General & Company:** Legal name, CIN, BSE scrip code, NSE symbol, manufacturing units, registered office, emails.
  - **Website Live API:** Copyable public JSON endpoints, API key, cache TTL, and **signed Webhook Ping Tester** with live HTTP status & latency.
  - **Publishing Workflow:** Compliance review & timestamp toggles.
  - **System Diagnostics:** Node runtime, RSS memory, SQLite WAL database size, live row counts across all 8 tables, server uptime, and active auth mode.
  - **Backup & Restore:** Export complete JSON snapshots (`GET /api/backup/export`) and **transactional import/restore** (`POST /api/backup/restore`).
  - **Activity Audit Log:** Track edits, publishes, uploads, logins, restores, and webhook deliveries.

---

## Backend Security & System Design

The backend (`server/`) is modularly structured into **middleware**, **services**, and **routes**:

- **Authentication & RBAC:** Salted `scrypt` password hashing, timing-safe comparison, DB-backed Bearer sessions, `logout-all`, `change-password` (revokes other sessions), and role hierarchy (`viewer < reviewer < editor < admin`) enforced on all admin endpoints when `AUTH_REQUIRED=true`.
- **Upload Security (`server/middleware/fileSecurity.js`):** Real **binary magic-byte verification** (`JPEG`, `PNG`, `GIF`, `WebP`, `PDF`, `DOC`, `DOCX`, `SVG`) to defeat spoofed extensions/MIME types, **SVG XSS & XXE sanitization**, path-traversal protection, category match enforcement on in-place replace, and hardened `/uploads` headers (`sandbox` CSP for `.svg`, `Content-Disposition: attachment` for `.doc/.docx`, `nosniff`, dotfiles denied).
- **Content & Prototype-Pollution Safety (`server/middleware/security.js`):** Recursive HTML sanitizer stripping `<script>`, `<iframe>`, `<object>`, `<embed>`, forms, `on*=` event handlers, and `javascript:`/`vbscript:`/`data:text/html` URIs; strips `__proto__`, `constructor`, and `prototype` keys.
- **Input Validation (`server/middleware/validate.js`):** Email, password strength (min 8 chars + letter & number), URL slug sanitization, safe HTTP/relative URL checks, positive integer ID parsing, ISO date validation, and strict enum allowlists.
- **Rate Limiting, CORS & Headers:** Dual sliding-window rate limiters (`10 req/min` login, `240 req/min` API) with stale-bucket pruning; origin-allowlisted CORS (`CORS_ORIGINS`) for admin APIs; `X-Request-Id` tracing; `nosniff`, `SAMEORIGIN`, `CSP`, `Permissions-Policy`, `Referrer-Policy`, `HSTS` (production); `x-powered-by` disabled.
- **Optimistic Concurrency Control:** `expectedVersion` check on page updates returns HTTP `409 Conflict` with a reload banner in the UI so simultaneous edits never silently overwrite each other.
- **Signed Webhooks & SSRF Protection (`server/services/webhookService.js`):** Outgoing webhooks are signed with **HMAC-SHA256** (`X-BKM-Signature-256`), carry `X-BKM-Delivery-Id`, enforce a 5-second timeout (`AbortSignal.timeout`), and block loopback/RFC1918/cloud-metadata IPs unless `ALLOW_PRIVATE_WEBHOOKS=true`.
- **Performance & Reliability:** SQLite indexes, `ETag` / `304 Not Modified` + `Cache-Control` on `/api/public/*`, automatic session pruning & revision/audit-log retention caps, structured JSON error responses (no stack leaks in production), `/api/health` & `/api/ready` probes, React `ErrorBoundary`, `beforeunload` unsaved-changes guard, and graceful `SIGINT`/`SIGTERM` shutdown.

---

## Project Folder Structure

```text
BKM CMS/
├── .env.example                          # Production environment variable template
├── index.html                            # App shell + Google Fonts (Plus Jakarta Sans & Inter)
├── package.json                          # Scripts & dependencies
├── server/
│   ├── index.js                          # Express bootstrap, pages API, scheduler, sitemap, probes
│   ├── db.js                             # SQLite (WAL) schema, migrations, indexes & core seed
│   ├── seedData.js                       # Seeded data for Who We Are, Our Businesses, Investors
│   ├── seedNewSections.js                # Idempotent seed for ESG, Careers & Media sections
│   ├── generateAssets.js                 # Generates local corporate SVG visuals & sample PDFs
│   ├── middleware/
│   │   ├── security.js                   # Headers, CSP, rate limiters, RBAC, sanitizer, CORS
│   │   ├── validate.js                   # Strict input & enum validators
│   │   └── fileSecurity.js               # Magic-byte verification & SVG XSS/XXE sanitizer
│   ├── services/
│   │   ├── contentService.js             # Page formatter, revisions, pruning & diagnostics
│   │   └── webhookService.js             # HMAC-SHA256 signed webhook delivery & timeout
│   └── routes/
│       ├── authRoutes.js                 # Login, me, change-password, logout, logout-all
│       ├── mediaRoutes.js                # Folders, upload, metadata, replace, usage-checked delete
│       ├── adminRoutes.js                # Navigation, users, settings, backups, webhook test
│       └── publicRoutes.js               # Read-only CORS public API with ETag/304 caching
├── src/
│   ├── App.tsx                           # Router + ErrorBoundary + CMS Shell
│   ├── index.css                         # Enterprise design system & rich-text styles
│   ├── types/cms.ts                      # TypeScript types & full 6-section website tree
│   ├── lib/api.ts                        # Typed API client
│   ├── components/
│   │   ├── SidebarLayout.tsx             # Collapsible navy sidebar with dynamic tree & + Add Page
│   │   ├── PageEditorLayout.tsx          # Consistent editor header, main area & right sidebar
│   │   ├── RichTextEditor.tsx            # Visual toolbar + HTML toggle editor
│   │   ├── MediaPickerField.tsx          # Library modal, upload, replace, preview, alt text
│   │   ├── DocumentPickerField.tsx       # PDF library modal & upload slot
│   │   ├── ContentBlocksEditor.tsx       # Repeatable blocks & shared + / Delete buttons
│   │   ├── RevisionHistoryModal.tsx      # Slide-over version history & restore drawer
│   │   ├── CommandPalette.tsx            # Ctrl+K global quick search
│   │   ├── LoginModal.tsx                # Admin sign-in modal
│   │   ├── ErrorBoundary.tsx             # React error recovery boundary
│   │   ├── Toast.tsx                     # Notification toast provider
│   │   └── editors/
│   │       ├── WhoWeAreEditors.tsx       # 4 Who We Are editors
│   │       ├── OurBusinessesEditors.tsx  # 6 Our Businesses editors
│   │       ├── EsgEditors.tsx            # 4 ESG & Sustainability editors
│   │       ├── InvestorsEditors.tsx      # 8 Investors editors
│   │       ├── CareersEditors.tsx        # 2 Careers editors (Culture & Job Board)
│   │       └── MediaSectionEditors.tsx   # 2 Media editors (Press Releases & Investor Desk)
│   └── pages/
│       ├── DashboardOverview.tsx
│       ├── PageEditorContainer.tsx
│       ├── MediaLibraryPage.tsx
│       ├── NavigationManagerPage.tsx
│       ├── SeoManagerPage.tsx
│       ├── UserManagementPage.tsx
│       ├── SettingsPage.tsx
│       └── WebsitePreviewPage.tsx        # Live preview renderer for all 26+ pages
└── uploads/
    ├── images/                           # Pre-seeded corporate SVG assets + user uploads
    └── documents/                        # Pre-seeded downloadable PDFs + user uploads
```

---

## Quick Start (Local Development & Production)

### Prerequisites
- **Node.js v24+** (uses built-in `node:sqlite`)
- **npm 10+**

### 1. Install Dependencies
```bash
npm install
```

### 2. Development Mode (API + Vite Frontend with Hot Reload)
```bash
npm run dev
```
- **CMS Admin Panel:** `http://localhost:5173`
- **Backend API:** `http://localhost:4000`
- SQLite database (`server/data/bkm-cms.sqlite`) and all 26 pages, 26 corporate SVG images, and 7 sample PDFs are automatically created and seeded on first startup.

### 3. Production Build & Start (Single Server)
```bash
npm run typecheck
npm run build
npm start
```
Open `http://localhost:4000`.

---

## Default Sign-In Credentials

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@bkmindustries.com` | `Admin@2026` | Full access (pages, media, navigation, SEO, users, settings, backups) |
| **Editor (Investor Relations)** | `investor.editor@bkmindustries.com` | `Editor@2026` | Edit drafts, publish pages, upload/manage media & navigation |
| **Editor (Business Marketing)** | `business.editor@bkmindustries.com` | `Editor@2026` | Edit drafts, publish pages, upload/manage media & navigation |
| **Reviewer (Legal & Secretarial)** | `compliance@bkmindustries.com` | `Review@2026` | Read & review content before publishing |

> **Important:** Change all default passwords immediately in **User Management** before deploying publicly.

---

## API Reference

### Authentication (`/api/auth`)
- `POST /api/auth/login` — Authenticate and receive Bearer session token
- `GET /api/auth/me` — Fetch current signed-in user profile
- `POST /api/auth/change-password` — Update password & revoke other sessions
- `POST /api/auth/logout` — Revoke current session
- `POST /api/auth/logout-all` — Revoke all sessions for the current user

### Pages & Revisions (`/api/pages`)
- `GET /api/pages` — List all pages across all 6 sections (`?full=1` includes JSON content)
- `GET /api/pages/:section/:slug` — Fetch a single page (`content` + pending `draft`)
- `POST /api/pages` — Create a new dynamic custom sub-page (`editor+`)
- `PUT /api/pages/:section/:slug` — Save draft, update SEO/meta, schedule, or publish (`expectedVersion` optimistic locking, `editor+`)
- `DELETE /api/pages/:section/:slug` — Delete custom page (core BKM pages return `403`, `admin`)
- `POST /api/pages/:section/:slug/discard-draft` — Revert pending draft edits (`editor+`)
- `GET /api/pages/:section/:slug/revisions` — List version snapshots
- `POST /api/pages/:section/:slug/revisions/:revId/restore` — Restore snapshot into draft (`editor+`)

### Media Library (`/api/media`)
- `GET /api/media/folders` · `POST /api/media/folders` · `DELETE /api/media/folders/:id`
- `GET /api/media?type=image|document&folderId=&search=&unusedOnly=1`
- `POST /api/media/upload` — Multipart upload (magic-byte verified & SVG sanitized)
- `PUT /api/media/:id` — Update name, alt text, or folder
- `POST /api/media/:id/replace` — In-place file replacement (preserves URL references)
- `DELETE /api/media/:id` — Usage-checked delete (`?force=1` overrides)

### Management & Operations
- `GET /api/dashboard` · `GET /api/search?q=`
- `GET /api/navigation` · `POST /api/navigation` · `PUT /api/navigation/:id` · `POST /api/navigation/reorder` · `DELETE /api/navigation/:id`
- `GET /api/users` · `POST /api/users` · `PUT /api/users/:id` · `DELETE /api/users/:id`
- `GET /api/settings` · `PUT /api/settings/:key` · `POST /api/settings/test-webhook`
- `GET /api/audit-logs` · `GET /api/system/diagnostics`
- `GET /api/backup/export` · `POST /api/backup/restore`
- `GET /api/health` (liveness) · `GET /api/ready` (DB + uploads readiness)

### Public Live Website API (`/api/public` — CORS + `ETag`/`304`)
- `GET /api/public/pages` — All published pages with SEO & structured content
- `GET /api/public/pages/:section/:slug` — Individual published page (`?preview=1` includes pending draft)
- `GET /api/public/navigation` — Active header dropdowns & footer menu tree
- `GET /api/public/settings` — Company profile & global SEO defaults
- `GET /sitemap.xml` — Dynamic XML sitemap generated from published pages
- `GET /robots.txt` — Dynamic crawler directives

---

## Environment Configuration

Copy [`.env.example`](.env.example) to `.env` (or configure in your hosting platform):

```env
PORT=4000
NODE_ENV=production
AUTH_REQUIRED=true
CORS_ORIGINS=https://bkmindustries.in,https://www.bkmindustries.in,https://cms.bkmindustries.in
PUBLIC_API_KEY=
WEBHOOK_SECRET=replace-with-long-random-secret
ALLOW_PRIVATE_WEBHOOKS=false
SESSION_TTL_HOURS=168
```

---

## Backup, Restore & Live Website Integration

- **Export Backup:** Download a complete JSON snapshot anytime from **Settings → Export JSON Backup** (`GET /api/backup/export`).
- **Restore Backup:** Upload a previously exported JSON snapshot in **Settings → Restore Backup** — applied atomically inside a single SQLite transaction with automatic rollback on error.
- **Connect Your Live Frontend:** Fetch `/api/public/pages`, `/api/public/navigation`, and `/api/public/settings`, send `If-None-Match` for `304` caching, and verify incoming publish webhooks using HMAC-SHA256 against the `X-BKM-Signature-256` header.

---

## Production Deployment Checklist

- [ ] Set `NODE_ENV=production` and `AUTH_REQUIRED=true`
- [ ] Configure `CORS_ORIGINS` with your exact frontend & CMS domains
- [ ] Set a strong random `WEBHOOK_SECRET` (and optional `PUBLIC_API_KEY`)
- [ ] Rotate all default user passwords in **User Management**
- [ ] Terminate HTTPS via a reverse proxy (Nginx / Cloudflare / Caddy)
- [ ] Schedule periodic automated backups of `server/data/bkm-cms.sqlite` (or `/api/backup/export`) and `uploads/`
- [ ] For multi-server scaling, move `uploads/` to S3 / Cloudflare R2 and consider upgrading `multer` to `2.x`

---

**Built for BKM Industries Limited** — *Registered Office: 2A, Ganesh Chandra Avenue, 2nd Floor, Room No. 11, Kolkata – 700013, West Bengal, India.*
