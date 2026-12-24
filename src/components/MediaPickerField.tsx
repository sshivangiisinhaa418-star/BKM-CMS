import React, { useEffect, useRef, useState } from 'react';
import {
  Image as ImageIcon,
  Upload,
  FolderOpen,
  RefreshCw,
  Trash2,
  Check,
  Search,
  X,
  Folder,
  Plus,
} from 'lucide-react';
import { api } from '../lib/api';
import type { MediaFolder, MediaItem } from '../types/cms';
import { formatBytes } from '../types/cms';
import { useToast } from './Toast';

interface MediaLibraryModalProps {
  open: boolean;
  mediaType?: 'image' | 'document';
  onClose: () => void;
  onSelect: (item: MediaItem) => void;
  title?: string;
}

export function MediaLibraryModal({
  open,
  mediaType = 'image',
  onClose,
  onSelect,
  title,
}: MediaLibraryModalProps) {
  const { notify } = useToast();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [folders, setFolders] = useState<MediaFolder[]>([]);
  const [activeFolder, setActiveFolder] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [uploading, setUploading] = useState(false);
  const uploadRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [mRes, fRes] = await Promise.all([
        api.listMedia({ type: mediaType, folderId: activeFolder, search }),
        api.listFolders(),
      ]);
      setItems(mRes.items);
      setFolders(fRes.folders);
    } catch (err: any) {
      notify(err.message || 'Failed to load library', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      setSelected(null);
      load();
    }
  }, [open, activeFolder, search, mediaType]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const folderId = activeFolder !== 'all' && activeFolder !== 'unfiled' ? Number(activeFolder) : null;
      const res = await api.uploadMedia(file, { folderId });
      notify(`Uploaded "${res.item.displayName}"`, 'success');
      setSelected(res.item);
      await load();
    } catch (err: any) {
      notify(err.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-[2px] p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-5xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              {title || (mediaType === 'document' ? 'Document / PDF Library' : 'Choose from Image Library')}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Select an existing asset or upload a new {mediaType === 'document' ? 'PDF document' : 'image'}.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              ref={uploadRef}
              type="file"
              accept={mediaType === 'document' ? '.pdf,.doc,.docx' : 'image/*'}
              className="hidden"
              onChange={handleUpload}
            />
            <button
              type="button"
              onClick={() => uploadRef.current?.click()}
              disabled={uploading}
              className="cms-btn-accent text-xs py-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
              {uploading ? 'Uploading...' : mediaType === 'document' ? 'Upload PDF' : 'Upload New Image'}
            </button>
            <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 min-h-0">
          {/* Folder rail */}
          <div className="w-52 shrink-0 border-r border-slate-200 bg-slate-50/70 p-3 overflow-y-auto hidden sm:block">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 px-2 mb-2">Folders</div>
            <button
              type="button"
              onClick={() => setActiveFolder('all')}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium mb-1 transition ${
                activeFolder === 'all' ? 'bg-navy-900 text-white' : 'text-slate-700 hover:bg-slate-200/60'
              }`}
            >
              <span className="flex items-center gap-2">
                <FolderOpen className="w-3.5 h-3.5" /> All {mediaType === 'document' ? 'Documents' : 'Images'}
              </span>
            </button>
            {folders.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveFolder(String(f.id))}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium mb-0.5 transition ${
                  activeFolder === String(f.id) ? 'bg-navy-900 text-white' : 'text-slate-700 hover:bg-slate-200/60'
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <Folder className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{f.name}</span>
                </span>
                <span className="text-[10px] opacity-70">{f.count}</span>
              </button>
            ))}
          </div>

          {/* Main grid */}
          <div className="flex-1 flex flex-col min-w-0">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center gap-2">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Search ${mediaType === 'document' ? 'documents' : 'images'} by name or alt text...`}
                  className="cms-input pl-9 py-1.5 text-xs"
                />
              </div>
              <span className="text-xs text-slate-500 ml-auto">{items.length} items</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {loading ? (
                <div className="text-center py-12 text-sm text-slate-500">Loading library...</div>
              ) : items.length === 0 ? (
                <div className="text-center py-12 text-sm text-slate-500">
                  No {mediaType === 'document' ? 'documents' : 'images'} found. Upload one above.
                </div>
              ) : mediaType === 'document' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {items.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => setSelected(item)}
                      className={`text-left p-3 rounded-xl border transition flex items-start gap-3 ${
                        selected?.id === item.id
                          ? 'border-brand-600 bg-brand-50/50 ring-2 ring-brand-500/20'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="w-10 h-12 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center shrink-0 text-[10px] font-bold text-red-700">
                        PDF
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-slate-900 truncate">{item.displayName}</div>
                        <div className="text-xs text-slate-500 truncate mt-0.5">{item.filename}</div>
                        <div className="text-[11px] text-slate-400 mt-1">{formatBytes(item.sizeBytes)} · {item.folderName}</div>
                      </div>
                      {selected?.id === item.id && <Check className="w-4 h-4 text-brand-600 shrink-0" />}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {items.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => setSelected(item)}
                      className={`group relative rounded-xl border overflow-hidden text-left transition bg-white ${
                        selected?.id === item.id
                          ? 'border-brand-600 ring-2 ring-brand-500/25'
                          : 'border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <div className="aspect-[16/10] bg-slate-100 overflow-hidden relative">
                        <img src={item.url} alt={item.altText} className="w-full h-full object-cover" />
                        {selected?.id === item.id && (
                          <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-brand-600 text-white flex items-center justify-center shadow">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                      <div className="p-2.5">
                        <div className="text-xs font-medium text-slate-900 truncate">{item.displayName}</div>
                        <div className="text-[11px] text-slate-500 truncate mt-0.5">{formatBytes(item.sizeBytes)} · {item.folderName}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-6 py-3.5 border-t border-slate-200 bg-slate-50">
          <div className="text-xs text-slate-600 truncate pr-4">
            {selected ? (
              <span>
                Selected: <strong className="text-slate-900">{selected.displayName}</strong>{' '}
                <span className="text-slate-400">({selected.url})</span>
              </span>
            ) : (
              'Click an item to select it.'
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={onClose} className="cms-btn-secondary text-xs py-1.5">
              Cancel
            </button>
            <button
              type="button"
              disabled={!selected}
              onClick={() => {
                if (selected) {
                  onSelect(selected);
                  onClose();
                }
              }}
              className="cms-btn-primary text-xs py-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              Save {mediaType === 'document' ? 'Document' : 'Image'} Selection
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface MediaPickerFieldProps {
  label: string;
  value: string;
  altText?: string;
  onChange: (url: string, altText?: string) => void;
  showAlt?: boolean;
  compact?: boolean;
  helperText?: string;
}

export function MediaPickerField({
  label,
  value,
  altText = '',
  onChange,
  showAlt = true,
  compact = false,
  helperText,
}: MediaPickerFieldProps) {
  const { notify } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [localAlt, setLocalAlt] = useState(altText);
  const [savedNotice, setSavedNotice] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setLocalAlt(altText);
  }, [altText]);

  const handleDirectUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadMedia(file, { altText: localAlt || file.name });
      onChange(res.item.url, localAlt || res.item.altText);
      notify(`Uploaded "${res.item.displayName}"`, 'success');
    } catch (err: any) {
      notify(err.message || 'Image upload failed', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSaveSelection = () => {
    onChange(value, localAlt);
    setSavedNotice(true);
    notify('Image selection & alt text updated', 'success');
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <label className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-600">{label}</label>
        <div className="flex items-center gap-1.5">
          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 mr-1">
              <Check className="w-3 h-3" /> Saved
            </span>
          )}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            title="Upload new image"
            aria-label="Upload new image"
            className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-blue-50 text-blue-700 border border-blue-200/80 hover:bg-blue-600 hover:text-white transition"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onChange('', '')}
            disabled={!value}
            title="Delete / clear image"
            aria-label="Delete image"
            className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-rose-50 text-rose-600 border border-rose-200/80 hover:bg-rose-600 hover:text-white transition disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-rose-50 disabled:hover:text-rose-600"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleDirectUpload} />

      <div className={`flex ${compact ? 'flex-col' : 'flex-col sm:flex-row'} gap-3.5`}>
        {/* Image Preview */}
        <div
          className={`${compact ? 'w-full h-36' : 'w-full sm:w-44 h-28'} rounded-lg border border-slate-200 bg-white overflow-hidden flex items-center justify-center shrink-0 relative`}
        >
          {value ? (
            <img src={value} alt={localAlt || label} className="w-full h-full object-cover" />
          ) : (
            <div className="flex flex-col items-center gap-1 text-slate-400">
              <ImageIcon className="w-6 h-6" />
              <span className="text-[11px]">No image</span>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="flex-1 min-w-0 flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setModalOpen(true)} className="cms-btn-secondary text-xs py-1.5 px-2.5">
              <FolderOpen className="w-3.5 h-3.5" />
              Choose from Image Library
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="cms-btn-secondary text-xs py-1.5 px-2.5"
            >
              {value ? <RefreshCw className="w-3.5 h-3.5" /> : <Upload className="w-3.5 h-3.5" />}
              {uploading ? 'Uploading...' : value ? 'Replace Image' : 'Upload New Image'}
            </button>
          </div>

          {value && (
            <div className="text-[11px] text-slate-500 font-mono truncate bg-white border border-slate-200 rounded px-2 py-1">
              {value}
            </div>
          )}

          {showAlt && (
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={localAlt}
                onChange={(e) => {
                  setLocalAlt(e.target.value);
                  onChange(value, e.target.value);
                }}
                placeholder="Image Alt Text (for accessibility & SEO)"
                className="cms-input py-1.5 text-xs flex-1"
              />
              <button type="button" onClick={handleSaveSelection} className="cms-btn-primary text-xs py-1.5 px-3 shrink-0">
                <Check className="w-3.5 h-3.5" />
                Save Image Selection
              </button>
            </div>
          )}
          {helperText && <p className="text-[11px] text-slate-500">{helperText}</p>}
        </div>
      </div>

      <MediaLibraryModal
        open={modalOpen}
        mediaType="image"
        onClose={() => setModalOpen(false)}
        onSelect={(item) => {
          setLocalAlt(localAlt || item.altText);
          onChange(item.url, localAlt || item.altText);
        }}
      />
    </div>
  );
}
