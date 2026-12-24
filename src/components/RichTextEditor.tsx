import React, { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  RemoveFormatting,
  Code2,
} from 'lucide-react';

interface RichTextEditorProps {
  label?: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
}

export function RichTextEditor({ label, value, onChange, placeholder, minHeight = 110 }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [sourceMode, setSourceMode] = useState(false);

  useEffect(() => {
    if (!sourceMode && editorRef.current && editorRef.current.innerHTML !== (value || '')) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value, sourceMode]);

  const exec = (cmd: string, arg?: string) => {
    if (sourceMode) return;
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    if (editorRef.current) onChange(editorRef.current.innerHTML);
  };

  const handleLink = () => {
    const url = window.prompt('Enter URL (e.g. https://example.com or /who-we-are/about-us):', 'https://');
    if (url) exec('createLink', url);
  };

  const btnClass =
    'p-1.5 rounded text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 transition disabled:opacity-40';

  return (
    <div>
      {label && <label className="cms-label">{label}</label>}
      <div className="rounded-lg border border-slate-300 bg-white overflow-hidden focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/15 transition">
        <div className="flex flex-wrap items-center justify-between gap-1 px-2 py-1.5 bg-slate-50 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-0.5">
            <button type="button" title="Bold" onClick={() => exec('bold')} className={btnClass} disabled={sourceMode}>
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button type="button" title="Italic" onClick={() => exec('italic')} className={btnClass} disabled={sourceMode}>
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button type="button" title="Underline" onClick={() => exec('underline')} className={btnClass} disabled={sourceMode}>
              <Underline className="w-3.5 h-3.5" />
            </button>
            <div className="w-px h-4 bg-slate-300 mx-1" />
            <button type="button" title="Heading 2" onClick={() => exec('formatBlock', '<h2>')} className={btnClass} disabled={sourceMode}>
              <Heading2 className="w-3.5 h-3.5" />
            </button>
            <button type="button" title="Heading 3" onClick={() => exec('formatBlock', '<h3>')} className={btnClass} disabled={sourceMode}>
              <Heading3 className="w-3.5 h-3.5" />
            </button>
            <div className="w-px h-4 bg-slate-300 mx-1" />
            <button type="button" title="Bullet List" onClick={() => exec('insertUnorderedList')} className={btnClass} disabled={sourceMode}>
              <List className="w-3.5 h-3.5" />
            </button>
            <button type="button" title="Numbered List" onClick={() => exec('insertOrderedList')} className={btnClass} disabled={sourceMode}>
              <ListOrdered className="w-3.5 h-3.5" />
            </button>
            <button type="button" title="Quote" onClick={() => exec('formatBlock', '<blockquote>')} className={btnClass} disabled={sourceMode}>
              <Quote className="w-3.5 h-3.5" />
            </button>
            <button type="button" title="Insert Link" onClick={handleLink} className={btnClass} disabled={sourceMode}>
              <LinkIcon className="w-3.5 h-3.5" />
            </button>
            <button type="button" title="Clear Formatting" onClick={() => exec('removeFormat')} className={btnClass} disabled={sourceMode}>
              <RemoveFormatting className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setSourceMode((s) => !s)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition ${
              sourceMode ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            {sourceMode ? 'Visual' : 'HTML'}
          </button>
        </div>

        {sourceMode ? (
          <textarea
            className="w-full px-3 py-2.5 text-xs font-mono text-slate-800 bg-slate-50/40 focus:outline-none resize-y"
            style={{ minHeight }}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder || '<p>Enter HTML content...</p>'}
          />
        ) : (
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            className="rte-content px-3.5 py-2.5"
            style={{ minHeight }}
            data-placeholder={placeholder}
            onInput={(e) => onChange((e.target as HTMLDivElement).innerHTML)}
          />
        )}
      </div>
    </div>
  );
}
