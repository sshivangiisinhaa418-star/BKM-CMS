import React, { useEffect, useState } from 'react';
import { History, RotateCcw, X, Clock, User } from 'lucide-react';
import { api } from '../lib/api';
import { formatDateTime, type PageRevision } from '../types/cms';
import { useToast } from './Toast';

interface RevisionHistoryModalProps {
  open: boolean;
  section: string;
  slug: string;
  pageLabel: string;
  onClose: () => void;
  onRestored: (page: any) => void;
}

export function RevisionHistoryModal({
  open,
  section,
  slug,
  pageLabel,
  onClose,
  onRestored,
}: RevisionHistoryModalProps) {
  const { notify } = useToast();
  const [revisions, setRevisions] = useState<PageRevision[]>([]);
  const [loading, setLoading] = useState(false);
  const [restoringId, setRestoringId] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    api
      .getRevisions(section, slug)
      .then((res) => setRevisions(res.revisions))
      .catch((err) => notify(err.message || 'Failed to load history', 'error'))
      .finally(() => setLoading(false));
  }, [open, section, slug]);

  if (!open) return null;

  const handleRestore = async (rev: PageRevision) => {
    if (!window.confirm(`Restore version v${rev.versionNumber} into your draft? Your live published page will remain intact until you click Publish.`)) {
      return;
    }
    setRestoringId(rev.id);
    try {
      const res = await api.restoreRevision(section, slug, rev.id);
      notify(`Restored v${rev.versionNumber} into draft!`, 'success');
      onRestored(res.page);
      onClose();
    } catch (err: any) {
      notify(err.message || 'Failed to restore revision', 'error');
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-[2px]" onClick={onClose}>
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-slate-200" onClick={(e) => e.stopPropagation()}>
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <History className="w-4 h-4 text-blue-600" />
              Revision History
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{pageLabel}</p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading ? (
            <div className="text-center py-12 text-xs text-slate-500">Loading version snapshots...</div>
          ) : revisions.length === 0 ? (
            <div className="text-center py-12 text-xs text-slate-500">No revisions recorded yet.</div>
          ) : (
            revisions.map((rev, idx) => (
              <div
                key={rev.id}
                className={`rounded-xl border p-4 space-y-2.5 transition ${
                  idx === 0 ? 'border-blue-200 bg-blue-50/40' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-navy-900 text-white text-[10px] font-bold">
                      v{rev.versionNumber}
                    </span>
                    <span className="text-xs font-semibold text-slate-800">{rev.action}</span>
                  </div>
                  {idx === 0 && (
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      Latest
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 leading-snug">{rev.summary}</p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <User className="w-3 h-3" /> {rev.authorName}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {formatDateTime(rev.createdAt)}
                  </span>
                </div>
                {idx > 0 && (
                  <button
                    type="button"
                    disabled={restoringId === rev.id}
                    onClick={() => handleRestore(rev)}
                    className="cms-btn-secondary w-full text-xs py-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {restoringId === rev.id ? 'Restoring...' : `Restore v${rev.versionNumber} to Draft`}
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
