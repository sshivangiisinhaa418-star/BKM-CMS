export type PageStatus = 'published' | 'draft' | 'review';

export interface CmsPage {
  id: number;
  sectionSlug: string;
  pageSlug: string;
  sectionLabel: string;
  pageLabel: string;
  code: string;
  sortOrder: number;
  pageTitle: string;
  mainHeading: string;
  urlSlug: string;
  status: PageStatus;
  seoTitle: string;
  seoDescription: string;
  featuredImage: string;
  featuredImageAlt: string;
  isCustom?: boolean;
  version?: number;
  hasDraft: boolean;
  scheduledAt?: string | null;
  publishedAt: string | null;
  updatedAt: string;
  updatedBy: string;
  content?: Record<string, any>;
  draft?: Record<string, any> | null;
}

export interface SystemDiagnostics {
  nodeVersion: string;
  uptimeSeconds: number;
  authMode: 'strict' | 'studio-optional';
  database: {
    engine: string;
    path: string;
    sizeBytes: number;
    tables: Record<string, number>;
  };
  memoryMb: number;
}

export interface PageRevision {
  id: number;
  versionNumber: number;
  action: string;
  summary: string;
  pageTitle: string;
  mainHeading: string;
  seoTitle: string;
  authorName: string;
  createdAt: string;
}

export interface MediaFolder {
  id: number;
  name: string;
  slug: string;
  count: number;
  created_at: string;
}

export interface MediaItem {
  id: number;
  filename: string;
  originalName: string;
  displayName: string;
  url: string;
  folderId: number | null;
  folderName: string;
  folderSlug: string;
  mediaType: 'image' | 'document';
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  altText: string;
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
  usedIn: Array<{ pageLabel: string; route: string }>;
}

export interface NavigationItem {
  id: number;
  location: 'header' | 'footer';
  parentId: number | null;
  label: string;
  url: string;
  sectionSlug: string | null;
  pageSlug: string | null;
  sortOrder: number;
  isVisible: boolean;
  openNewTab: boolean;
}

export interface CmsUser {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'editor' | 'reviewer';
  department: string;
  status: 'active' | 'inactive';
  lastLogin: string | null;
  createdAt: string;
}

export interface AuditLog {
  id: number;
  user_name: string;
  action: string;
  target_type: string;
  target_label: string;
  details: string;
  created_at: string;
}

export interface ContentBlock {
  id: string;
  heading: string;
  description: string;
  image?: string;
  imageAlt?: string;
  ctaText?: string;
  ctaUrl?: string;
}

export interface DashboardData {
  company?: {
    companyName?: string;
    cin?: string;
    bseScripCode?: string;
    nseSymbol?: string;
    registeredAddress?: string;
    websiteUrl?: string;
    manufacturingUnits?: string;
  };
  totals: {
    pages: number;
    published: number;
    drafts: number;
    inReview: number;
    pendingDraftEdits: number;
    scheduled?: number;
    revisions?: number;
    images: number;
    documents: number;
    storageBytes: number;
    users: number;
  };
  sections: Array<{
    sectionSlug: string;
    sectionLabel: string;
    total: number;
    published: number;
    drafts: number;
  }>;
  recentPages: Array<{
    sectionSlug: string;
    sectionLabel: string;
    pageSlug: string;
    pageLabel: string;
    status: PageStatus;
    hasDraft: boolean;
    updatedAt: string;
    updatedBy: string;
  }>;
  recentActivity: AuditLog[];
}

export const WEBSITE_TREE = [
  {
    slug: 'who-we-are',
    label: 'Who We Are',
    description: 'Corporate identity, journey, leadership & recognition',
    pages: [
      { code: 'A', slug: 'about-us', label: 'About Us' },
      { code: 'B', slug: 'our-journey-history', label: 'Our Journey & History' },
      { code: 'C', slug: 'leadership', label: 'Leadership' },
      { code: 'D', slug: 'awards-recognition', label: 'Awards & Recognition' },
    ],
  },
  {
    slug: 'our-businesses',
    label: 'Our Businesses',
    description: 'Packaging, shipbuilding & digital service verticals',
    pages: [
      { code: 'A', slug: 'overview', label: 'Overview' },
      { code: 'B', slug: 'tin-cans-packaging', label: 'Tin Cans Packaging' },
      { code: 'C', slug: 'ropp-closures', label: 'ROPP Closures' },
      { code: 'D', slug: 'metal-crown-caps', label: 'Metal Crown Caps' },
      { code: 'E', slug: 'shipbuilding-marine', label: 'Shipbuilding & Marine' },
      { code: 'F', slug: 'digital-services', label: 'Digital Services' },
    ],
  },
  {
    slug: 'esg-sustainability',
    label: 'ESG & Sustainability',
    description: 'Transforming communities, planet, workplace & eco-friendly metal',
    pages: [
      { code: 'A', slug: 'esg-overview', label: 'ESG & Sustainability' },
      { code: 'B', slug: 'community-initiatives', label: 'Community Initiatives' },
      { code: 'C', slug: 'environmental-policies', label: 'Environmental Policies' },
      { code: 'D', slug: 'workplace-safety', label: 'Workplace Safety' },
    ],
  },
  {
    slug: 'investors',
    label: 'Investors',
    description: 'Financial results, governance, filings & calendar',
    pages: [
      { code: 'A', slug: 'investor-overview', label: 'Investor Overview' },
      { code: 'B', slug: 'results-reports', label: 'Results & Reports' },
      { code: 'C', slug: 'shareholder-information', label: 'Shareholder Information' },
      { code: 'D', slug: 'corporate-governance', label: 'Corporate Governance' },
      { code: 'E', slug: 'stock-exchange-announcements', label: 'Stock Exchange Announcements' },
      { code: 'F', slug: 'sebi-disclosures', label: 'SEBI Disclosures' },
      { code: 'G', slug: 'corporate-calendar', label: 'Corporate Calendar' },
      { code: 'H', slug: 'investor-contact', label: 'Investor Contact' },
    ],
  },
  {
    slug: 'careers',
    label: 'Careers',
    description: 'Workplace culture, benefits & open job listings',
    pages: [
      { code: 'A', slug: 'overview', label: 'Careers & Culture' },
      { code: 'B', slug: 'open-positions', label: 'Open Positions' },
    ],
  },
  {
    slug: 'media',
    label: 'Media',
    description: 'Latest press releases, Investor Desk PDFs & newsroom',
    pages: [
      { code: 'A', slug: 'press-releases', label: 'Press Releases & Investor Desk' },
      { code: 'B', slug: 'newsroom-media-kit', label: 'Newsroom & Media Kit' },
    ],
  },
] as const;

export function makeId(prefix = 'item') {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function formatBytes(bytes: number) {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function formatDateTime(iso: string | null | undefined) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDate(iso: string | null | undefined) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}
