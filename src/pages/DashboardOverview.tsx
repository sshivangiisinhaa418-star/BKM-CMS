import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  CheckCircle2,
  Clock,
  Images,
  FileDown,
  Building2,
  Briefcase,
  TrendingUp,
  ArrowRight,
  ExternalLink,
  Activity,
  Users,
  Search,
  Layers,
  Sparkles,
  Globe,
  Leaf,
  UserPlus,
  Newspaper,
} from 'lucide-react';
import { api } from '../lib/api';
import { WEBSITE_TREE, formatBytes, formatDateTime, type CmsPage, type DashboardData } from '../types/cms';
import { StatusBadge } from '../components/PageEditorLayout';

const SECTION_META: Record<
  string,
  {
    icon: React.ReactNode;
    bar: string;
    headerBg: string;
    iconBox: string;
    hoverRow: string;
    pill: string;
  }
> = {
  'who-we-are': {
    icon: <Building2 className="w-5 h-5" />,
    bar: 'from-blue-600 via-sky-500 to-cyan-400',
    headerBg: 'bg-gradient-to-br from-blue-50/90 via-white to-sky-50/60',
    iconBox: 'bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-sm',
    hoverRow: 'hover:bg-blue-50/60',
    pill: 'bg-blue-50 text-blue-700 border-blue-200/80',
  },
  'our-businesses': {
    icon: <Briefcase className="w-5 h-5" />,
    bar: 'from-indigo-600 via-blue-500 to-violet-500',
    headerBg: 'bg-gradient-to-br from-indigo-50/90 via-white to-violet-50/60',
    iconBox: 'bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-sm',
    hoverRow: 'hover:bg-indigo-50/60',
    pill: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
  },
  'esg-sustainability': {
    icon: <Leaf className="w-5 h-5" />,
    bar: 'from-teal-600 via-emerald-500 to-lime-400',
    headerBg: 'bg-gradient-to-br from-teal-50/90 via-white to-emerald-50/60',
    iconBox: 'bg-gradient-to-br from-teal-500 to-emerald-700 text-white shadow-sm',
    hoverRow: 'hover:bg-teal-50/60',
    pill: 'bg-teal-50 text-teal-700 border-teal-200/80',
  },
  investors: {
    icon: <TrendingUp className="w-5 h-5" />,
    bar: 'from-emerald-600 via-teal-500 to-cyan-500',
    headerBg: 'bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/60',
    iconBox: 'bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-sm',
    hoverRow: 'hover:bg-emerald-50/60',
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  },
  careers: {
    icon: <UserPlus className="w-5 h-5" />,
    bar: 'from-amber-500 via-orange-500 to-yellow-400',
    headerBg: 'bg-gradient-to-br from-amber-50/90 via-white to-orange-50/60',
    iconBox: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-sm',
    hoverRow: 'hover:bg-amber-50/60',
    pill: 'bg-amber-50 text-amber-700 border-amber-200/80',
  },
  media: {
    icon: <Newspaper className="w-5 h-5" />,
    bar: 'from-rose-600 via-pink-500 to-orange-400',
    headerBg: 'bg-gradient-to-br from-rose-50/90 via-white to-pink-50/60',
    iconBox: 'bg-gradient-to-br from-rose-500 to-pink-700 text-white shadow-sm',
    hoverRow: 'hover:bg-rose-50/60',
    pill: 'bg-rose-50 text-rose-700 border-rose-200/80',
  },
};

export function DashboardOverview() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getDashboard(), api.listPages()])
      .then(([d, p]) => {
        setData(d);
        setPages(p.pages);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[50vh] text-sm font-medium text-slate-500">
        Loading BKM Industries CMS dashboard...
      </div>
    );
  }

  const pageMap = new Map<string, CmsPage>();
  pages.forEach((p) => pageMap.set(`${p.sectionSlug}/${p.pageSlug}`, p));

  const totals = data?.totals || {
    pages: 18,
    published: 0,
    drafts: 0,
    inReview: 0,
    pendingDraftEdits: 0,
    images: 0,
    documents: 0,
    storageBytes: 0,
    users: 0,
  };

  return (
    <div className="p-5 lg:p-8 max-w-[1460px] mx-auto space-y-7">
      {/* Designer Executive Welcome Hero */}
      <div className="relative rounded-3xl hero-mesh text-white overflow-hidden shadow-panel">
        <div className="absolute inset-0 hero-dots opacity-40" />
        <div className="relative px-6 py-7 lg:px-9 lg:py-8 flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold tracking-wide text-gold-200 backdrop-blur-sm mb-3">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Live Corporate CMS · {data?.company?.bseScripCode ? `BSE: ${data.company.bseScripCode}` : 'BSE: 539043'} · {data?.company?.nseSymbol ? `NSE: ${data.company.nseSymbol}` : 'NSE: BKMINDST'}
            </div>
            <h1 className="font-display text-2xl lg:text-3xl font-extrabold tracking-tight leading-tight">
              BKM Industries Limited
              <span className="block text-sky-300 font-semibold text-lg lg:text-xl mt-0.5">
                Corporate Website Content Studio
              </span>
            </h1>
            <p className="text-sm text-slate-300/95 mt-2.5 leading-relaxed max-w-xl">
              CIN <code className="text-white/95 font-mono text-xs bg-white/10 px-1.5 py-0.5 rounded">{data?.company?.cin || 'L27100WB2011PLC161235'}</code> ·{' '}
              Manage all {totals.pages} structured pages across all 6 website sections, revision history, scheduled publishes, PDF disclosures, careers, press releases, and live API sync.
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-4 text-[11px] font-medium text-slate-300">
              <span className="px-2.5 py-1 rounded-lg bg-white/[0.07] border border-white/10">
                <strong className="text-white">{totals.revisions ?? 36}</strong> revision snapshots
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-white/[0.07] border border-white/10">
                <strong className="text-white">{totals.scheduled ?? 0}</strong> scheduled publishes
              </span>
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noreferrer"
                className="px-2.5 py-1 rounded-lg bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 text-sky-300 transition"
              >
                Live sitemap.xml ↗
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/media"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold backdrop-blur-sm transition"
            >
              <Images className="w-4 h-4 text-gold-400" />
              Image Library
            </Link>
            <Link
              to="/preview/who-we-are/about-us"
              target="_blank"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-b from-gold-400 to-gold-500 hover:from-gold-400 hover:to-gold-600 text-navy-950 text-xs font-bold shadow-lg transition"
            >
              <ExternalLink className="w-4 h-4" />
              Preview Live Website
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
        <div className="cms-card-interactive p-5 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-navy-800 to-brand-500" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">Total Pages</span>
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-navy-800 to-navy-900 text-white flex items-center justify-center shadow-sm">
              <FileText className="w-4 h-4" />
            </span>
          </div>
          <div className="font-display text-3xl font-extrabold text-navy-900 mt-3 tabular-nums">{totals.pages}</div>
          <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
            <Globe className="w-3 h-3 text-brand-500" /> 6 sections · full site tree
          </div>
        </div>

        <div className="cms-card-interactive p-5 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-400" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">Published Live</span>
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-sm">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="font-display text-3xl font-extrabold text-emerald-700 mt-3 tabular-nums">{totals.published}</div>
          <div className="text-xs text-slate-500 mt-1">
            {totals.pendingDraftEdits > 0
              ? `${totals.pendingDraftEdits} pending draft update(s)`
              : 'All live pages in sync'}
          </div>
        </div>

        <div className="cms-card-interactive p-5 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-gold-400 to-amber-500" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">Draft / Review</span>
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-400 to-amber-600 text-white flex items-center justify-center shadow-sm">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <div className="font-display text-3xl font-extrabold text-amber-600 mt-3 tabular-nums">
            {totals.drafts + totals.inReview}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {totals.drafts} draft · {totals.inReview} in review
          </div>
        </div>

        <div className="cms-card-interactive p-5 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 to-sky-500" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">Media & PDFs</span>
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-indigo-600 text-white flex items-center justify-center shadow-sm">
              <Images className="w-4 h-4" />
            </span>
          </div>
          <div className="font-display text-3xl font-extrabold text-navy-900 mt-3 tabular-nums">
            {totals.images + totals.documents}
          </div>
          <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
            <span>{totals.images} images</span>
            <span>·</span>
            <span className="inline-flex items-center gap-0.5">
              <FileDown className="w-3 h-3 text-rose-500" /> {totals.documents} PDFs
            </span>
            <span>· {formatBytes(totals.storageBytes)}</span>
          </div>
        </div>
      </div>

      {/* Exact 3-Section Website Content Hierarchy */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-navy-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-brand-600" />
            Website Content Sections
          </h2>
          <span className="text-xs font-medium text-slate-500 inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-gold-500" /> Select any sub-page to open its dedicated CMS editor
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {WEBSITE_TREE.map((section) => {
            const meta = SECTION_META[section.slug];
            return (
              <div key={section.slug} className="cms-card-interactive overflow-hidden flex flex-col">
                <div className={`h-1.5 bg-gradient-to-r ${meta.bar}`} />
                <div className={`p-5 border-b border-slate-100 flex items-start gap-3.5 ${meta.headerBg}`}>
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${meta.iconBox}`}>
                    {meta.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-[15px] font-bold text-navy-900">{section.label}</h3>
                      <span className={`text-[10.5px] font-bold border px-2 py-0.5 rounded-full ${meta.pill}`}>
                        {section.pages.length} pages
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 leading-snug">{section.description}</p>
                  </div>
                </div>

                <div className="divide-y divide-slate-100/90 flex-1 bg-white">
                  {section.pages.map((p) => {
                    const dbPage = pageMap.get(`${section.slug}/${p.slug}`);
                    return (
                      <Link
                        key={p.slug}
                        to={`/content/${section.slug}/${p.slug}`}
                        className={`flex items-center justify-between gap-3 px-5 py-3 transition group ${meta.hoverRow}`}
                      >
                        <div className="min-w-0 flex items-center gap-2.5">
                          <span className="text-[11px] font-bold text-slate-400 w-4 shrink-0">{p.code}.</span>
                          <span className="text-[13px] font-medium text-slate-800 group-hover:text-navy-900 group-hover:font-semibold truncate transition">
                            {p.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0">
                          {dbPage && (
                            <span
                              className={`w-2 h-2 rounded-full ring-4 ${
                                dbPage.status === 'published'
                                  ? 'bg-emerald-500 ring-emerald-100'
                                  : dbPage.status === 'review'
                                    ? 'bg-sky-500 ring-sky-100'
                                    : 'bg-amber-500 ring-amber-100'
                              }`}
                              title={dbPage.status}
                            />
                          )}
                          <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-brand-600 group-hover:translate-x-0.5 transition-all" />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Split: Recently Updated Pages + Audit Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-5">
        <div className="cms-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-50/80 to-white">
            <h3 className="font-display text-sm font-bold text-navy-900">Recently Updated Pages</h3>
            <Link to="/seo" className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1.5 hover:underline">
              <Search className="w-3.5 h-3.5" /> SEO Overview
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50/70 text-[10.5px] uppercase tracking-[0.07em] text-slate-500 border-b border-slate-200/80">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold">Page</th>
                  <th className="px-4 py-3 text-left font-semibold">Section</th>
                  <th className="px-4 py-3 text-left font-semibold">Status</th>
                  <th className="px-6 py-3 text-right font-semibold">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data?.recentPages || []).map((p) => {
                  const secStyle = SECTION_META[p.sectionSlug];
                  return (
                    <tr key={`${p.sectionSlug}/${p.pageSlug}`} className="hover:bg-slate-50/80 transition">
                      <td className="px-6 py-3.5">
                        <Link
                          to={`/content/${p.sectionSlug}/${p.pageSlug}`}
                          className="font-semibold text-slate-900 hover:text-brand-600 transition"
                        >
                          {p.pageLabel}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`text-[10.5px] font-semibold border px-2 py-0.5 rounded-full ${secStyle?.pill || 'bg-slate-100 text-slate-700'}`}>
                          {p.sectionLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={p.status} hasDraft={p.hasDraft} />
                      </td>
                      <td className="px-6 py-3.5 text-right text-xs text-slate-500 tabular-nums">
                        {formatDateTime(p.updatedAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="cms-card flex flex-col overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-50/80 to-white">
            <h3 className="font-display text-sm font-bold text-navy-900 flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
                <Activity className="w-3.5 h-3.5" />
              </span>
              Recent CMS Activity
            </h3>
            <span className="text-xs font-medium text-slate-500 flex items-center gap-1.5 bg-white border border-slate-200 px-2.5 py-1 rounded-full">
              <Users className="w-3 h-3 text-indigo-500" /> {totals.users} users
            </span>
          </div>
          <div className="divide-y divide-slate-100 flex-1">
            {(data?.recentActivity || []).slice(0, 6).map((log, i) => {
              const dotColors = ['bg-emerald-500', 'bg-brand-500', 'bg-gold-500', 'bg-indigo-500', 'bg-sky-500', 'bg-teal-500'];
              return (
                <div key={log.id} className="px-6 py-3.5 flex items-start gap-3 hover:bg-slate-50/60 transition">
                  <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${dotColors[i % dotColors.length]}`} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-slate-700 leading-snug">
                      <span className="font-bold text-navy-900">{log.user_name}</span>{' '}
                      <span className="text-slate-500">{log.action.toLowerCase()}</span>{' '}
                      <span className="font-semibold text-brand-700">{log.target_label}</span>
                    </div>
                    {log.details && <div className="text-[11px] text-slate-500 truncate mt-0.5">{log.details}</div>}
                  </div>
                  <span className="text-[10px] font-medium text-slate-400 shrink-0 whitespace-nowrap mt-0.5 tabular-nums">
                    {formatDateTime(log.created_at)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
