import React from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, Layers } from 'lucide-react';
import type { ContentBlock } from '../types/cms';
import { makeId } from '../types/cms';
import { RichTextEditor } from './RichTextEditor';
import { MediaPickerField } from './MediaPickerField';

interface ContentBlocksEditorProps {
  title?: string;
  description?: string;
  blocks: ContentBlock[];
  onChange: (blocks: ContentBlock[]) => void;
  addButtonLabel?: string;
  showCta?: boolean;
}

export function ItemActionButtons({
  onAdd,
  onDelete,
  onMoveUp,
  onMoveDown,
  disableMoveUp,
  disableMoveDown,
  addTitle = 'Add / Upload new item',
  deleteTitle = 'Delete item',
  disableDelete = false,
}: {
  onAdd: () => void;
  onDelete: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  disableMoveUp?: boolean;
  disableMoveDown?: boolean;
  addTitle?: string;
  deleteTitle?: string;
  disableDelete?: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-1 shrink-0">
      {onMoveUp && (
        <button
          type="button"
          onClick={onMoveUp}
          disabled={disableMoveUp}
          title="Move up"
          aria-label="Move up"
          className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 border border-transparent hover:border-slate-200 hover:bg-slate-100 disabled:opacity-30 transition"
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
      )}
      {onMoveDown && (
        <button
          type="button"
          onClick={onMoveDown}
          disabled={disableMoveDown}
          title="Move down"
          aria-label="Move down"
          className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 border border-transparent hover:border-slate-200 hover:bg-slate-100 disabled:opacity-30 transition"
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
      )}
      <button
        type="button"
        onClick={onAdd}
        title={addTitle}
        aria-label={addTitle}
        className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-blue-50 text-blue-700 border border-blue-200/80 hover:bg-blue-600 hover:text-white transition"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        disabled={disableDelete}
        title={deleteTitle}
        aria-label={deleteTitle}
        className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-rose-50 text-rose-600 border border-rose-200/80 hover:bg-rose-600 hover:text-white transition disabled:opacity-35 disabled:cursor-not-allowed"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export function ContentBlocksEditor({
  title = 'Dynamic Content Blocks',
  description = 'Add, edit, reorder, or remove modular content sections for this page.',
  blocks = [],
  onChange,
  addButtonLabel = 'Add New Section',
  showCta = true,
}: ContentBlocksEditorProps) {
  const newBlock = (): ContentBlock => ({
    id: makeId('blk'),
    heading: 'New Content Section',
    description: '<p>Enter section description here...</p>',
    image: '',
    imageAlt: '',
    ctaText: '',
    ctaUrl: '',
  });

  const addBlockAt = (index?: number) => {
    if (index === undefined) {
      onChange([...blocks, newBlock()]);
    } else {
      const next = [...blocks];
      next.splice(index + 1, 0, newBlock());
      onChange(next);
    }
  };

  const updateBlock = (index: number, patch: Partial<ContentBlock>) => {
    const next = [...blocks];
    next[index] = { ...next[index], ...patch };
    onChange(next);
  };

  const move = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= blocks.length) return;
    const next = [...blocks];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const remove = (index: number) => {
    onChange(blocks.filter((_, i) => i !== index));
  };

  return (
    <section className="cms-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-600" />
            {title}
          </h3>
          {description && <p className="text-xs text-slate-500 mt-0.5">{description}</p>}
        </div>
        <ItemActionButtons
          onAdd={() => addBlockAt()}
          onDelete={() => {
            if (blocks.length > 0 && window.confirm(`Remove all ${blocks.length} content blocks in this section?`)) {
              onChange([]);
            }
          }}
          disableDelete={blocks.length === 0}
          addTitle={addButtonLabel}
          deleteTitle="Delete all blocks"
        />
      </div>

      {blocks.length === 0 ? (
        <div className="border border-dashed border-slate-300 rounded-xl p-8 text-center">
          <p className="text-sm text-slate-500 mb-3">No additional content blocks added yet.</p>
          <button type="button" onClick={() => addBlockAt()} className="cms-btn-secondary text-xs">
            <Plus className="w-3.5 h-3.5" />
            {addButtonLabel}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {blocks.map((block, idx) => (
            <div key={block.id || idx} className="rounded-xl border border-slate-200 bg-white p-4 space-y-3.5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Section Block #{idx + 1}
                </span>
                <ItemActionButtons
                  onAdd={() => addBlockAt(idx)}
                  onDelete={() => remove(idx)}
                  onMoveUp={() => move(idx, -1)}
                  onMoveDown={() => move(idx, 1)}
                  disableMoveUp={idx === 0}
                  disableMoveDown={idx === blocks.length - 1}
                  addTitle="Add new section below"
                  deleteTitle="Delete this section block"
                />
              </div>

              <div>
                <label className="cms-label">Section Heading</label>
                <input
                  type="text"
                  value={block.heading}
                  onChange={(e) => updateBlock(idx, { heading: e.target.value })}
                  className="cms-input"
                />
              </div>

              <RichTextEditor
                label="Section Description"
                value={block.description}
                onChange={(html) => updateBlock(idx, { description: html })}
              />

              <MediaPickerField
                label="Section Image"
                value={block.image || ''}
                altText={block.imageAlt || ''}
                onChange={(url, alt) => updateBlock(idx, { image: url, imageAlt: alt })}
              />

              {showCta && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="cms-label">CTA Text</label>
                    <input
                      type="text"
                      value={block.ctaText || ''}
                      onChange={(e) => updateBlock(idx, { ctaText: e.target.value })}
                      placeholder="e.g. Learn More"
                      className="cms-input"
                    />
                  </div>
                  <div>
                    <label className="cms-label">CTA URL</label>
                    <input
                      type="text"
                      value={block.ctaUrl || ''}
                      onChange={(e) => updateBlock(idx, { ctaUrl: e.target.value })}
                      placeholder="e.g. /our-businesses/overview"
                      className="cms-input font-mono text-xs"
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
