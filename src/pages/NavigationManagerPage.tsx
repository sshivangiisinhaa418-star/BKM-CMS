import React, { useEffect, useState } from 'react';
import {
  Navigation,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Save,
  ExternalLink,
} from 'lucide-react';
import { api } from '../lib/api';
import type { NavigationItem } from '../types/cms';
import { useToast } from '../components/Toast';

export function NavigationManagerPage() {
  const { notify } = useToast();
  const [items, setItems] = useState<NavigationItem[]>([]);
  const [locationTab, setLocationTab] = useState<'header' | 'footer'>('header');
  const [loading, setLoading] = useState(true);
  const [newLabel, setNewLabel] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newParentId, setNewParentId] = useState<string>('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.listNavigation();
      setItems(res.items);
    } catch (err: any) {
      notify(err.message || 'Failed to load navigation', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const locItems = items.filter((i) => i.location === locationTab);
  const parents = locItems.filter((i) => !i.parentId).sort((a, b) => a.sortOrder - b.sortOrder);

  const getChildren = (parentId: number) =>
    locItems.filter((i) => i.parentId === parentId).sort((a, b) => a.sortOrder - b.sortOrder);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim() || !newUrl.trim()) return;
    try {
      await api.createNavigation({
        location: locationTab,
        parentId: newParentId ? Number(newParentId) : null,
        label: newLabel.trim(),
        url: newUrl.trim(),
        isVisible: true,
        openNewTab: false,
      });
      setNewLabel('');
      setNewUrl('');
      setNewParentId('');
      notify('Navigation link added', 'success');
      await load();
    } catch (err: any) {
      notify(err.message || 'Failed to add link', 'error');
    }
  };

  const handleToggleVisible = async (item: NavigationItem) => {
    await api.updateNavigation(item.id, { isVisible: !item.isVisible });
    notify(`"${item.label}" ${!item.isVisible ? 'shown' : 'hidden'} on website`, 'info');
    await load();
  };

  const handleUpdateInline = async (item: NavigationItem, patch: Partial<NavigationItem>) => {
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, ...patch } : i)));
  };

  const handleSaveInline = async (item: NavigationItem) => {
    await api.updateNavigation(item.id, {
      label: item.label,
      url: item.url,
      openNewTab: item.openNewTab,
      isVisible: item.isVisible,
    });
    notify(`Saved "${item.label}"`, 'success');
    await load();
  };

  const handleDelete = async (item: NavigationItem) => {
    if (!window.confirm(`Delete navigation link "${item.label}"?`)) return;
    await api.deleteNavigation(item.id);
    notify(`Deleted "${item.label}"`, 'success');
    await load();
  };

  const reorderSiblings = async (siblings: NavigationItem[], idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= siblings.length) return;
    const next = [...siblings];
    [next[idx], next[target]] = [next[target], next[idx]];
    await api.reorderNavigation(next.map((s, i) => ({ id: s.id, sortOrder: i + 1 })));
    await load();
  };

  return (
    <div className="p-5 lg:p-8 max-w-[1200px] mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
            <Navigation className="w-6 h-6 text-brand-600" />
            Navigation Manager
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Control header dropdowns and footer links synced directly to the live corporate website via <code>/api/public/navigation</code>.
          </p>
        </div>
        <a href="/api/public/navigation" target="_blank" rel="noreferrer" className="cms-btn-secondary text-xs">
          View Live Menu JSON <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Location Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        {(['header', 'footer'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setLocationTab(tab)}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition capitalize -mb-px ${
              locationTab === tab
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab} Navigation
          </button>
        ))}
      </div>

      {/* Add Link Form */}
      <form onSubmit={handleAdd} className="cms-card p-5">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600 mb-3">
          Add New {locationTab === 'header' ? 'Header' : 'Footer'} Link
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_200px_auto] gap-3 items-end">
          <div>
            <label className="cms-label">Link Label</label>
            <input type="text" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="e.g. Sustainability" className="cms-input text-xs" />
          </div>
          <div>
            <label className="cms-label">Destination URL</label>
            <input type="text" value={newUrl} onChange={(e) => setNewUrl(e.target.value)} placeholder="/who-we-are/about-us" className="cms-input font-mono text-xs" />
          </div>
          <div>
            <label className="cms-label">Parent Group (Optional)</label>
            <select value={newParentId} onChange={(e) => setNewParentId(e.target.value)} className="cms-input text-xs">
              <option value="">Top-Level Item</option>
              {parents.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="cms-btn-accent text-xs py-2">
            <Plus className="w-3.5 h-3.5" /> Add Link
          </button>
        </div>
      </form>

      {/* Menu Tree */}
      {loading ? (
        <div className="text-sm text-slate-500">Loading navigation menu...</div>
      ) : (
        <div className="space-y-4">
          {parents.map((parent, pIdx) => {
            const children = getChildren(parent.id);
            return (
              <div key={parent.id} className="cms-card overflow-hidden">
                <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => reorderSiblings(parents, pIdx, -1)} disabled={pIdx === 0} className="p-1 rounded hover:bg-slate-200 disabled:opacity-30">
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => reorderSiblings(parents, pIdx, 1)} disabled={pIdx === parents.length - 1} className="p-1 rounded hover:bg-slate-200 disabled:opacity-30">
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={parent.label}
                    onChange={(e) => handleUpdateInline(parent, { label: e.target.value })}
                    className="cms-input text-sm font-semibold py-1.5 max-w-[220px]"
                  />
                  <input
                    type="text"
                    value={parent.url}
                    onChange={(e) => handleUpdateInline(parent, { url: e.target.value })}
                    className="cms-input font-mono text-xs py-1.5 flex-1 min-w-[200px]"
                  />
                  <div className="flex items-center gap-1.5 ml-auto">
                    <label className="inline-flex items-center gap-1 text-[11px] text-slate-600 cursor-pointer px-1.5" title="Open link in new browser tab">
                      <input
                        type="checkbox"
                        checked={Boolean(parent.openNewTab)}
                        onChange={(e) => handleUpdateInline(parent, { openNewTab: e.target.checked })}
                        className="rounded border-slate-300 text-blue-600"
                      />
                      New tab
                    </label>
                    <button type="button" onClick={() => handleToggleVisible(parent)} className="cms-btn-secondary text-xs py-1.5 px-2.5" title="Toggle Visibility">
                      {parent.isVisible ? <Eye className="w-3.5 h-3.5 text-emerald-600" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
                    </button>
                    <button type="button" onClick={() => handleSaveInline(parent)} className="cms-btn-primary text-xs py-1.5 px-2.5">
                      <Save className="w-3.5 h-3.5" /> Save
                    </button>
                    <button type="button" onClick={() => handleDelete(parent)} className="cms-btn-danger text-xs py-1.5 px-2">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {children.length > 0 && (
                  <div className="divide-y divide-slate-100 pl-8 pr-4 py-1 bg-white">
                    {children.map((child, cIdx) => (
                      <div key={child.id} className="py-2.5 flex flex-wrap items-center gap-2.5">
                        <div className="flex items-center gap-0.5">
                          <button type="button" onClick={() => reorderSiblings(children, cIdx, -1)} disabled={cIdx === 0} className="p-1 rounded hover:bg-slate-100 disabled:opacity-30">
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button type="button" onClick={() => reorderSiblings(children, cIdx, 1)} disabled={cIdx === children.length - 1} className="p-1 rounded hover:bg-slate-100 disabled:opacity-30">
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={child.label}
                          onChange={(e) => handleUpdateInline(child, { label: e.target.value })}
                          className="cms-input text-xs font-medium py-1.5 max-w-[230px]"
                        />
                        <input
                          type="text"
                          value={child.url}
                          onChange={(e) => handleUpdateInline(child, { url: e.target.value })}
                          className="cms-input font-mono text-xs py-1.5 flex-1 min-w-[200px]"
                        />
                        <label className="inline-flex items-center gap-1 text-[11px] text-slate-600 cursor-pointer" title="Open link in new browser tab">
                          <input
                            type="checkbox"
                            checked={Boolean(child.openNewTab)}
                            onChange={(e) => handleUpdateInline(child, { openNewTab: e.target.checked })}
                            className="rounded border-slate-300 text-blue-600"
                          />
                          New tab
                        </label>
                        <button type="button" onClick={() => handleToggleVisible(child)} className="p-1.5 rounded hover:bg-slate-100">
                          {child.isVisible ? <Eye className="w-3.5 h-3.5 text-emerald-600" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
                        </button>
                        <button type="button" onClick={() => handleSaveInline(child)} className="cms-btn-secondary text-xs py-1 px-2.5">
                          Save
                        </button>
                        <button type="button" onClick={() => handleDelete(child)} className="p-1.5 rounded text-red-600 hover:bg-red-50">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
