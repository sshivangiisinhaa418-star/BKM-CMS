import React from 'react';
import { Leaf, HeartHandshake, ShieldCheck, Plus, Recycle } from 'lucide-react';
import { makeId } from '../../types/cms';
import { RichTextEditor } from '../RichTextEditor';
import { MediaPickerField } from '../MediaPickerField';
import { DocumentPickerField } from '../DocumentPickerField';
import { ContentBlocksEditor, ItemActionButtons } from '../ContentBlocksEditor';

interface EditorProps {
  content: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
}

function MetricsGridEditor({
  title,
  metrics = [],
  onChange,
}: {
  title: string;
  metrics: any[];
  onChange: (next: any[]) => void;
}) {
  return (
    <section className="cms-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        <button
          type="button"
          onClick={() => onChange([...metrics, { id: makeId('m'), metric: '100%', label: 'New Metric' }])}
          className="cms-btn-secondary text-xs py-1.5"
        >
          <Plus className="w-3.5 h-3.5" /> Add Metric
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {metrics.map((m, idx) => (
          <div key={m.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase text-slate-400">#{idx + 1}</span>
              <ItemActionButtons
                onAdd={() => {
                  const next = [...metrics];
                  next.splice(idx + 1, 0, { id: makeId('m'), metric: '', label: 'New Metric' });
                  onChange(next);
                }}
                onDelete={() => onChange(metrics.filter((_, i) => i !== idx))}
                addTitle="Add metric"
                deleteTitle="Delete metric"
              />
            </div>
            <input
              type="text"
              value={m.metric || ''}
              onChange={(e) => {
                const next = [...metrics];
                next[idx] = { ...m, metric: e.target.value };
                onChange(next);
              }}
              placeholder="e.g. 92%"
              className="cms-input font-bold text-sm py-1.5"
            />
            <input
              type="text"
              value={m.label || ''}
              onChange={(e) => {
                const next = [...metrics];
                next[idx] = { ...m, label: e.target.value };
                onChange(next);
              }}
              placeholder="Metric label"
              className="cms-input text-xs py-1.5"
            />
          </div>
        ))}
      </div>
    </section>
  );
}

// A. ESG & Sustainability Overview
export function EsgOverviewEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const pillars = content.pillars || [];
  const eco = content.ecoFriendlyMetal || {};

  const updatePillar = (idx: number, patch: Record<string, any>) => {
    const next = [...pillars];
    next[idx] = { ...next[idx], ...patch };
    update('pillars', next);
  };

  const movePillar = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= pillars.length) return;
    const next = [...pillars];
    [next[idx], next[target]] = [next[target], next[idx]];
    update('pillars', next);
  };

  return (
    <div className="space-y-5">
      <section className="cms-card p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Leaf className="w-4 h-4 text-teal-600" />
          Environmental, Social & Governance (ESG) — Introduction
        </h3>
        <RichTextEditor value={content.introduction || ''} onChange={(html) => update('introduction', html)} />
        <div className="grid grid-cols-1 md:grid-cols-[1fr_240px] gap-3 items-end">
          <DocumentPickerField
            label="ESG Highlights / Report PDF"
            value={content.reportPdfUrl || ''}
            onChange={(url) => update('reportPdfUrl', url)}
          />
          <div>
            <label className="cms-label">Download Button Text</label>
            <input
              type="text"
              value={content.reportDownloadText || ''}
              onChange={(e) => update('reportDownloadText', e.target.value)}
              className="cms-input text-xs"
            />
          </div>
        </div>
      </section>

      <section className="cms-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">ESG Core Pillars ({pillars.length})</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Transforming Communities · Transforming The Planet · Transforming The Workplace · Eco-Friendly Metal.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              update('pillars', [
                ...pillars,
                { id: makeId('esg'), title: 'New ESG Pillar', description: '', metric: '', image: '', imageAlt: '', link: '/esg-sustainability/esg-overview' },
              ])
            }
            className="cms-btn-accent text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Pillar
          </button>
        </div>

        <div className="space-y-4">
          {pillars.map((p: any, idx: number) => (
            <div key={p.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-navy-900">{p.title || `Pillar #${idx + 1}`}</span>
                <ItemActionButtons
                  onMoveUp={() => movePillar(idx, -1)}
                  onMoveDown={() => movePillar(idx, 1)}
                  disableMoveUp={idx === 0}
                  disableMoveDown={idx === pillars.length - 1}
                  onAdd={() => {
                    const next = [...pillars];
                    next.splice(idx + 1, 0, { id: makeId('esg'), title: 'New ESG Pillar', description: '', metric: '', image: '', imageAlt: '', link: '' });
                    update('pillars', next);
                  }}
                  onDelete={() => update('pillars', pillars.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add ESG pillar below"
                  deleteTitle="Delete ESG pillar"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="cms-label">Pillar Title</label>
                  <input type="text" value={p.title || ''} onChange={(e) => updatePillar(idx, { title: e.target.value })} className="cms-input" />
                </div>
                <div>
                  <label className="cms-label">Impact Metric Badge</label>
                  <input type="text" value={p.metric || ''} onChange={(e) => updatePillar(idx, { metric: e.target.value })} className="cms-input" placeholder="e.g. 5-Star Green Factory" />
                </div>
                <div>
                  <label className="cms-label">Sub-Page Link</label>
                  <input type="text" value={p.link || ''} onChange={(e) => updatePillar(idx, { link: e.target.value })} className="cms-input font-mono text-xs" />
                </div>
              </div>
              <div>
                <label className="cms-label">Description</label>
                <textarea rows={2} value={p.description || ''} onChange={(e) => updatePillar(idx, { description: e.target.value })} className="cms-textarea" />
              </div>
              <MediaPickerField label="Pillar Image" value={p.image || ''} altText={p.imageAlt || ''} onChange={(url, alt) => updatePillar(idx, { image: url, imageAlt: alt })} />
            </div>
          ))}
        </div>
      </section>

      <section className="cms-card p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Recycle className="w-4 h-4 text-emerald-600" />
          Eco-Friendly Metal — Feature Highlight
        </h3>
        <div>
          <label className="cms-label">Section Heading</label>
          <input
            type="text"
            value={eco.heading || ''}
            onChange={(e) => update('ecoFriendlyMetal', { ...eco, heading: e.target.value })}
            className="cms-input"
          />
        </div>
        <RichTextEditor
          label="Description"
          value={eco.description || ''}
          onChange={(html) => update('ecoFriendlyMetal', { ...eco, description: html })}
        />
        <MediaPickerField
          label="Eco-Friendly Metal Image"
          value={eco.image || ''}
          altText={eco.imageAlt || ''}
          onChange={(url, alt) => update('ecoFriendlyMetal', { ...eco, image: url, imageAlt: alt })}
        />
      </section>

      <ContentBlocksEditor title="Additional ESG Sections" blocks={content.contentBlocks || []} onChange={(b) => update('contentBlocks', b)} />
    </div>
  );
}

// B. Community Initiatives (Transforming Communities)
export function CommunityInitiativesEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const programs = content.programs || [];

  const updateProgram = (idx: number, patch: Record<string, any>) => {
    const next = [...programs];
    next[idx] = { ...next[idx], ...patch };
    update('programs', next);
  };

  return (
    <div className="space-y-5">
      <section className="cms-card p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <HeartHandshake className="w-4 h-4 text-teal-600" />
          Transforming Communities — Introduction & Banner
        </h3>
        <RichTextEditor value={content.introduction || ''} onChange={(html) => update('introduction', html)} />
        <MediaPickerField
          label="Banner Image"
          value={content.bannerImage || ''}
          altText={content.bannerImageAlt || ''}
          onChange={(url, alt) => onChange({ ...content, bannerImage: url, bannerImageAlt: alt })}
        />
        <DocumentPickerField label="CSR Policy Document (PDF)" value={content.policyPdfUrl || ''} onChange={(url) => update('policyPdfUrl', url)} />
      </section>

      <MetricsGridEditor title="Community Impact Metrics" metrics={content.metrics || []} onChange={(m) => update('metrics', m)} />

      <section className="cms-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Community Programs ({programs.length})</h3>
          <button
            type="button"
            onClick={() => update('programs', [...programs, { id: makeId('prog'), title: 'New Initiative', focusArea: 'Education', location: '', description: '', image: '', imageAlt: '' }])}
            className="cms-btn-accent text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Program
          </button>
        </div>
        <div className="space-y-4">
          {programs.map((prog: any, idx: number) => (
            <div key={prog.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-navy-900">{prog.title || `Program #${idx + 1}`}</span>
                <ItemActionButtons
                  onAdd={() => {
                    const next = [...programs];
                    next.splice(idx + 1, 0, { id: makeId('prog'), title: 'New Initiative', focusArea: 'Healthcare', location: '', description: '', image: '', imageAlt: '' });
                    update('programs', next);
                  }}
                  onDelete={() => update('programs', programs.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add program below"
                  deleteTitle="Delete program"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="cms-label">Program Title</label>
                  <input type="text" value={prog.title || ''} onChange={(e) => updateProgram(idx, { title: e.target.value })} className="cms-input" />
                </div>
                <div>
                  <label className="cms-label">Focus Area</label>
                  <input type="text" value={prog.focusArea || ''} onChange={(e) => updateProgram(idx, { focusArea: e.target.value })} className="cms-input" />
                </div>
                <div>
                  <label className="cms-label">Location</label>
                  <input type="text" value={prog.location || ''} onChange={(e) => updateProgram(idx, { location: e.target.value })} className="cms-input" />
                </div>
              </div>
              <div>
                <label className="cms-label">Description</label>
                <textarea rows={2} value={prog.description || ''} onChange={(e) => updateProgram(idx, { description: e.target.value })} className="cms-textarea" />
              </div>
              <MediaPickerField label="Program Image" value={prog.image || ''} altText={prog.imageAlt || ''} onChange={(url, alt) => updateProgram(idx, { image: url, imageAlt: alt })} />
            </div>
          ))}
        </div>
      </section>

      <ContentBlocksEditor title="Additional Sections" blocks={content.contentBlocks || []} onChange={(b) => update('contentBlocks', b)} />
    </div>
  );
}

// C. Environmental Policies (Transforming The Planet)
export function EnvironmentalPoliciesEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const policies = content.policies || [];
  const initiatives = content.initiatives || [];

  const updatePolicy = (idx: number, patch: Record<string, any>) => {
    const next = [...policies];
    next[idx] = { ...next[idx], ...patch };
    update('policies', next);
  };

  const updateInit = (idx: number, patch: Record<string, any>) => {
    const next = [...initiatives];
    next[idx] = { ...next[idx], ...patch };
    update('initiatives', next);
  };

  return (
    <div className="space-y-5">
      <section className="cms-card p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Leaf className="w-4 h-4 text-emerald-600" />
          Transforming The Planet — Introduction & Banner
        </h3>
        <RichTextEditor value={content.introduction || ''} onChange={(html) => update('introduction', html)} />
        <MediaPickerField
          label="Banner Image"
          value={content.bannerImage || ''}
          altText={content.bannerImageAlt || ''}
          onChange={(url, alt) => onChange({ ...content, bannerImage: url, bannerImageAlt: alt })}
        />
      </section>

      <MetricsGridEditor title="Environmental Sustainability Metrics" metrics={content.metrics || []} onChange={(m) => update('metrics', m)} />

      <section className="cms-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Environmental Policy Documents ({policies.length})</h3>
          <button
            type="button"
            onClick={() => update('policies', [...policies, { id: makeId('ep'), title: 'New Policy', category: 'Climate & Energy', description: '', pdfUrl: '', downloadText: 'Download Policy (PDF)' }])}
            className="cms-btn-accent text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Policy
          </button>
        </div>
        <div className="space-y-4">
          {policies.map((p: any, idx: number) => (
            <div key={p.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-navy-900">{p.title || `Policy #${idx + 1}`}</span>
                <ItemActionButtons
                  onAdd={() => {
                    const next = [...policies];
                    next.splice(idx + 1, 0, { id: makeId('ep'), title: 'New Policy', category: '', description: '', pdfUrl: '', downloadText: 'Download PDF' });
                    update('policies', next);
                  }}
                  onDelete={() => update('policies', policies.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add policy below"
                  deleteTitle="Delete policy"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="cms-label">Policy Title</label>
                  <input type="text" value={p.title || ''} onChange={(e) => updatePolicy(idx, { title: e.target.value })} className="cms-input" />
                </div>
                <div>
                  <label className="cms-label">Category</label>
                  <input type="text" value={p.category || ''} onChange={(e) => updatePolicy(idx, { category: e.target.value })} className="cms-input" />
                </div>
                <div>
                  <label className="cms-label">Download Button Text</label>
                  <input type="text" value={p.downloadText || ''} onChange={(e) => updatePolicy(idx, { downloadText: e.target.value })} className="cms-input" />
                </div>
              </div>
              <div>
                <label className="cms-label">Description</label>
                <textarea rows={2} value={p.description || ''} onChange={(e) => updatePolicy(idx, { description: e.target.value })} className="cms-textarea" />
              </div>
              <DocumentPickerField label="Policy PDF" value={p.pdfUrl || ''} onChange={(url) => updatePolicy(idx, { pdfUrl: url })} />
            </div>
          ))}
        </div>
      </section>

      <section className="cms-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Green Manufacturing Initiatives ({initiatives.length})</h3>
          <button
            type="button"
            onClick={() => update('initiatives', [...initiatives, { id: makeId('ei'), title: 'New Initiative', description: '', image: '', imageAlt: '' }])}
            className="cms-btn-secondary text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Initiative
          </button>
        </div>
        <div className="space-y-4">
          {initiatives.map((it: any, idx: number) => (
            <div key={it.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-navy-900">{it.title || `Initiative #${idx + 1}`}</span>
                <ItemActionButtons
                  onAdd={() => {
                    const next = [...initiatives];
                    next.splice(idx + 1, 0, { id: makeId('ei'), title: 'New Initiative', description: '', image: '', imageAlt: '' });
                    update('initiatives', next);
                  }}
                  onDelete={() => update('initiatives', initiatives.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add initiative below"
                  deleteTitle="Delete initiative"
                />
              </div>
              <input type="text" value={it.title || ''} onChange={(e) => updateInit(idx, { title: e.target.value })} className="cms-input" placeholder="Initiative Title" />
              <textarea rows={2} value={it.description || ''} onChange={(e) => updateInit(idx, { description: e.target.value })} className="cms-textarea" placeholder="Description" />
              <MediaPickerField label="Initiative Image" value={it.image || ''} altText={it.imageAlt || ''} onChange={(url, alt) => updateInit(idx, { image: url, imageAlt: alt })} />
            </div>
          ))}
        </div>
      </section>

      <ContentBlocksEditor title="Additional Sections" blocks={content.contentBlocks || []} onChange={(b) => update('contentBlocks', b)} />
    </div>
  );
}

// D. Workplace Safety (Transforming The Workplace)
export function WorkplaceSafetyEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const programs = content.safetyPrograms || [];
  const docs = content.policyDocuments || [];

  const updateProg = (idx: number, patch: Record<string, any>) => {
    const next = [...programs];
    next[idx] = { ...next[idx], ...patch };
    update('safetyPrograms', next);
  };

  const updateDoc = (idx: number, patch: Record<string, any>) => {
    const next = [...docs];
    next[idx] = { ...next[idx], ...patch };
    update('policyDocuments', next);
  };

  return (
    <div className="space-y-5">
      <section className="cms-card p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-teal-600" />
          Transforming The Workplace — EHS Overview
        </h3>
        <RichTextEditor value={content.introduction || ''} onChange={(html) => update('introduction', html)} />
        <MediaPickerField
          label="Banner Image"
          value={content.bannerImage || ''}
          altText={content.bannerImageAlt || ''}
          onChange={(url, alt) => onChange({ ...content, bannerImage: url, bannerImageAlt: alt })}
        />
      </section>

      <MetricsGridEditor title="Workplace Safety & EHS Metrics" metrics={content.metrics || []} onChange={(m) => update('metrics', m)} />

      <section className="cms-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Safety Programs & Standards ({programs.length})</h3>
          <button
            type="button"
            onClick={() => update('safetyPrograms', [...programs, { id: makeId('sp'), title: 'New Safety Program', category: 'Standard', description: '', image: '', imageAlt: '' }])}
            className="cms-btn-accent text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Program
          </button>
        </div>
        <div className="space-y-4">
          {programs.map((sp: any, idx: number) => (
            <div key={sp.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-navy-900">{sp.title || `Program #${idx + 1}`}</span>
                <ItemActionButtons
                  onAdd={() => {
                    const next = [...programs];
                    next.splice(idx + 1, 0, { id: makeId('sp'), title: 'New Safety Program', category: '', description: '', image: '', imageAlt: '' });
                    update('safetyPrograms', next);
                  }}
                  onDelete={() => update('safetyPrograms', programs.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add program below"
                  deleteTitle="Delete program"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input type="text" value={sp.title || ''} onChange={(e) => updateProg(idx, { title: e.target.value })} className="cms-input" placeholder="Program Title" />
                <input type="text" value={sp.category || ''} onChange={(e) => updateProg(idx, { category: e.target.value })} className="cms-input" placeholder="Category" />
              </div>
              <textarea rows={2} value={sp.description || ''} onChange={(e) => updateProg(idx, { description: e.target.value })} className="cms-textarea" placeholder="Description" />
              <MediaPickerField label="Image" value={sp.image || ''} altText={sp.imageAlt || ''} onChange={(url, alt) => updateProg(idx, { image: url, imageAlt: alt })} />
            </div>
          ))}
        </div>
      </section>

      <section className="cms-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Safety Policies & Certifications (PDF)</h3>
          <button
            type="button"
            onClick={() => update('policyDocuments', [...docs, { id: makeId('wpd'), title: 'New EHS Document', description: '', pdfUrl: '', downloadText: 'Download PDF' }])}
            className="cms-btn-secondary text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add PDF
          </button>
        </div>
        <div className="space-y-4">
          {docs.map((d: any, idx: number) => (
            <div key={d.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-navy-900">{d.title || `Document #${idx + 1}`}</span>
                <ItemActionButtons
                  onAdd={() => {
                    const next = [...docs];
                    next.splice(idx + 1, 0, { id: makeId('wpd'), title: 'New EHS Document', description: '', pdfUrl: '', downloadText: 'Download PDF' });
                    update('policyDocuments', next);
                  }}
                  onDelete={() => update('policyDocuments', docs.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add document below"
                  deleteTitle="Delete document"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input type="text" value={d.title || ''} onChange={(e) => updateDoc(idx, { title: e.target.value })} className="cms-input" placeholder="Document Title" />
                <input type="text" value={d.downloadText || ''} onChange={(e) => updateDoc(idx, { downloadText: e.target.value })} className="cms-input" placeholder="Download Button Text" />
              </div>
              <textarea rows={2} value={d.description || ''} onChange={(e) => updateDoc(idx, { description: e.target.value })} className="cms-textarea" placeholder="Description" />
              <DocumentPickerField value={d.pdfUrl || ''} onChange={(url) => updateDoc(idx, { pdfUrl: url })} />
            </div>
          ))}
        </div>
      </section>

      <ContentBlocksEditor title="Additional Sections" blocks={content.contentBlocks || []} onChange={(b) => update('contentBlocks', b)} />
    </div>
  );
}
