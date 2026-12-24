const fs = require('node:fs');
const path = require('node:path');

const IMAGES_DIR = path.join(__dirname, '..', 'uploads', 'images');
const DOCS_DIR = path.join(__dirname, '..', 'uploads', 'documents');

function ensureDirs() {
  fs.mkdirSync(IMAGES_DIR, { recursive: true });
  fs.mkdirSync(DOCS_DIR, { recursive: true });
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildCorporateSvg({ title, subtitle, category, bg1, bg2, accent, motif = 'grid', width = 1200, height = 675 }) {
  let motifMarkup = '';
  if (motif === 'grid') {
    motifMarkup = `
      <defs>
        <pattern id="g" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
        </pattern>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#g)" />
      <circle cx="${width * 0.85}" cy="${height * 0.25}" r="220" fill="${accent}" opacity="0.14"/>
      <circle cx="${width * 0.92}" cy="${height * 0.78}" r="160" fill="#ffffff" opacity="0.06"/>
      <rect x="${width * 0.72}" y="${height * 0.3}" width="180" height="180" rx="18" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="2" transform="rotate(14 ${width * 0.72 + 90} ${height * 0.3 + 90})"/>
    `;
  } else if (motif === 'cans') {
    motifMarkup = `
      <g opacity="0.22" transform="translate(${width * 0.62}, ${height * 0.16})">
        <rect x="0" y="60" width="120" height="260" rx="12" fill="#ffffff"/>
        <ellipse cx="60" cy="60" rx="60" ry="18" fill="${accent}"/>
        <ellipse cx="60" cy="320" rx="60" ry="18" fill="#cbd5e1"/>
        <rect x="145" y="110" width="105" height="210" rx="10" fill="#e2e8f0"/>
        <ellipse cx="197.5" cy="110" rx="52.5" ry="15" fill="${accent}"/>
        <rect x="270" y="40" width="110" height="280" rx="12" fill="#ffffff"/>
        <ellipse cx="325" cy="40" rx="55" ry="16" fill="#93c5fd"/>
      </g>
    `;
  } else if (motif === 'caps') {
    motifMarkup = `
      <g opacity="0.22" transform="translate(${width * 0.68}, ${height * 0.22})">
        <circle cx="95" cy="95" r="88" fill="none" stroke="#ffffff" stroke-width="14" stroke-dasharray="12 8"/>
        <circle cx="95" cy="95" r="64" fill="${accent}" opacity="0.8"/>
        <circle cx="95" cy="95" r="46" fill="none" stroke="#ffffff" stroke-width="2"/>
        <circle cx="245" cy="215" r="76" fill="none" stroke="#e2e8f0" stroke-width="12" stroke-dasharray="10 7"/>
        <circle cx="245" cy="215" r="54" fill="#ffffff" opacity="0.55"/>
      </g>
    `;
  } else if (motif === 'ship') {
    motifMarkup = `
      <g opacity="0.22" transform="translate(${width * 0.56}, ${height * 0.34})">
        <path d="M20 150 L400 150 L360 220 L55 220 Z" fill="#ffffff"/>
        <rect x="110" y="85" width="90" height="65" fill="#93c5fd"/>
        <rect x="210" y="65" width="110" height="85" fill="${accent}"/>
        <rect x="250" y="35" width="45" height="30" fill="#e2e8f0"/>
        <path d="M0 245 Q60 225 120 245 T240 245 T360 245 T480 245" fill="none" stroke="#93c5fd" stroke-width="5"/>
        <path d="M-20 275 Q60 255 140 275 T300 275 T460 275" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.6"/>
      </g>
    `;
  } else if (motif === 'digital') {
    motifMarkup = `
      <g opacity="0.22" stroke="#93c5fd" stroke-width="2" fill="none" transform="translate(${width * 0.62}, ${height * 0.14})">
        <line x1="40" y1="60" x2="180" y2="140"/>
        <line x1="180" y1="140" x2="310" y2="70"/>
        <line x1="180" y1="140" x2="260" y2="270"/>
        <line x1="40" y1="60" x2="90" y2="250"/>
        <line x1="90" y1="250" x2="260" y2="270"/>
        <circle cx="40" cy="60" r="14" fill="${accent}"/>
        <circle cx="180" cy="140" r="22" fill="#ffffff"/>
        <circle cx="310" cy="70" r="16" fill="${accent}"/>
        <circle cx="90" cy="250" r="12" fill="#ffffff"/>
        <circle cx="260" cy="270" r="18" fill="${accent}"/>
      </g>
    `;
  } else if (motif === 'governance') {
    motifMarkup = `
      <g transform="translate(${width * 0.56}, ${height * 0.17})">
        <rect x="65" y="0" width="270" height="72" rx="10" fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.4)" stroke-width="1.5"/>
        <text x="200" y="34" text-anchor="middle" fill="#ffffff" font-family="Inter,Arial,sans-serif" font-size="14" font-weight="700">TIER 1 · BOARD OF DIRECTORS</text>
        <text x="200" y="54" text-anchor="middle" fill="rgba(255,255,255,0.78)" font-family="Inter,Arial,sans-serif" font-size="11">Strategic Oversight &amp; Fiduciary Duty</text>
        <line x1="200" y1="72" x2="200" y2="108" stroke="rgba(255,255,255,0.5)" stroke-width="2"/>
        <rect x="35" y="108" width="330" height="72" rx="10" fill="rgba(255,255,255,0.13)" stroke="rgba(255,255,255,0.35)" stroke-width="1.5"/>
        <text x="200" y="142" text-anchor="middle" fill="#ffffff" font-family="Inter,Arial,sans-serif" font-size="14" font-weight="700">TIER 2 · BOARD COMMITTEES</text>
        <text x="200" y="162" text-anchor="middle" fill="rgba(255,255,255,0.78)" font-family="Inter,Arial,sans-serif" font-size="11">Audit · NRC · Risk · CSR · Stakeholders</text>
        <line x1="200" y1="180" x2="200" y2="216" stroke="rgba(255,255,255,0.5)" stroke-width="2"/>
        <rect x="0" y="216" width="400" height="76" rx="10" fill="${accent}" opacity="0.45" stroke="rgba(255,255,255,0.4)" stroke-width="1.5"/>
        <text x="200" y="250" text-anchor="middle" fill="#ffffff" font-family="Inter,Arial,sans-serif" font-size="14" font-weight="700">TIER 3 · EXECUTIVE MANAGEMENT</text>
        <text x="200" y="271" text-anchor="middle" fill="rgba(255,255,255,0.88)" font-family="Inter,Arial,sans-serif" font-size="11">Operations · Compliance · Business Verticals</text>
      </g>
    `;
  } else if (motif === 'award') {
    motifMarkup = `
      <g opacity="0.26" transform="translate(${width * 0.69}, ${height * 0.19})">
        <circle cx="110" cy="110" r="96" fill="none" stroke="${accent}" stroke-width="6"/>
        <circle cx="110" cy="110" r="76" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="6 5"/>
        <polygon points="110,48 128,90 174,94 139,124 150,169 110,145 70,169 81,124 46,94 92,90" fill="${accent}"/>
        <path d="M72 195 L56 290 L110 264 L164 290 L148 195" fill="none" stroke="#ffffff" stroke-width="6"/>
      </g>
    `;
  } else if (motif === 'portrait') {
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="680" viewBox="0 0 600 680">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
  </defs>
  <rect width="600" height="680" fill="url(#bg)"/>
  <circle cx="480" cy="140" r="160" fill="${accent}" opacity="0.16"/>
  <circle cx="300" cy="255" r="96" fill="#ffffff" opacity="0.9"/>
  <path d="M120 620 C120 460 198 390 300 390 C402 390 480 460 480 620 Z" fill="#ffffff" opacity="0.88"/>
  <text x="300" y="280" text-anchor="middle" fill="${bg1}" font-family="Inter,Arial,sans-serif" font-size="68" font-weight="700">${escapeXml(category)}</text>
  <rect x="0" y="548" width="600" height="132" fill="rgba(7,17,31,0.78)"/>
  <text x="300" y="606" text-anchor="middle" fill="#ffffff" font-family="Inter,Arial,sans-serif" font-size="28" font-weight="700">${escapeXml(title)}</text>
  <text x="300" y="642" text-anchor="middle" fill="#93c5fd" font-family="Inter,Arial,sans-serif" font-size="18" font-weight="500">${escapeXml(subtitle)}</text>
</svg>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  ${motifMarkup}
  <rect x="64" y="58" width="16" height="16" rx="3" fill="${accent}"/>
  <text x="92" y="72" fill="rgba(255,255,255,0.85)" font-family="Inter,Arial,sans-serif" font-size="16" font-weight="600" letter-spacing="1.6">BKM INDUSTRIES LIMITED</text>
  <rect x="64" y="${height - 235}" width="180" height="30" rx="6" fill="${accent}" opacity="0.9"/>
  <text x="154" y="${height - 215}" text-anchor="middle" fill="#ffffff" font-family="Inter,Arial,sans-serif" font-size="12" font-weight="700" letter-spacing="1">${escapeXml(category.toUpperCase())}</text>
  <text x="64" y="${height - 150}" fill="#ffffff" font-family="Inter,Arial,sans-serif" font-size="44" font-weight="700">${escapeXml(title)}</text>
  <text x="64" y="${height - 102}" fill="rgba(226,232,240,0.9)" font-family="Inter,Arial,sans-serif" font-size="22" font-weight="400">${escapeXml(subtitle)}</text>
  <rect x="64" y="${height - 62}" width="96" height="4" rx="2" fill="${accent}"/>
</svg>`;
}

function buildMinimalPdf(title, subtitle, bodyLines) {
  const safe = (s) =>
    String(s)
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)')
      .replace(/[^\x20-\x7E]/g, '-');

  const lines = [
    'BT',
    '/F1 18 Tf',
    '54 740 Td',
    `(${safe('BKM Industries Limited')}) Tj`,
    '/F1 14 Tf',
    '0 -28 Td',
    `(${safe(title)}) Tj`,
    '/F1 10 Tf',
    '0 -20 Td',
    `(${safe(subtitle)}) Tj`,
    '0 -16 Td',
    `(${safe('---------------------------------------------------------------------')}) Tj`,
  ];

  for (const line of bodyLines) {
    lines.push('0 -18 Td');
    lines.push(`(${safe(line)}) Tj`);
  }

  lines.push('0 -36 Td');
  lines.push(`(${safe('Published via BKM Industries Limited CMS Admin Panel | Registered Office: Kolkata, India')}) Tj`);
  lines.push('ET');

  const streamContent = lines.join('\n');
  const objects = [];
  const addObj = (body) => {
    objects.push(body);
    return objects.length;
  };

  addObj('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  addObj('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  addObj('3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 4 0 R >> >> /MediaBox [0 0 612 792] /Contents 5 0 R >>\nendobj\n');
  addObj('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');
  addObj(`5 0 obj\n<< /Length ${Buffer.byteLength(streamContent, 'utf8')} >>\nstream\n${streamContent}\nendstream\nendobj\n`);

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

const IMAGE_SPECS = [
  { filename: 'about-industrial-impact.svg', folder: 'about-us', displayName: 'Driving Industrial Impact Banner', alt: 'BKM Industries manufacturing excellence facility driving industrial impact', title: 'Driving Industrial Impact', subtitle: 'Integrated manufacturing across packaging, marine & digital verticals', category: 'About Us', bg1: '#0C1B30', bg2: '#1C365D', accent: '#3B82F6', motif: 'grid' },
  { filename: 'about-core-values.svg', folder: 'about-us', displayName: 'Our Core Values Visual', alt: 'Integrity, precision, sustainability and partnership core values graphic', title: 'Our Core Values', subtitle: 'Integrity  |  Precision  |  Sustainability  |  Excellence', category: 'Who We Are', bg1: '#10243F', bg2: '#1E436E', accent: '#10B981', motif: 'grid' },
  { filename: 'about-precision-engineering.svg', folder: 'about-us', displayName: 'Precision Engineering Global Impact', alt: 'Precision engineering and global export impact graphic', title: 'Precision Engineering', subtitle: 'Serving FMCG, beverage & industrial leaders worldwide', category: 'Global Reach', bg1: '#0B172A', bg2: '#23446F', accent: '#0EA5E9', motif: 'grid' },
  { filename: 'journey-heritage.svg', folder: 'about-us', displayName: 'Humble Beginnings Banner', alt: 'BKM Industries Limited corporate heritage and journey banner', title: 'Humble Beginnings', subtitle: 'Extraordinary vision across decades of industrial growth', category: 'Our Journey', bg1: '#17253B', bg2: '#2B4263', accent: '#F59E0B', motif: 'grid' },
  { filename: 'journey-1995.svg', folder: 'about-us', displayName: 'Timeline 1995 Foundation', alt: 'BKM Industries founding facility milestone in 1995', title: '1995 · Foundation', subtitle: 'First precision metal packaging line commissioned', category: 'Milestone', bg1: '#1B2A42', bg2: '#2C4261', accent: '#F59E0B', motif: 'cans' },
  { filename: 'journey-2008.svg', folder: 'about-us', displayName: 'Timeline 2008 Public Listing', alt: 'BKM Industries equity expansion and national distribution', title: '2008 · Scale & Listing', subtitle: 'Expanded pan-India manufacturing footprint', category: 'Milestone', bg1: '#0E243B', bg2: '#1C4166', accent: '#38BDF8', motif: 'grid' },
  { filename: 'journey-2016.svg', folder: 'about-us', displayName: 'Timeline 2016 Closures Expansion', alt: 'Automated ROPP closures and metal crown caps plant', title: '2016 · Closures Plant', subtitle: 'Automated ROPP & Crown Cap high-speed lines', category: 'Milestone', bg1: '#12263F', bg2: '#21456B', accent: '#10B981', motif: 'caps' },
  { filename: 'journey-2025.svg', folder: 'about-us', displayName: 'Timeline 2025 Marine & Digital', alt: 'Shipbuilding & marine logistics and digital services expansion', title: '2025 · Diversification', subtitle: 'Inland marine barges & North America digital growth', category: 'Milestone', bg1: '#0C1B30', bg2: '#1E3A5F', accent: '#3B82F6', motif: 'digital' },
  { filename: 'leader-rajesh.svg', folder: 'leadership', displayName: 'Rajesh Agarwal Portrait', alt: 'Portrait of Rajesh Agarwal, Managing Director', title: 'Rajesh Agarwal', subtitle: 'Managing Director', category: 'RA', bg1: '#0F2137', bg2: '#244672', accent: '#3B82F6', motif: 'portrait', width: 600, height: 680 },
  { filename: 'leader-ananya.svg', folder: 'leadership', displayName: 'Ananya Chatterjee Portrait', alt: 'Portrait of Ananya Chatterjee, Chief Financial Officer', title: 'Ananya Chatterjee', subtitle: 'Chief Financial Officer', category: 'AC', bg1: '#152B46', bg2: '#2A4E7A', accent: '#0EA5E9', motif: 'portrait', width: 600, height: 680 },
  { filename: 'leader-vikram.svg', folder: 'leadership', displayName: 'Vikram Singhania Portrait', alt: 'Portrait of Vikram Singhania, Independent Director', title: 'Vikram Singhania', subtitle: 'Independent Director', category: 'VS', bg1: '#12263A', bg2: '#2C4968', accent: '#10B981', motif: 'portrait', width: 600, height: 680 },
  { filename: 'leader-meera.svg', folder: 'leadership', displayName: 'Meera Nair Portrait', alt: 'Portrait of Meera Nair, Head of Packaging Operations', title: 'Meera Nair', subtitle: 'Head of Operations', category: 'MN', bg1: '#1B2D45', bg2: '#31527C', accent: '#F59E0B', motif: 'portrait', width: 600, height: 680 },
  { filename: 'governance-framework.svg', folder: 'leadership', displayName: 'Three-Tier Governance Framework', alt: 'Three-tier corporate governance framework diagram of BKM Industries', title: 'Three-Tier Governance', subtitle: 'Structured oversight from Board to Operations', category: 'Governance', bg1: '#0B192C', bg2: '#1C365D', accent: '#3B82F6', motif: 'governance' },
  { filename: 'award-packaging.svg', folder: 'awards', displayName: 'National Packaging Quality Excellence Award', alt: 'Certificate for National Packaging Quality Excellence Award', title: 'Quality Excellence Award', subtitle: 'National Packaging Quality Excellence Award', category: 'Award', bg1: '#132744', bg2: '#244A75', accent: '#F59E0B', motif: 'award' },
  { filename: 'award-green-factory.svg', folder: 'awards', displayName: '5-Star Green Factory Certification', alt: '5-Star Green Factory Certification awarded to BKM Industries', title: '5-Star Green Factory', subtitle: 'Sustainable manufacturing & low-carbon certification', category: 'Certification', bg1: '#0B2B26', bg2: '#164E46', accent: '#10B981', motif: 'award' },
  { filename: 'biz-tin-cans.svg', folder: 'businesses', displayName: 'Tin Cans Packaging Banner', alt: 'Precision general line tin cans and metal containers manufactured by BKM', title: 'Tin Cans Packaging', subtitle: 'Precision general line tin cans & industrial containers', category: 'Our Businesses', bg1: '#0F223A', bg2: '#1F4670', accent: '#3B82F6', motif: 'cans' },
  { filename: 'biz-tin-cans-detail.svg', folder: 'businesses', displayName: 'High-Performance Tin Containers', alt: 'High-performance litho-printed tin cans for paints, oils and foods', title: 'General Line Tin Cans', subtitle: 'Custom lithography, food-grade linings & leak-proof seams', category: 'Product', bg1: '#162C47', bg2: '#284E79', accent: '#60A5FA', motif: 'cans' },
  { filename: 'biz-ropp.svg', folder: 'businesses', displayName: 'ROPP Closures Banner', alt: 'Aluminium Roll-On Pilfer-Proof closures by BKM Industries', title: 'ROPP Closures', subtitle: 'Tamper-evident aluminium closures for spirits & pharma', category: 'Our Businesses', bg1: '#11263F', bg2: '#214A70', accent: '#0EA5E9', motif: 'caps' },
  { filename: 'biz-ropp-detail.svg', folder: 'businesses', displayName: 'Aluminium Pilfer-Proof Caps', alt: 'High-precision aluminium ROPP caps with custom printing', title: 'Aluminium Closures', subtitle: 'Multi-color side & top printing with precision knurling', category: 'Product', bg1: '#0D2136', bg2: '#1F4568', accent: '#38BDF8', motif: 'caps' },
  { filename: 'biz-crowns.svg', folder: 'businesses', displayName: 'Metal Crown Caps Banner', alt: 'High-performance metal crown caps and corks for beverage bottling', title: 'Metal Crown Caps', subtitle: 'High-speed bottling crown caps & PVC-free liners', category: 'Our Businesses', bg1: '#1A2438', bg2: '#2E4366', accent: '#F59E0B', motif: 'caps' },
  { filename: 'biz-crowns-detail.svg', folder: 'businesses', displayName: 'Beverage Crown Caps Detail', alt: 'Oxygen-scavenging crown caps for carbonated beverages and breweries', title: 'Crown Caps & Corks', subtitle: 'Consistent crimp geometry & carbonation retention', category: 'Product', bg1: '#162033', bg2: '#33486B', accent: '#FBBF24', motif: 'caps' },
  { filename: 'biz-marine.svg', folder: 'businesses', displayName: 'Shipbuilding & Marine Banner', alt: 'BKM Industries shipbuilding and inland cargo barge logistics', title: 'Shipbuilding & Marine', subtitle: 'Offshore logistics & inland cargo barge construction', category: 'Our Businesses', bg1: '#0A2239', bg2: '#14446B', accent: '#38BDF8', motif: 'ship' },
  { filename: 'biz-marine-barges.svg', folder: 'businesses', displayName: 'Six Cargo Barges Update', alt: 'Six cargo barges commissioned for inland waterway trade', title: 'Six Cargo Barges', subtitle: 'Offshore logistics deal sealed for inland trade', category: 'News Update', bg1: '#0D2942', bg2: '#1D527D', accent: '#0EA5E9', motif: 'ship' },
  { filename: 'biz-digital.svg', folder: 'businesses', displayName: 'Digital Services Banner', alt: 'BKM Digital Services enterprise digitisation platform', title: 'Digital Services', subtitle: 'Enterprise digitisation & intelligent automation', category: 'Our Businesses', bg1: '#0D1B33', bg2: '#223A6B', accent: '#6366F1', motif: 'digital' },
  { filename: 'biz-digital-na.svg', folder: 'businesses', displayName: 'North America Client Base Expansion', alt: 'BKM digitisation services expanding North America client base', title: 'North America Growth', subtitle: 'Digitisation services expand across enterprise clients', category: 'Business Update', bg1: '#101F3A', bg2: '#28457D', accent: '#3B82F6', motif: 'digital' },
  { filename: 'investors-hero.svg', folder: 'investors', displayName: 'Investor Relations Hero Banner', alt: 'BKM Industries Investor Relations delivering sustainable value', title: 'Investor Relations', subtitle: 'Delivering sustainable long-term shareholder value', category: 'Investors', bg1: '#0B1A2E', bg2: '#1A365D', accent: '#10B981', motif: 'grid' },
];

const PDF_SPECS = [
  {
    filename: 'annual-report-2024-25.pdf',
    folder: 'documents',
    displayName: 'Annual Report 2024-25',
    alt: 'BKM Industries Annual Report FY 2024-25 PDF',
    title: 'Annual Report 2024-25',
    subtitle: 'Integrated Financial & Operational Performance Review',
    lines: [
      'Reporting Period: April 1, 2024 - March 31, 2025',
      'Total Revenue from Operations: INR 482.6 Crore (+14.2% YoY)',
      'EBITDA Margin: 13.8% | Improved operational efficiency across plants',
      'Key Highlights: Expanded ROPP capacity, 6 inland cargo barges order,',
      'and North America expansion in Digital Services.',
    ],
  },
  {
    filename: 'financial-results-2025-26.pdf',
    folder: 'documents',
    displayName: 'Financial Results 2025-26',
    alt: 'BKM Industries Financial Results FY 2025-26 PDF',
    title: 'Financial Results 2025-26',
    subtitle: 'Audited & Unaudited Quarterly Financial Statements',
    lines: [
      'Reporting Period: FY 2025-26 (Q1 to Q4)',
      'Standalone & Consolidated Results prepared in accordance with Ind AS.',
      'Limited Review Report issued by Statutory Auditors without qualification.',
      'Approved by the Board of Directors and submitted to BSE / NSE.',
    ],
  },
  {
    filename: 'corporate-governance-report-q4.pdf',
    folder: 'documents',
    displayName: 'Corporate Governance Report (Q4)',
    alt: 'Corporate Governance Report Q4 FY26 SEBI LODR',
    title: 'Corporate Governance Report (Q4)',
    subtitle: 'Regulation 27(2) of SEBI (LODR) Regulations, 2015',
    lines: [
      'Quarter Ended: March 31, 2026',
      'Board Composition: Balanced mix of Executive & Independent Directors.',
      'All statutory committee meetings conducted within prescribed timelines.',
      'Zero unresolved investor grievances as of quarter end.',
    ],
  },
  {
    filename: 'corporate-governance-policy.pdf',
    folder: 'documents',
    displayName: 'Corporate Governance Policy',
    alt: 'BKM Industries Corporate Governance Policy Document',
    title: 'Corporate Governance Policy',
    subtitle: 'Framework for Ethics, Board Oversight & Stakeholder Transparency',
    lines: [
      'Covers Board Charter, Code of Conduct, Whistle Blower Policy,',
      'Related Party Transactions Policy, and Risk Management Framework.',
      'Reviewed annually by the Board of Directors.',
    ],
  },
  {
    filename: 'shareholding-pattern-q4-fy26.pdf',
    folder: 'documents',
    displayName: 'Shareholding Pattern (Q4 FY26)',
    alt: 'Shareholding Pattern Q4 FY26 under Regulation 31',
    title: 'Shareholding Pattern (Q4 FY26)',
    subtitle: 'Regulation 31(1)(b) Filing as on March 31, 2026',
    lines: [
      'Promoter & Promoter Group: 54.20%',
      'Domestic Institutional Investors (DII): 14.85%',
      'Foreign Portfolio Investors (FPI): 8.40%',
      'Public & Retail Shareholders: 22.55%',
    ],
  },
  {
    filename: 'dividend-payment-history.pdf',
    folder: 'documents',
    displayName: 'Dividend Payment History',
    alt: 'Historical dividend declarations and payout records',
    title: 'Dividend Payment History',
    subtitle: 'Record of Declared Equity Dividends (FY22 - FY26)',
    lines: [
      'FY 2025-26 (Proposed): INR 1.50 per equity share',
      'FY 2024-25 (Final): INR 1.25 per equity share',
      'FY 2023-24 (Final): INR 1.00 per equity share',
      'FY 2022-23 (Final): INR 0.75 per equity share',
    ],
  },
  {
    filename: 'board-meeting-outcome-q4.pdf',
    folder: 'documents',
    displayName: 'Board Meeting Outcome & Limited Review',
    alt: 'Stock exchange intimation of board meeting outcome',
    title: 'Board Meeting Outcome & Limited Review',
    subtitle: 'Submission under Regulation 30 & 33 of SEBI LODR',
    lines: [
      'Meeting Date: 14 May 2026',
      'Agenda: Approval of Audited Financial Results & AGM Notice',
      'Filed electronically with BSE Limited & National Stock Exchange of India.',
    ],
  },
];

function generateAllAssets() {
  ensureDirs();
  const createdImages = [];
  for (const spec of IMAGE_SPECS) {
    const filePath = path.join(IMAGES_DIR, spec.filename);
    if (!fs.existsSync(filePath)) {
      const svg = buildCorporateSvg(spec);
      fs.writeFileSync(filePath, svg, 'utf8');
    }
    const stat = fs.statSync(filePath);
    createdImages.push({
      ...spec,
      url: `/uploads/images/${spec.filename}`,
      sizeBytes: stat.size,
      width: spec.width || 1200,
      height: spec.height || 675,
      mimeType: 'image/svg+xml',
      mediaType: 'image',
    });
  }

  const createdDocs = [];
  for (const spec of PDF_SPECS) {
    const filePath = path.join(DOCS_DIR, spec.filename);
    if (!fs.existsSync(filePath)) {
      const pdf = buildMinimalPdf(spec.title, spec.subtitle, spec.lines);
      fs.writeFileSync(filePath, pdf);
    }
    const stat = fs.statSync(filePath);
    createdDocs.push({
      ...spec,
      url: `/uploads/documents/${spec.filename}`,
      sizeBytes: stat.size,
      width: null,
      height: null,
      mimeType: 'application/pdf',
      mediaType: 'document',
    });
  }

  return { images: createdImages, documents: createdDocs };
}

module.exports = { generateAllAssets, IMAGES_DIR, DOCS_DIR };
