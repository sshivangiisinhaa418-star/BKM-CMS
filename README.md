# BKM Industries Limited — Enterprise Website CMS Admin Panel

A full-stack, corporate-grade Content Management System built specifically around the **exact website hierarchy, section names, sub-pages, and document structures** of **BKM Industries Limited**.

## Architecture

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons
- **Backend:** Node.js 24, Express REST API, Multer file uploads, **SQLite** (`node:sqlite` built-in — zero native addon setup!)
- **Database File:** `server/data/bkm-cms.sqlite` (auto-created & seeded on first start)
- **Uploaded Assets:** `uploads/images/` and `uploads/documents/`

## Quick Start

```bash
# Development (runs API on :4000 + Vite frontend on :5173)
npm run dev

# Production build & start (single server on :4000)
npm run build
npm start
```

Open `http://localhost:5173` (dev) or `http://localhost:4000` (production).

### Default Sign-In Credentials
- **Admin:** `admin@bkmindustries.com` / `Admin@2026`
- **Investor Editor:** `investor.editor@bkmindustries.com` / `Editor@2026`
- **Business Editor:** `business.editor@bkmindustries.com` / `Editor@2026`
- **Compliance Reviewer:** `compliance@bkmindustries.com` / `Review@2026`

## Exact Information Architecture (18 Dedicated Page Editors)

### 1. Who We Are (4 Pages)
- **A. About Us** (`/content/who-we-are/about-us`)
- **B. Our Journey & History** (`/content/who-we-are/our-journey-history`)
- **C. Leadership** (`/content/who-we-are/leadership`)
- **D. Awards & Recognition** (`/content/who-we-are/awards-recognition`)

### 2. Our Businesses (6 Pages)
- **A. Overview** (`/content/our-businesses/overview`)
- **B. Tin Cans Packaging** (`/content/our-businesses/tin-cans-packaging`)
- **C. ROPP Closures** (`/content/our-businesses/ropp-closures`)
- **D. Metal Crown Caps** (`/content/our-businesses/metal-crown-caps`)
- **E. Shipbuilding & Marine** (`/content/our-businesses/shipbuilding-marine`)
- **F. Digital Services** (`/content/our-businesses/digital-services`)

### 3. Investors (8 Pages)
- **A. Investor Overview** (`/content/investors/investor-overview`)
- **B. Results & Reports** (`/content/investors/results-reports`)
- **C. Shareholder Information** (`/content/investors/shareholder-information`)
- **D. Corporate Governance** (`/content/investors/corporate-governance`)
- **E. Stock Exchange Announcements** (`/content/investors/stock-exchange-announcements`)
- **F. SEBI Disclosures** (`/content/investors/sebi-disclosures`)
- **G. Corporate Calendar** (`/content/investors/corporate-calendar`)
- **H. Investor Contact** (`/content/investors/investor-contact`)

## Live Corporate Website API Integration

Connect the existing BKM Industries Limited corporate website to these CORS-enabled public JSON endpoints:

- `GET /api/public/pages` — All published pages with SEO & structured content
- `GET /api/public/pages/:section/:slug` — Individual page (`?preview=1` returns pending draft content)
- `GET /api/public/navigation` — Active header dropdowns & footer links
- `GET /api/public/settings` — Company info & global SEO defaults
- `GET /api/backup/export` — Full JSON database snapshot download
