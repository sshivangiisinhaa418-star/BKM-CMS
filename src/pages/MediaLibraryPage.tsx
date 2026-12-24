import React, { useEffect, useRef, useState } from 'react';
import {
  Upload,
  Search,
  FolderPlus,
  Folder,
  FolderOpen,
  Copy,
  Trash2,
  RefreshCw,
  FileText,
  Image as ImageIcon,
  Check,
  X,
  ExternalLink,
  AlertCircle,
  Plus,
} from 'lucide-react';
import { api } from '../lib/api';
import type { MediaFolder, MediaItem } from '../types/cms';
import { formatBytes, formatDateTime } from '../types/cms';
import { useToast } from '../components/Toast';

export function MediaLibraryPage() {
  const { notify } = useToast();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [folders, setFolders] = useState<MediaFolder[]>([]);
  const [activeFolder, setActiveFolder] = useState<string>('all');
  const [mediaType, setMediaType] = useState<'all' | 'image' | 'document'>('image');
  const [unusedOnly, setUnusedOnly] = useState(false);
  const [missingAltOnly, setMissingAltOnly] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [editName, setEditName] = useState('');
  const [editAlt, setEditAlt] = useState('');
  const [editFolder, setEditFolder] = useState<string>('');
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const uploadInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [fRes, mRes] = await Promise.all([
        api.listFolders(),
        api.listMedia({
          type: mediaType === 'all' ? undefined : mediaType,
          folderId: activeFolder,
          search,
          unusedOnly,
        }),
      ]);
      setFolders(fRes.folders);
      setItems(mRes.items);
      if (selected) {
        const refreshed = mRes.items.find((i) => i.id === selected.id);
        if (refreshed) {
          setSelected(refreshed);
        }
      }
    } catch (err: any) {
      notify(err.message || 'Failed to load media library', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeFolder, mediaType, unusedOnly, search]);

  useEffect(() => {
    if (selected) {
      setEditName(selected.displayName);
      setEditAlt(selected.altText);
      setEditFolder(selected.folderId ? String(selected.folderId) : '');
    }
  }, [selected?.id]);

  const uploadFiles = async (files: File[]) => {
    if (files.length === 0) return;
    setUploading(true);
    try {
      const folderId = activeFolder !== 'all' && activeFolder !== 'unfiled' ? Number(activeFolder) : null;
      let lastItem: MediaItem | null = null;
      for (const file of files) {
        const res = await api.uploadMedia(file, { folderId });
        lastItem = res.item;
      }
      notify(`Uploaded ${files.length} file(s)`, 'success');
      if (lastItem) setSelected(lastItem);
      await loadData();
    } catch (err: any) {
      notify(err.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    await uploadFiles(files);
    e.target.value = '';
  };

  const handleDeleteFolder = async (folder: MediaFolder) => {
    if (!window.confirm(`Delete folder "${folder.name}"? Files inside will remain safe under Unfiled.`)) return;
    try {
      await api.deleteFolder(folder.id);
      if (activeFolder === String(folder.id)) setActiveFolder('all');
      notify(`Deleted folder "${folder.name}"`, 'success');
      await loadData();
    } catch (err: any) {
      notify(err.message || 'Could not delete folder', 'error');
    }
  };

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    try {
      await api.createFolder(newFolderName.trim());
      setNewFolderName('');
      notify('Folder created', 'success');
      await loadData();
    } catch (err: any) {
      notify(err.message || 'Could not create folder', 'error');
    }
  };

  const handleSaveMeta = async () => {
    if (!selected) return;
    try {
      const res = await api.updateMedia(selected.id, {
        displayName: editName,
        altText: editAlt,
        folderId: editFolder ? Number(editFolder) : null,
      });
      setSelected(res.item);
      notify('Updated media name, alt text & folder', 'success');
      await loadData();
    } catch (err: any) {
      notify(err.message || 'Failed to update item', 'error');
    }
  };

  const handleReplaceFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selected) return;
    try {
      const res = await api.replaceMedia(selected.id, file);
      setSelected(res.item);
      notify('File replaced in-place — all linked page URLs preserved!', 'success');
      await loadData();
    } catch (err: any) {
      notify(err.message || 'Failed to replace file', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleDelete = async (item: MediaItem) => {
    const hasUsage = item.usedIn.length > 0;
    const msg = hasUsage
      ? `"${item.displayName}" is currently used in ${item.usedIn.map((u) => u.pageLabel).join(', ')}. Delete anyway?`
      : `Permanently delete unused file "${item.displayName}"?`;
    if (!window.confirm(msg)) return;
    try {
      await api.deleteMedia(item.id, hasUsage);
      notify('File deleted from library', 'success');
      if (selected?.id === item.id) setSelected(null);
      await loadData();
    } catch (err: any) {
      notify(err.message || 'Failed to delete file', 'error');
    }
  };

  const copyUrl = (item: MediaItem) => {
    const fullUrl = `${window.location.origin}${item.url}`;
    navigator.clipboard.writeText(fullUrl).catch(() => {});
    setCopiedId(item.id);
    notify('Copied URL to clipboard', 'info');
    setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Top Bar */}
      <div className="bg-white border-b border-slate-200 px-5 lg:px-7 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Image & Document Library</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Upload, organize into folders, edit alt text, copy URLs, replace files in-place, and manage unused assets.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            ref={uploadInputRef}
            type="file"
            multiple
            accept="image/*,.pdf,.doc,.docx"
            className="hidden"
            onChange={handleUpload}
          />
          <button
            type="button"
            onClick={() => uploadInputRef.current?.click()}
            disabled={uploading}
            className="cms-btn-accent text-xs"
          >
            <Upload className="w-4 h-4" />
            {uploading ? 'Uploading...' : 'Upload Images / PDFs'}
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Folders Column */}
        <aside className="w-60 shrink-0 border-r border-slate-200 bg-white p-4 flex flex-col overflow-y-auto hidden md:flex">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">Asset Type</div>
          <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-lg mb-4 text-xs font-medium">
            {(['image', 'document', 'all'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setMediaType(t)}
                className={`py-1 rounded-md capitalize transition ${
                  mediaType === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t === 'document' ? 'PDFs' : t === 'image' ? 'Images' : 'All'}
              </button>
            ))}
          </div>

          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">Folders</div>
          <button
            type="button"
            onClick={() => setActiveFolder('all')}
            className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium mb-1 ${
              activeFolder === 'all' ? 'bg-navy-900 text-white' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span className="flex items-center gap-2"><FolderOpen className="w-3.5 h-3.5" /> All Assets</span>
          </button>
          <div className="space-y-0.5 flex-1">
            {folders.map((f) => (
              <div key={f.id} className="group flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setActiveFolder(String(f.id))}
                  className={`flex-1 flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium min-w-0 ${
                    activeFolder === String(f.id) ? 'bg-navy-900 text-white' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Folder className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{f.name}</span>
                  </span>
                  <span className="text-[10px] opacity-70">{f.count}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteFolder(f)}
                  title={`Delete folder "${f.name}"`}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleCreateFolder} className="mt-4 pt-4 border-t border-slate-100 space-y-2">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
              <FolderPlus className="w-3.5 h-3.5" /> New Folder
            </label>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Folder name"
                className="cms-input text-xs py-1.5"
              />
              <button type="submit" className="cms-btn-secondary text-xs py-1.5 px-2.5 shrink-0">
                Add
              </button>
            </div>
          </form>
        </aside>

        {/* Center Grid */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#F4F6F9]">
          <div className="px-5 py-3 bg-white border-b border-slate-200 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by file name or alt text..."
                className="cms-input pl-9 py-1.5 text-xs"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={unusedOnly}
                onChange={(e) => setUnusedOnly(e.target.checked)}
                className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              Unused only
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={missingAltOnly}
                onChange={(e) => setMissingAltOnly(e.target.checked)}
                className="rounded border-slate-300 text-amber-600 focus:ring-amber-500"
              />
              Missing alt text
            </label>
            <span className="text-xs text-slate-500 ml-auto">
              {(missingAltOnly ? items.filter((i) => !i.altText || !i.altText.trim()) : items).length} assets
            </span>
          </div>

          <div
            className={`flex-1 overflow-y-auto p-5 transition ${dragging ? 'bg-blue-50/70 ring-2 ring-inset ring-blue-400 ring-dashed' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={async (e) => {
              e.preventDefault();
              setDragging(false);
              const dropped = Array.from(e.dataTransfer.files || []);
              if (dropped.length > 0) await uploadFiles(dropped);
            }}
          >
            {dragging && (
              <div className="mb-4 rounded-xl border-2 border-dashed border-blue-400 bg-white/90 py-6 text-center text-sm font-semibold text-blue-700">
                Drop images or PDFs here to upload directly
              </div>
            )}
            {loading ? (
              <div className="text-center py-20 text-sm text-slate-500">Loading assets...</div>
            ) : (missingAltOnly ? items.filter((i) => !i.altText || !i.altText.trim()) : items).length === 0 ? (
              <div className="text-center py-20 text-sm text-slate-500">No matching files found. Drag & drop files here to upload.</div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {(missingAltOnly ? items.filter((i) => !i.altText || !i.altText.trim()) : items).map((item) => {
                  const isSel = selected?.id === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelected(item)}
                      className={`group cursor-pointer rounded-xl border bg-white overflow-hidden transition shadow-card hover:shadow-panel ${
                        isSel ? 'border-brand-600 ring-2 ring-brand-500/20' : 'border-slate-200'
                      }`}
                    >
                      <div className="aspect-[16/10] bg-slate-100 relative overflow-hidden flex items-center justify-center">
                        {item.mediaType === 'image' ? (
                          <img src={`${item.url}?v=${encodeURIComponent(item.updatedAt)}`} alt={item.altText} className="w-full h-full object-cover" />
                        ) : (
                          <div className="flex flex-col items-center gap-1 text-red-600">
                            <FileText className="w-8 h-8" />
                            <span className="text-[10px] font-bold uppercase">PDF Document</span>
                          </div>
                        )}
                        <span
                          className={`absolute top-2 left-2 px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                            item.usedIn.length > 0 ? 'bg-emerald-600 text-white' : 'bg-slate-800/75 text-white'
                          }`}
                        >
                          {item.usedIn.length > 0 ? `${item.usedIn.length} in use` : 'Unused'}
                        </span>
                      </div>
                      <div className="p-2.5">
                        <div className="text-xs font-semibold text-slate-900 truncate">{item.displayName}</div>
                        <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                          <span className="truncate">{item.folderName}</span>
                          <span>{formatBytes(item.sizeBytes)}</span>
                        </div>
                        <div className="flex items-center gap-1 mt-2 pt-2 border-t border-slate-100">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              copyUrl(item);
                            }}
                            className="flex-1 text-[11px] font-medium py-1 rounded hover:bg-slate-100 text-slate-600 flex items-center justify-center gap-1"
                          >
                            {copiedId === item.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                            {copiedId === item.id ? 'Copied' : 'Copy URL'}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              uploadInputRef.current?.click();
                            }}
                            title="Upload new image / PDF"
                            aria-label="Upload new file"
                            className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-blue-50 text-blue-700 border border-blue-200/80 hover:bg-blue-600 hover:text-white transition"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(item);
                            }}
                            className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-rose-50 text-rose-600 border border-rose-200/80 hover:bg-rose-600 hover:text-white transition"
                            title="Delete"
                            aria-label="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Details Inspector */}
        {selected && (
          <aside className="w-80 shrink-0 border-l border-slate-200 bg-white overflow-y-auto flex flex-col">
            <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Asset Details</h3>
              <button onClick={() => setSelected(null)} className="p-1 rounded hover:bg-slate-100 text-slate-500">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              <div className="aspect-[16/10] rounded-lg border border-slate-200 bg-slate-100 overflow-hidden flex items-center justify-center">
                {selected.mediaType === 'image' ? (
                  <img
                    src={`${selected.url}?v=${encodeURIComponent(selected.updatedAt)}`}
                    alt={selected.altText}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center p-4">
                    <FileText className="w-10 h-10 text-red-600 mx-auto mb-2" />
                    <a
                      href={selected.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-medium text-brand-600 hover:underline inline-flex items-center gap-1"
                    >
                      Open PDF Preview <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <input ref={replaceInputRef} type="file" accept={selected.mediaType === 'document' ? '.pdf,.doc,.docx' : 'image/*'} className="hidden" onChange={handleReplaceFile} />
                <button type="button" onClick={() => replaceInputRef.current?.click()} className="cms-btn-secondary text-xs py-1.5 flex-1">
                  <RefreshCw className="w-3.5 h-3.5" /> Replace File
                </button>
                <button type="button" onClick={() => copyUrl(selected)} className="cms-btn-secondary text-xs py-1.5 flex-1">
                  <Copy className="w-3.5 h-3.5" /> Copy URL
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="cms-label">Display Name</label>
                  <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="cms-input text-xs" />
                </div>
                <div>
                  <label className="cms-label">Image / File Alt Text</label>
                  <textarea rows={2} value={editAlt} onChange={(e) => setEditAlt(e.target.value)} className="cms-textarea text-xs" />
                </div>
                <div>
                  <label className="cms-label">Folder</label>
                  <select value={editFolder} onChange={(e) => setEditFolder(e.target.value)} className="cms-input text-xs">
                    <option value="">Unfiled</option>
                    {folders.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button type="button" onClick={handleSaveMeta} className="cms-btn-primary w-full text-xs">
                  Save Asset Details
                </button>
              </div>

              <div className="border-t border-slate-100 pt-3 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">URL</span>
                  <span className="font-mono text-[11px] text-slate-700 truncate max-w-[180px]" title={selected.url}>
                    {selected.url}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Size</span>
                  <span className="text-slate-800">{formatBytes(selected.sizeBytes)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Type</span>
                  <span className="text-slate-800">{selected.mimeType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Updated</span>
                  <span className="text-slate-800">{formatDateTime(selected.updatedAt)}</span>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <div className="text-xs font-semibold text-slate-700 mb-1.5">Usage References</div>
                {selected.usedIn.length > 0 ? (
                  <ul className="space-y-1">
                    {selected.usedIn.map((u, idx) => (
                      <li key={idx} className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 rounded px-2 py-1">
                        {u.pageLabel}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-xs text-slate-500 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                    Not currently referenced by any page.
                  </div>
                )}
              </div>

              <button type="button" onClick={() => handleDelete(selected)} className="cms-btn-danger w-full text-xs">
                <Trash2 className="w-3.5 h-3.5" /> Delete Asset
              </button>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
