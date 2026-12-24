import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Save, CheckCircle2, AlertTriangle, ExternalLink } from 'lucide-react';
import { api } from '../lib/api';
import type { CmsPage } from '../types/cms';
import { useToast } from '../components/Toast';

export function SeoManagerPage() {
  const { notify } = useToast();
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [globalSeo, setGlobalSeo] = useState({
    defaultTitleSuffix: ' | BKM Industries Limited',
    defaultMetaDescription: '',
    defaultOgImage: '',
    robotsTxt: '',
    googleAnalyticsId: '',
  });
  const [filterSection, setFilterSection] = useState('all');
  const [search, setSearch] = useState('');
  const [savingId, setSavingId] = useState<number | null>(null);
  const [savingGlobal, setSavingGlobal] = useState(false);

  const load = async () => {
    const [pRes, sRes] = await Promise.all([api.listPages(), api.getSettings()]);
    setPages(pRes.pages);
    if (sRes.settings.seo) setGlobalSeo(sRes.settings.seo);
  };

  useEffect(() => {
    load();
  }, []);

  const updateRow = (id: number, patch: Partial<CmsPage>) => {
    setPages((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const saveRow = async (p: CmsPage) => {
    setSavingId(p.id);
    try {
      await api.savePage(p.sectionSlug, p.pageSlug, {
        mode: 'meta',
        seoTitle: p.seoTitle,
        seoDescription: p.seoDescription,
        urlSlug: p.urlSlug,
        status: p.status,
      });
      notify(`SEO metadata saved for "${p.pageLabel}"`, 'success');
    } catch (err: any) {
      notify(err.message || 'Failed to save SEO', 'error');
    } finally {
      setSavingId(null);
    }
  };

  const saveGlobal = async () => {
    setSavingGlobal(true);
    try {
      await api.saveSetting('seo', globalSeo);
      notify('Global SEO defaults saved', 'success');
    } catch (err: any) {
      notify(err.message || 'Failed to save global SEO', 'error');
    } finally {
      setSavingGlobal(false);
    }
  };

  const filtered = pages.filter((p) => {
    if (filterSection !== 'all' && p.sectionSlug !== filterSection) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        p.pageLabel.toLowerCase().includes(q) ||
        p.seoTitle.toLowerCase().includes(q) ||
        p.urlSlug.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const healthyCount = pages.filter(
    (p) => p.seoTitle.length >= 20 && p.seoDescription.length >= 50
  ).length;

  return (
    <div className="p-5 lg:p-8 max-w-[1440px] mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
            <Search className="w-6 h-6 text-brand-600" />
            SEO Manager
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Audit and update meta titles, descriptions, URL slugs, and global indexing settings across all {pages.length} website pages.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="cms-btn-secondary text-xs">
            sitemap.xml <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a href="/robots.txt" target="_blank" rel="noreferrer" className="cms-btn-secondary text-xs">
            robots.txt <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <div className="cms-card px-4 py-2.5 flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-emerald-700">
              <CheckCircle2 className="w-4 h-4" /> {healthyCount}/{pages.length} Optimized
            </span>
            <span className="text-slate-300">|</span>
            <span className="flex items-center gap-1.5 font-semibold text-amber-600">
              <AlertTriangle className="w-4 h-4" /> {pages.length - healthyCount} Needs Review
            </span>
          </div>
        </div>
      </div>

      {/* Global SEO Settings */}
      <section className="cms-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Global SEO Defaults</h2>
          <button type="button" onClick={saveGlobal} disabled={savingGlobal} className="cms-btn-primary text-xs py-1.5">
            <Save className="w-3.5 h-3.5" /> {savingGlobal ? 'Saving...' : 'Save Global Settings'}
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="cms-label">Default Title Suffix</label>
            <input
              type="text"
              value={globalSeo.defaultTitleSuffix}
              onChange={(e) => setGlobalSeo({ ...globalSeo, defaultTitleSuffix: e.target.value })}
              className="cms-input text-xs"
            />
          </div>
          <div>
            <label className="cms-label">Google Analytics / Measurement ID</label>
            <input
              type="text"
              value={globalSeo.googleAnalyticsId}
              onChange={(e) => setGlobalSeo({ ...globalSeo, googleAnalyticsId: e.target.value })}
              placeholder="G-XXXXXXXXXX"
              className="cms-input text-xs font-mono"
            />
          </div>
          <div>
            <label className="cms-label">Default Meta Description</label>
            <textarea
              rows={3}
              value={globalSeo.defaultMetaDescription}
              onChange={(e) => setGlobalSeo({ ...globalSeo, defaultMetaDescription: e.target.value })}
              className="cms-textarea text-xs"
            />
          </div>
          <div>
            <label className="cms-label">robots.txt Rules</label>
            <textarea
              rows={3}
              value={globalSeo.robotsTxt}
              onChange={(e) => setGlobalSeo({ ...globalSeo, robotsTxt: e.target.value })}
              className="cms-textarea text-xs font-mono"
            />
          </div>
        </div>
      </section>

      {/* Per-page SEO table */}
      <section className="cms-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center gap-3 bg-slate-50/70">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter pages..."
              className="cms-input pl-9 py-1.5 text-xs"
            />
          </div>
          <select
            value={filterSection}
            onChange={(e) => setFilterSection(e.target.value)}
            className="cms-input text-xs py-1.5 w-auto"
          >
            <option value="all">All Sections ({pages.length})</option>
            <option value="who-we-are">Who We Are (4)</option>
            <option value="our-businesses">Our Businesses (6)</option>
            <option value="esg-sustainability">ESG & Sustainability (4)</option>
            <option value="investors">Investors (8)</option>
            <option value="careers">Careers (2)</option>
            <option value="media">Media (2)</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-4 py-3 text-left font-semibold min-w-[180px]">Page & Section</th>
                <th className="px-3 py-3 text-left font-semibold min-w-[240px]">SEO Title</th>
                <th className="px-3 py-3 text-left font-semibold min-w-[300px]">SEO Description</th>
                <th className="px-3 py-3 text-left font-semibold min-w-[190px]">URL Slug</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id} className="align-top hover:bg-slate-50/40">
                  <td className="px-4 py-3">
                    <Link
                      to={`/content/${p.sectionSlug}/${p.pageSlug}`}
                      className="font-semibold text-slate-900 hover:text-brand-700 inline-flex items-center gap-1"
                    >
                      {p.pageLabel} <ExternalLink className="w-3 h-3 opacity-50" />
                    </Link>
                    <div className="text-[11px] text-slate-500 mt-0.5">{p.sectionLabel}</div>
                  </td>
                  <td className="px-3 py-3">
                    <input
                      type="text"
                      value={p.seoTitle}
                      onChange={(e) => updateRow(p.id, { seoTitle: e.target.value })}
                      className="cms-input text-xs py-1.5"
                    />
                    <div className={`text-[10px] mt-1 ${p.seoTitle.length > 65 ? 'text-amber-600' : 'text-slate-400'}`}>
                      {p.seoTitle.length} chars (ideal 40–65)
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <textarea
                      rows={2}
                      value={p.seoDescription}
                      onChange={(e) => updateRow(p.id, { seoDescription: e.target.value })}
                      className="cms-textarea text-xs py-1.5"
                    />
                    <div className={`text-[10px] mt-1 ${p.seoDescription.length > 160 ? 'text-amber-600' : 'text-slate-400'}`}>
                      {p.seoDescription.length} chars (ideal 110–160)
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <input
                      type="text"
                      value={p.urlSlug}
                      onChange={(e) => updateRow(p.id, { urlSlug: e.target.value })}
                      className="cms-input text-[11px] font-mono py-1.5"
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => saveRow(p)}
                      disabled={savingId === p.id}
                      className="cms-btn-secondary text-xs py-1.5 px-3"
                    >
                      <Save className="w-3 h-3" /> {savingId === p.id ? '...' : 'Save'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
