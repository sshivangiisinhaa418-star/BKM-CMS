import React, { useRef, useState } from 'react';
import { FileText, Upload, FolderOpen, ExternalLink, Trash2, Plus } from 'lucide-react';
import { api } from '../lib/api';
import { MediaLibraryModal } from './MediaPickerField';
import { useToast } from './Toast';

interface DocumentPickerFieldProps {
  label?: string;
  value: string;
  onChange: (url: string) => void;
}

export function DocumentPickerField({ label = 'PDF / Document File', value, onChange }: DocumentPickerFieldProps) {
  const { notify } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadMedia(file);
      onChange(res.item.url);
      notify(`Uploaded PDF "${res.item.displayName}"`, 'success');
    } catch (err: any) {
      notify(err.message || 'Document upload failed', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
      <div className="flex items-center justify-between gap-2 mb-2">
        {label ? <label className="cms-label mb-0">{label}</label> : <span />}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            title="Upload new PDF / Document"
            aria-label="Upload new PDF"
            className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-blue-50 text-blue-700 border border-blue-200/80 hover:bg-blue-600 hover:text-white transition"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onChange('')}
            disabled={!value}
            title="Delete / clear PDF"
            aria-label="Delete PDF"
            className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-rose-50 text-rose-600 border border-rose-200/80 hover:bg-rose-600 hover:text-white transition disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-rose-50 disabled:hover:text-rose-600"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleUpload} />

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-[200px] bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">
          <FileText className={`w-4 h-4 shrink-0 ${value ? 'text-rose-600' : 'text-slate-400'}`} />
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/uploads/documents/report.pdf"
            className="text-xs font-mono text-slate-700 w-full focus:outline-none"
          />
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="cms-btn-secondary text-xs py-1.5 px-2.5">
          <FolderOpen className="w-3.5 h-3.5" /> Library
        </button>
        <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="cms-btn-secondary text-xs py-1.5 px-2.5">
          <Upload className="w-3.5 h-3.5" /> {uploading ? 'Uploading...' : 'Upload PDF'}
        </button>
        {value && (
          <a href={value} target="_blank" rel="noreferrer" className="cms-btn-ghost text-xs py-1.5 px-2" title="Preview PDF">
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      <MediaLibraryModal
        open={modalOpen}
        mediaType="document"
        onClose={() => setModalOpen(false)}
        onSelect={(item) => onChange(item.url)}
      />
    </div>
  );
}
