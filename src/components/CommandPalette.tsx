import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, FileText, Image as ImageIcon, Users, ArrowRight, X, Settings, Download, Sparkles } from 'lucide-react';
import { api } from '../lib/api';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{
    pages: Array<{ sectionSlug: string; sectionLabel: string; pageSlug: string; pageLabel: string; status: string; route: string }>;
    media: Array<{ id: number; displayName: string; url: string; mediaType: string }>;
    users: Array<{ id: number; name: string; email: string; role: string }>;
  }>({ pages: [], media: [], users: [] });

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      api.quickSearch(query).then(setResults).catch(() => {});
    }, 100);
    return () => clearTimeout(t);
  }, [open, query]);

  if (!open) return null;

  const go = (route: string) => {
    navigate(route);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center pt-[10vh] bg-slate-950/60 backdrop-blur-[3px] p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200">
          <Search className="w-4 h-4 text-blue-600 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search all 18 pages, images, PDFs, or team members..."
            className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 text-slate-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2.5 space-y-3">
          {results.pages.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Website Pages</div>
              <div className="space-y-0.5">
                {results.pages.map((p) => (
                  <button
                    key={p.route}
                    type="button"
                    onClick={() => go(p.route)}
                    className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-blue-50 text-left transition group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 truncate">{p.pageLabel}</div>
                        <div className="text-[11px] text-slate-500">{p.sectionLabel}</div>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-600" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.media.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Images & PDFs</div>
              <div className="space-y-0.5">
                {results.media.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => go('/media')}
                    className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-slate-100 text-left transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ImageIcon className="w-4 h-4 text-amber-600 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-slate-900 truncate">{m.displayName}</div>
                        <div className="text-[11px] font-mono text-slate-400 truncate">{m.url}</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold uppercase text-slate-500">{m.mediaType}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.users.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">CMS Team</div>
              <div className="space-y-0.5">
                {results.users.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => go('/users')}
                    className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-slate-100 text-left transition"
                  >
                    <div className="flex items-center gap-2.5">
                      <Users className="w-4 h-4 text-indigo-600" />
                      <div>
                        <div className="text-xs font-medium text-slate-900">{u.name}</div>
                        <div className="text-[11px] text-slate-500">{u.email}</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold capitalize text-slate-500">{u.role}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {!query && (
            <div className="border-t border-slate-100 pt-2">
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Quick Actions</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5">
                <button type="button" onClick={() => go('/media')} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 hover:bg-blue-50 text-xs font-semibold text-slate-700 border border-slate-200/80">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Media Library
                </button>
                <button type="button" onClick={() => go('/settings')} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 hover:bg-blue-50 text-xs font-semibold text-slate-700 border border-slate-200/80">
                  <Settings className="w-3.5 h-3.5 text-slate-600" /> Live API Settings
                </button>
                <a href="/api/backup/export" download onClick={onClose} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 hover:bg-emerald-50 text-xs font-semibold text-slate-700 border border-slate-200/80">
                  <Download className="w-3.5 h-3.5 text-emerald-600" /> Export Backup
                </a>
              </div>
            </div>
          )}
        </div>

        <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <span>Navigate with click · Press <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-300 text-[10px] font-mono">Esc</kbd> to close</span>
          <span className="font-semibold text-slate-600">BKM CMS Quick Jump</span>
        </div>
      </div>
    </div>
  );
}
