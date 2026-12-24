import React from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  Eye,
  Save,
  Send,
  Clock,
  Globe,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  FileEdit,
  Search,
  Plus,
  Sparkles,
  History,
  CalendarClock,
} from 'lucide-react';
import type { CmsPage, PageStatus } from '../types/cms';
import { formatDateTime } from '../types/cms';
import { MediaPickerField } from './MediaPickerField';

interface PageEditorLayoutProps {
  page: CmsPage;
  meta: {
    pageTitle: string;
    mainHeading: string;
    urlSlug: string;
    status: PageStatus;
    seoTitle: string;
    seoDescription: string;
    featuredImage: string;
    featuredImageAlt: string;
    scheduledAt?: string;
  };
  onMetaChange: (patch: Partial<PageEditorLayoutProps['meta']>) => void;
  dirty: boolean;
  saving: boolean;
  publishing: boolean;
  onSaveDraft: () => void;
  onPublish: () => void;
  onDiscardDraft?: () => void;
  onAddNewSection?: () => void;
  onOpenHistory?: () => void;
  children: React.ReactNode;
}

const SECTION_CHIP: Record<string, string> = {
  'who-we-are': 'bg-blue-50 text-blue-700 border-blue-200/80',
  'our-businesses': 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
  'esg-sustainability': 'bg-teal-50 text-teal-700 border-teal-200/80',
  investors: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  careers: 'bg-amber-50 text-amber-700 border-amber-200/80',
  media: 'bg-rose-50 text-rose-700 border-rose-200/80',
};

const SECTION_STRIPE: Record<string, string> = {
  'who-we-are': 'from-blue-600 via-sky-500 to-cyan-400',
  'our-businesses': 'from-indigo-600 via-blue-500 to-violet-500',
  'esg-sustainability': 'from-teal-600 via-emerald-500 to-lime-400',
  investors: 'from-emerald-600 via-teal-500 to-cyan-500',
  careers: 'from-amber-500 via-orange-500 to-yellow-400',
  media: 'from-rose-600 via-pink-500 to-orange-400',
};

export function StatusBadge({ status, hasDraft }: { status: PageStatus; hasDraft?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {status === 'published' && (
        <span className="cms-badge bg-emerald-50 text-emerald-700 border border-emerald-200/80">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Published
        </span>
      )}
      {status === 'draft' && (
        <span className="cms-badge bg-gold-50 text-gold-600 border border-gold-200">
          <FileEdit className="w-3 h-3" /> Draft
        </span>
      )}
      {status === 'review' && (
        <span className="cms-badge bg-sky-50 text-sky-700 border border-sky-200">
          <Clock className="w-3 h-3" /> In Review
        </span>
      )}
      {hasDraft && status === 'published' && (
        <span className="cms-badge bg-amber-50 text-amber-700 border border-amber-200">
          Pending Draft
        </span>
      )}
    </span>
  );
}

export function PageEditorLayout({
  page,
  meta,
  onMetaChange,
  dirty,
  saving,
  publishing,
  onSaveDraft,
  onPublish,
  onDiscardDraft,
  onAddNewSection,
  onOpenHistory,
  children,
}: PageEditorLayoutProps) {
  const stripe = SECTION_STRIPE[page.sectionSlug] || SECTION_STRIPE['who-we-are'];
  const chip = SECTION_CHIP[page.sectionSlug] || SECTION_CHIP['who-we-are'];

  return (
    <div className="min-h-full flex flex-col">
      {/* Colored top accent line */}
      <div className={`h-1 bg-gradient-to-r ${stripe} shrink-0`} />

      {/* Sticky Top Editor Header */}
      <div className="sticky top-0 z-20 bg-white/85 backdrop-blur-md border-b border-slate-200/80 px-5 lg:px-8 py-4 shadow-sm">
        <div className="max-w-[1460px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            {/* Breadcrumb Navigation */}
            <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-1.5">
              <Link to="/" className="hover:text-brand-600 font-medium transition">Dashboard</Link>
              <ChevronRight className="w-3 h-3 text-slate-400" />
              <span>Website Content</span>
              <ChevronRight className="w-3 h-3 text-slate-400" />
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${chip}`}>
                {page.sectionLabel}
              </span>
              <ChevronRight className="w-3 h-3 text-slate-400" />
              <span className="text-slate-900 font-semibold truncate">{page.pageLabel}</span>
            </nav>

            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-xl font-bold text-navy-900 tracking-tight">
                {page.code}. {page.pageLabel}
              </h1>
              <StatusBadge status={meta.status} hasDraft={page.hasDraft} />
              {dirty && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                  <AlertTriangle className="w-3 h-3" /> Unsaved changes
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenHistory && (
              <button type="button" onClick={onOpenHistory} className="cms-btn-ghost text-xs">
                <History className="w-3.5 h-3.5" /> History
              </button>
            )}
            {onAddNewSection && (
              <button type="button" onClick={onAddNewSection} className="cms-btn-ghost text-xs">
                <Plus className="w-3.5 h-3.5" /> Add Section
              </button>
            )}
            <Link
              to={`/preview/${page.sectionSlug}/${page.pageSlug}`}
              target="_blank"
              className="cms-btn-secondary text-xs"
            >
              <Eye className="w-3.5 h-3.5 text-brand-600" />
              Preview Website
            </Link>
            <button type="button" onClick={onSaveDraft} disabled={saving || publishing} className="cms-btn-secondary text-xs">
              <Save className="w-3.5 h-3.5 text-slate-600" />
              {saving ? 'Saving...' : 'Save Draft'}
            </button>
            <button type="button" onClick={onPublish} disabled={saving || publishing} className="cms-btn-publish text-xs">
              <Send className="w-3.5 h-3.5" />
              {publishing ? 'Publishing...' : 'Publish Live'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content + Right Sidebar */}
      <div className="flex-1 p-5 lg:p-8">
        <div className="max-w-[1460px] mx-auto grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_356px] gap-6 items-start">
          {/* Left / Main Content Area */}
          <div className="space-y-5 min-w-0">
            {/* Core Page Title & Main Heading Card */}
            <section className="cms-card overflow-hidden">
              <div className={`h-1 bg-gradient-to-r ${stripe} opacity-80`} />
              <div className="p-5 lg:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-bold text-navy-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-gold-500" />
                    Page Header & Identity
                  </h2>
                  <span className="text-[11px] font-mono text-slate-400">{meta.urlSlug}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="cms-label">Page Title</label>
                    <input
                      type="text"
                      value={meta.pageTitle}
                      onChange={(e) => onMetaChange({ pageTitle: e.target.value })}
                      className="cms-input font-medium"
                    />
                  </div>
                  <div>
                    <label className="cms-label">Main Heading</label>
                    <input
                      type="text"
                      value={meta.mainHeading}
                      onChange={(e) => onMetaChange({ mainHeading: e.target.value })}
                      className="cms-input font-medium"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Page-specific dedicated sections */}
            {children}
          </div>

          {/* Right Sidebar */}
          <aside className="space-y-5 xl:sticky xl:top-[100px]">
            {/* Publish Settings & Status */}
            <div className="cms-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-navy-900">Publish Settings</h3>
                <StatusBadge status={meta.status} />
              </div>

              <div>
                <label className="cms-label">Page Status</label>
                <select
                  value={meta.status}
                  onChange={(e) => onMetaChange({ status: e.target.value as PageStatus })}
                  className="cms-input font-medium"
                >
                  <option value="published">Published (Live)</option>
                  <option value="draft">Draft</option>
                  <option value="review">In Review</option>
                </select>
              </div>

              <div>
                <label className="cms-label flex items-center gap-1">
                  <CalendarClock className="w-3 h-3 text-blue-600" /> Schedule Auto-Publish (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={meta.scheduledAt ? meta.scheduledAt.slice(0, 16) : ''}
                  onChange={(e) => onMetaChange({ scheduledAt: e.target.value ? new Date(e.target.value).toISOString() : '' })}
                  className="cms-input text-xs"
                />
                {meta.scheduledAt && (
                  <p className="text-[11px] text-blue-700 mt-1 font-medium">
                    Queued to publish automatically on schedule when saved.
                  </p>
                )}
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" /> Last Updated
                  </span>
                  <span className="font-semibold text-slate-800">{formatDateTime(page.updatedAt)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Updated By</span>
                  <span className="font-semibold text-slate-800">{page.updatedBy}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-brand-500" /> Live API
                  </span>
                  <a
                    href={`/api/public/pages/${page.sectionSlug}/${page.pageSlug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-[11px] font-semibold text-brand-600 hover:text-brand-700 hover:underline"
                  >
                    JSON Endpoint ↗
                  </a>
                </div>
              </div>

              {page.hasDraft && onDiscardDraft && (
                <button type="button" onClick={onDiscardDraft} className="cms-btn-secondary w-full text-xs">
                  <RotateCcw className="w-3.5 h-3.5" />
                  Discard Pending Draft
                </button>
              )}
            </div>

            {/* SEO Settings */}
            <div className="cms-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-navy-900 flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
                    <Search className="w-3.5 h-3.5" />
                  </span>
                  SEO Settings
                </h3>
                {meta.seoTitle.length >= 20 && meta.seoDescription.length >= 50 && (
                  <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Good
                  </span>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="cms-label mb-0">SEO Title</label>
                  <span className={`text-[11px] font-semibold tabular-nums ${meta.seoTitle.length > 65 ? 'text-amber-600' : 'text-slate-400'}`}>
                    {meta.seoTitle.length}/65
                  </span>
                </div>
                <input
                  type="text"
                  value={meta.seoTitle}
                  onChange={(e) => onMetaChange({ seoTitle: e.target.value })}
                  className="cms-input text-xs"
                  placeholder="Enter meta title"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="cms-label mb-0">SEO Description</label>
                  <span className={`text-[11px] font-semibold tabular-nums ${meta.seoDescription.length > 160 ? 'text-amber-600' : 'text-slate-400'}`}>
                    {meta.seoDescription.length}/160
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={meta.seoDescription}
                  onChange={(e) => onMetaChange({ seoDescription: e.target.value })}
                  className="cms-textarea text-xs"
                  placeholder="Concise search snippet description..."
                />
              </div>

              <div>
                <label className="cms-label">URL Slug</label>
                <input
                  type="text"
                  value={meta.urlSlug}
                  onChange={(e) => onMetaChange({ urlSlug: e.target.value })}
                  className="cms-input font-mono text-xs"
                />
              </div>

              {/* Live SERP Preview */}
              <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-3.5 space-y-1 shadow-inner">
                <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">Google Search Preview</div>
                <div className="text-xs text-emerald-700 truncate font-medium">bkmindustries.com{meta.urlSlug}</div>
                <div className="text-sm font-semibold text-blue-700 leading-snug line-clamp-1">
                  {meta.seoTitle || meta.pageTitle}
                </div>
                <div className="text-xs text-slate-600 leading-snug line-clamp-2">
                  {meta.seoDescription || 'Add a meta description to improve search engine visibility.'}
                </div>
              </div>
            </div>

            {/* Featured Image */}
            <div className="cms-card p-5">
              <MediaPickerField
                label="Featured Image"
                value={meta.featuredImage}
                altText={meta.featuredImageAlt}
                compact
                onChange={(url, alt) =>
                  onMetaChange({ featuredImage: url, featuredImageAlt: alt ?? meta.featuredImageAlt })
                }
              />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
