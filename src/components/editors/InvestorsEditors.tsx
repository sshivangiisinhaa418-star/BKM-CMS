import React from 'react';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  FileText,
  CalendarDays,
  Shield,
  Megaphone,
  Phone,
  Table2,
  Scale,
} from 'lucide-react';
import { makeId } from '../../types/cms';
import { RichTextEditor } from '../RichTextEditor';
import { MediaPickerField } from '../MediaPickerField';
import { DocumentPickerField } from '../DocumentPickerField';
import { ContentBlocksEditor, ItemActionButtons } from '../ContentBlocksEditor';

interface EditorProps {
  content: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
}

// A. Investor Overview
export function InvestorOverviewEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const docs = content.featuredDocuments || [];

  const updateDoc = (idx: number, patch: Record<string, any>) => {
    const next = [...docs];
    next[idx] = { ...next[idx], ...patch };
    update('featuredDocuments', next);
  };

  return (
    <div className="space-y-5">
      <section className="cms-card p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">Delivering Sustainable Value (Intro)</h3>
        <div>
          <label className="cms-label">Intro Heading</label>
          <input
            type="text"
            value={content.introHeading || ''}
            onChange={(e) => update('introHeading', e.target.value)}
            className="cms-input"
          />
        </div>
        <RichTextEditor
          label="Intro Description"
          value={content.introDescription || ''}
          onChange={(html) => update('introDescription', html)}
        />
        <MediaPickerField
          label="Investor Overview Hero Image"
          value={content.heroImage || ''}
          altText={content.heroImageAlt || ''}
          onChange={(url, alt) => onChange({ ...content, heroImage: url, heroImageAlt: alt })}
        />
      </section>

      <section className="cms-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-600" />
              Featured Investor Documents ({docs.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Annual Report 2024–25, Financial Results 2025–26, Corporate Governance Report (Q4), Corporate Governance Policy.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              update('featuredDocuments', [
                ...docs,
                { id: makeId('doc'), title: 'New Document', description: '', pdfUrl: '', downloadText: 'Download PDF' },
              ])
            }
            className="cms-btn-accent text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Document
          </button>
        </div>

        <div className="space-y-4">
          {docs.map((doc: any, idx: number) => (
            <div key={doc.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-navy-900">{doc.title || `Document #${idx + 1}`}</span>
                <ItemActionButtons
                  onAdd={() => {
                    const next = [...docs];
                    next.splice(idx + 1, 0, { id: makeId('doc'), title: 'New Document', description: '', pdfUrl: '', downloadText: 'Download PDF' });
                    update('featuredDocuments', next);
                  }}
                  onDelete={() => update('featuredDocuments', docs.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add document below"
                  deleteTitle="Delete document"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="cms-label">Document Title</label>
                  <input type="text" value={doc.title || ''} onChange={(e) => updateDoc(idx, { title: e.target.value })} className="cms-input" />
                </div>
                <div>
                  <label className="cms-label">Download Link Text</label>
                  <input type="text" value={doc.downloadText || ''} onChange={(e) => updateDoc(idx, { downloadText: e.target.value })} className="cms-input" />
                </div>
              </div>
              <div>
                <label className="cms-label">Content Description</label>
                <textarea rows={2} value={doc.description || ''} onChange={(e) => updateDoc(idx, { description: e.target.value })} className="cms-textarea" />
              </div>
              <DocumentPickerField value={doc.pdfUrl || ''} onChange={(url) => updateDoc(idx, { pdfUrl: url })} />
            </div>
          ))}
        </div>
      </section>

      <ContentBlocksEditor
        title="Additional Content Blocks"
        blocks={content.contentBlocks || []}
        onChange={(blocks) => update('contentBlocks', blocks)}
      />
    </div>
  );
}

// B. Results & Reports
export function ResultsReportsEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const reports = content.reports || [];

  const updateReport = (idx: number, patch: Record<string, any>) => {
    const next = [...reports];
    next[idx] = { ...next[idx], ...patch };
    update('reports', next);
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= reports.length) return;
    const next = [...reports];
    [next[idx], next[target]] = [next[target], next[idx]];
    update('reports', next);
  };

  return (
    <div className="space-y-5">
      <section className="cms-card p-5">
        <RichTextEditor
          label="Results & Reports (Intro)"
          value={content.introduction || ''}
          onChange={(html) => update('introduction', html)}
        />
      </section>

      <section className="cms-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-600" />
              Financial Reports & Annual Reports ({reports.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Add, edit, reorder, and delete Annual Report 2024–25, Financial Results 2025–26, and quarterly filings.</p>
          </div>
          <button
            type="button"
            onClick={() =>
              update('reports', [
                ...reports,
                {
                  id: makeId('rep'),
                  title: 'New Report',
                  period: 'FY 2025–26',
                  category: 'Financial Results',
                  description: '',
                  pdfUrl: '',
                  downloadText: 'Download PDF',
                },
              ])
            }
            className="cms-btn-accent text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Report
          </button>
        </div>

        <div className="space-y-4">
          {reports.map((rep: any, idx: number) => (
            <div key={rep.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-navy-900">
                  {rep.title || `Report #${idx + 1}`} {rep.period ? `(${rep.period})` : ''}
                </span>
                <ItemActionButtons
                  onMoveUp={() => move(idx, -1)}
                  onMoveDown={() => move(idx, 1)}
                  disableMoveUp={idx === 0}
                  disableMoveDown={idx === reports.length - 1}
                  onAdd={() => {
                    const next = [...reports];
                    next.splice(idx + 1, 0, {
                      id: makeId('rep'),
                      title: 'New Report',
                      period: 'FY 2025–26',
                      category: 'Financial Results',
                      description: '',
                      pdfUrl: '',
                      downloadText: 'Download PDF',
                    });
                    update('reports', next);
                  }}
                  onDelete={() => update('reports', reports.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add report below"
                  deleteTitle="Delete report"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="cms-label">Report Title</label>
                  <input type="text" value={rep.title || ''} onChange={(e) => updateReport(idx, { title: e.target.value })} className="cms-input" />
                </div>
                <div>
                  <label className="cms-label">Reporting Period</label>
                  <input type="text" value={rep.period || ''} onChange={(e) => updateReport(idx, { period: e.target.value })} className="cms-input" placeholder="FY 2025–26" />
                </div>
                <div>
                  <label className="cms-label">Download Button Text</label>
                  <input type="text" value={rep.downloadText || ''} onChange={(e) => updateReport(idx, { downloadText: e.target.value })} className="cms-input" />
                </div>
              </div>
              <div>
                <label className="cms-label">Report Description</label>
                <textarea rows={2} value={rep.description || ''} onChange={(e) => updateReport(idx, { description: e.target.value })} className="cms-textarea" />
              </div>
              <DocumentPickerField label="PDF Document" value={rep.pdfUrl || ''} onChange={(url) => updateReport(idx, { pdfUrl: url })} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// Editable structured table helper
function EditableTableCard({
  table,
  onChange,
}: {
  table: { title: string; headers: string[]; rows: string[][] };
  onChange: (next: { title: string; headers: string[]; rows: string[][] }) => void;
}) {
  const headers = table.headers || [];
  const rows = table.rows || [];

  const updateCell = (rIdx: number, cIdx: number, val: string) => {
    const nextRows = rows.map((row, i) => (i === rIdx ? row.map((cell, j) => (j === cIdx ? val : cell)) : row));
    onChange({ ...table, rows: nextRows });
  };

  const updateHeader = (cIdx: number, val: string) => {
    const nextHeaders = headers.map((h, i) => (i === cIdx ? val : h));
    onChange({ ...table, headers: nextHeaders });
  };

  return (
    <section className="cms-card p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Table2 className="w-4 h-4 text-brand-600 shrink-0" />
          <input
            type="text"
            value={table.title || ''}
            onChange={(e) => onChange({ ...table, title: e.target.value })}
            className="cms-input font-semibold text-sm py-1.5 max-w-sm"
          />
        </div>
        <button
          type="button"
          onClick={() => onChange({ ...table, rows: [...rows, headers.map(() => '')] })}
          className="cms-btn-secondary text-xs py-1.5"
        >
          <Plus className="w-3.5 h-3.5" /> Add Row
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-xs">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              {headers.map((h, cIdx) => (
                <th key={cIdx} className="p-2 text-left">
                  <input
                    type="text"
                    value={h}
                    onChange={(e) => updateHeader(cIdx, e.target.value)}
                    className="w-full bg-transparent font-semibold text-slate-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand-500 rounded px-1.5 py-1"
                  />
                </th>
              ))}
              <th className="w-10 p-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, rIdx) => (
              <tr key={rIdx} className="hover:bg-slate-50/60">
                {headers.map((_, cIdx) => (
                  <td key={cIdx} className="p-1.5">
                    <input
                      type="text"
                      value={row[cIdx] || ''}
                      onChange={(e) => updateCell(rIdx, cIdx, e.target.value)}
                      className="w-full border border-transparent hover:border-slate-200 focus:border-brand-500 rounded px-2 py-1 text-slate-800 bg-transparent focus:bg-white focus:outline-none"
                    />
                  </td>
                ))}
                <td className="p-1.5 text-center">
                  <ItemActionButtons
                    onAdd={() => {
                      const nextRows = [...rows];
                      nextRows.splice(rIdx + 1, 0, headers.map(() => ''));
                      onChange({ ...table, rows: nextRows });
                    }}
                    onDelete={() => onChange({ ...table, rows: rows.filter((_, i) => i !== rIdx) })}
                    addTitle="Add row below"
                    deleteTitle="Delete row"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// C. Shareholder Information
export function ShareholderInfoEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const docs = content.documents || [];

  const updateDoc = (idx: number, patch: Record<string, any>) => {
    const next = [...docs];
    next[idx] = { ...next[idx], ...patch };
    update('documents', next);
  };

  return (
    <div className="space-y-5">
      <section className="cms-card p-5">
        <RichTextEditor
          label="Shareholder Information (Intro)"
          value={content.introduction || ''}
          onChange={(html) => update('introduction', html)}
        />
      </section>

      <section className="cms-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Shareholder Documents ({docs.length})</h3>
          <button
            type="button"
            onClick={() =>
              update('documents', [
                ...docs,
                { id: makeId('sh'), title: 'New Document', period: '', description: '', pdfUrl: '', downloadText: 'Download PDF' },
              ])
            }
            className="cms-btn-accent text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Document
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
                    next.splice(idx + 1, 0, { id: makeId('sh'), title: 'New Document', period: '', description: '', pdfUrl: '', downloadText: 'Download PDF' });
                    update('documents', next);
                  }}
                  onDelete={() => update('documents', docs.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add document below"
                  deleteTitle="Delete document"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="cms-label">Document Title</label>
                  <input type="text" value={d.title || ''} onChange={(e) => updateDoc(idx, { title: e.target.value })} className="cms-input" />
                </div>
                <div>
                  <label className="cms-label">Reporting Period</label>
                  <input type="text" value={d.period || ''} onChange={(e) => updateDoc(idx, { period: e.target.value })} className="cms-input" />
                </div>
                <div>
                  <label className="cms-label">Download Link Text</label>
                  <input type="text" value={d.downloadText || ''} onChange={(e) => updateDoc(idx, { downloadText: e.target.value })} className="cms-input" />
                </div>
              </div>
              <div>
                <label className="cms-label">Description</label>
                <textarea rows={2} value={d.description || ''} onChange={(e) => updateDoc(idx, { description: e.target.value })} className="cms-textarea" />
              </div>
              <DocumentPickerField label="PDF Upload" value={d.pdfUrl || ''} onChange={(url) => updateDoc(idx, { pdfUrl: url })} />
            </div>
          ))}
        </div>
      </section>

      <EditableTableCard
        table={content.shareholdingTable || { title: 'Shareholding Pattern (Q4 FY26)', headers: ['Category', 'Shares Held', 'Percentage (%)', 'Change QoQ'], rows: [] }}
        onChange={(t) => update('shareholdingTable', t)}
      />

      <EditableTableCard
        table={content.dividendTable || { title: 'Dividend Payment History', headers: ['Financial Year', 'Dividend Type', 'Per Share (INR)', 'Record Date'], rows: [] }}
        onChange={(t) => update('dividendTable', t)}
      />
    </div>
  );
}

// D. Corporate Governance
export function CorporateGovernanceEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const sections = content.sections || [];
  const policies = content.policyDocuments || [];

  const updatePolicy = (idx: number, patch: Record<string, any>) => {
    const next = [...policies];
    next[idx] = { ...next[idx], ...patch };
    update('policyDocuments', next);
  };

  return (
    <div className="space-y-5">
      <section className="cms-card p-5">
        <RichTextEditor
          label="Corporate Governance (Intro)"
          value={content.introduction || ''}
          onChange={(html) => update('introduction', html)}
        />
      </section>

      <section className="cms-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <Shield className="w-4 h-4 text-brand-600" />
            Governance Section Headings & Descriptions
          </h3>
          <button
            type="button"
            onClick={() =>
              update('sections', [
                ...sections,
                { id: makeId('cg'), heading: 'New Governance Section', description: '' },
              ])
            }
            className="cms-btn-secondary text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Section
          </button>
        </div>

        <div className="space-y-4">
          {sections.map((sec: any, idx: number) => (
            <div key={sec.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="cms-label mb-0">Section Heading</label>
                <ItemActionButtons
                  onAdd={() => {
                    const next = [...sections];
                    next.splice(idx + 1, 0, { id: makeId('cg'), heading: 'New Governance Section', description: '' });
                    update('sections', next);
                  }}
                  onDelete={() => update('sections', sections.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add governance section"
                  deleteTitle="Delete section"
                />
              </div>
              <input
                type="text"
                value={sec.heading || ''}
                onChange={(e) => {
                  const next = [...sections];
                  next[idx] = { ...sec, heading: e.target.value };
                  update('sections', next);
                }}
                className="cms-input"
              />
              <RichTextEditor
                label="Description"
                value={sec.description || ''}
                onChange={(html) => {
                  const next = [...sections];
                  next[idx] = { ...sec, description: html };
                  update('sections', next);
                }}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="cms-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Policy Documents ({policies.length})</h3>
          <button
            type="button"
            onClick={() =>
              update('policyDocuments', [
                ...policies,
                { id: makeId('pol'), title: 'New Policy', category: 'Governance & Board Policies', description: '', pdfUrl: '', downloadText: 'Download Policy (PDF)' },
              ])
            }
            className="cms-btn-accent text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Policy Document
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
                    next.splice(idx + 1, 0, { id: makeId('pol'), title: 'New Policy', category: 'Governance & Board Policies', description: '', pdfUrl: '', downloadText: 'Download Policy (PDF)' });
                    update('policyDocuments', next);
                  }}
                  onDelete={() => update('policyDocuments', policies.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add policy document below"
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
                  <label className="cms-label">Download Link Text</label>
                  <input type="text" value={p.downloadText || ''} onChange={(e) => updatePolicy(idx, { downloadText: e.target.value })} className="cms-input" />
                </div>
              </div>
              <div>
                <label className="cms-label">Description</label>
                <textarea rows={2} value={p.description || ''} onChange={(e) => updatePolicy(idx, { description: e.target.value })} className="cms-textarea" />
              </div>
              <DocumentPickerField label="Policy PDF Upload" value={p.pdfUrl || ''} onChange={(url) => updatePolicy(idx, { pdfUrl: url })} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// E. Stock Exchange Announcements
export function StockExchangeAnnouncementsEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const list = content.announcements || [];

  const updateItem = (idx: number, patch: Record<string, any>) => {
    const next = [...list];
    next[idx] = { ...next[idx], ...patch };
    update('announcements', next);
  };

  return (
    <div className="space-y-5">
      <section className="cms-card p-5">
        <RichTextEditor
          label="Announcements (Intro)"
          value={content.introduction || ''}
          onChange={(html) => update('introduction', html)}
        />
      </section>

      <section className="cms-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-brand-600" />
              Exchange Announcements ({list.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Financial Results & Limited Review, Board Meeting Outcomes & Submissions, and material disclosures.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              update('announcements', [
                {
                  id: makeId('ann'),
                  title: 'New Exchange Announcement',
                  date: new Date().toISOString().slice(0, 10),
                  category: 'Board Meeting Outcomes & Submissions',
                  description: '',
                  pdfUrl: '',
                  externalUrl: '',
                },
                ...list,
              ])
            }
            className="cms-btn-accent text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Announcement
          </button>
        </div>

        <div className="space-y-4">
          {list.map((ann: any, idx: number) => (
            <div key={ann.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-navy-900">{ann.title || `Announcement #${idx + 1}`}</span>
                <ItemActionButtons
                  onAdd={() => {
                    const next = [...list];
                    next.splice(idx + 1, 0, {
                      id: makeId('ann'),
                      title: 'New Exchange Announcement',
                      date: new Date().toISOString().slice(0, 10),
                      category: 'Board Meeting Outcomes & Submissions',
                      description: '',
                      pdfUrl: '',
                      externalUrl: '',
                    });
                    update('announcements', next);
                  }}
                  onDelete={() => update('announcements', list.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add announcement below"
                  deleteTitle="Delete announcement"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-[1fr_160px_240px] gap-3">
                <div>
                  <label className="cms-label">Announcement Title</label>
                  <input type="text" value={ann.title || ''} onChange={(e) => updateItem(idx, { title: e.target.value })} className="cms-input" />
                </div>
                <div>
                  <label className="cms-label">Announcement Date</label>
                  <input type="date" value={ann.date || ''} onChange={(e) => updateItem(idx, { date: e.target.value })} className="cms-input" />
                </div>
                <div>
                  <label className="cms-label">Category</label>
                  <input type="text" value={ann.category || ''} onChange={(e) => updateItem(idx, { category: e.target.value })} className="cms-input text-xs" />
                </div>
              </div>
              <div>
                <label className="cms-label">Description</label>
                <textarea rows={2} value={ann.description || ''} onChange={(e) => updateItem(idx, { description: e.target.value })} className="cms-textarea" />
              </div>
              <div>
                <label className="cms-label">External Link (BSE / NSE URL)</label>
                <input type="url" value={ann.externalUrl || ''} onChange={(e) => updateItem(idx, { externalUrl: e.target.value })} className="cms-input font-mono text-xs" placeholder="https://www.bseindia.com/..." />
              </div>
              <DocumentPickerField label="PDF Attachment" value={ann.pdfUrl || ''} onChange={(url) => updateItem(idx, { pdfUrl: url })} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// F. SEBI Disclosures
export function SebiDisclosuresEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const list = content.disclosures || [];

  const updateItem = (idx: number, patch: Record<string, any>) => {
    const next = [...list];
    next[idx] = { ...next[idx], ...patch };
    update('disclosures', next);
  };

  return (
    <div className="space-y-5">
      <section className="cms-card p-5">
        <RichTextEditor
          label="SEBI Disclosures Introduction"
          value={content.introduction || ''}
          onChange={(html) => update('introduction', html)}
        />
      </section>

      <section className="cms-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Scale className="w-4 h-4 text-brand-600" />
              SEBI LODR Disclosures ({list.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Corporate Governance Report (Q4), Corporate Governance Policy, Shareholding Pattern & statutory filings.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              update('disclosures', [
                ...list,
                {
                  id: makeId('sebi'),
                  title: 'New SEBI Disclosure',
                  period: 'Q4 FY 2025–26',
                  regulation: 'Regulation 46',
                  description: '',
                  pdfUrl: '',
                  downloadText: 'Download PDF',
                },
              ])
            }
            className="cms-btn-accent text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Disclosure
          </button>
        </div>

        <div className="space-y-4">
          {list.map((d: any, idx: number) => (
            <div key={d.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-navy-900">{d.title || `Disclosure #${idx + 1}`}</span>
                <ItemActionButtons
                  onAdd={() => {
                    const next = [...list];
                    next.splice(idx + 1, 0, {
                      id: makeId('sebi'),
                      title: 'New SEBI Disclosure',
                      period: 'Q4 FY 2025–26',
                      regulation: 'Regulation 46',
                      description: '',
                      pdfUrl: '',
                      downloadText: 'Download PDF',
                    });
                    update('disclosures', next);
                  }}
                  onDelete={() => update('disclosures', list.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add disclosure below"
                  deleteTitle="Delete disclosure"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="cms-label">Disclosure Title</label>
                  <input type="text" value={d.title || ''} onChange={(e) => updateItem(idx, { title: e.target.value })} className="cms-input" />
                </div>
                <div>
                  <label className="cms-label">Reporting Period</label>
                  <input type="text" value={d.period || ''} onChange={(e) => updateItem(idx, { period: e.target.value })} className="cms-input" />
                </div>
                <div>
                  <label className="cms-label">Download Link Text</label>
                  <input type="text" value={d.downloadText || ''} onChange={(e) => updateItem(idx, { downloadText: e.target.value })} className="cms-input" />
                </div>
              </div>
              <div>
                <label className="cms-label">Description</label>
                <textarea rows={2} value={d.description || ''} onChange={(e) => updateItem(idx, { description: e.target.value })} className="cms-textarea" />
              </div>
              <DocumentPickerField label="PDF Document" value={d.pdfUrl || ''} onChange={(url) => updateItem(idx, { pdfUrl: url })} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// G. Corporate Calendar
export function CorporateCalendarEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const events = content.events || [];

  const updateEvent = (idx: number, patch: Record<string, any>) => {
    const next = [...events];
    next[idx] = { ...next[idx], ...patch };
    update('events', next);
  };

  return (
    <div className="space-y-5">
      <section className="cms-card p-5">
        <RichTextEditor
          label="Corporate Calendar (Intro)"
          value={content.introduction || ''}
          onChange={(html) => update('introduction', html)}
        />
      </section>

      <section className="cms-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-brand-600" />
              Calendar Entries ({events.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Board Meeting: 14 May 2026, AGM: 20 August 2026, and upcoming corporate milestones.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              update('events', [
                ...events,
                {
                  id: makeId('evt'),
                  title: 'New Corporate Event',
                  date: '2026-09-15',
                  time: '11:00 AM IST',
                  location: 'Kolkata / Virtual',
                  category: 'Board Meeting',
                  description: '',
                },
              ])
            }
            className="cms-btn-accent text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Event
          </button>
        </div>

        <div className="space-y-4">
          {events.map((evt: any, idx: number) => (
            <div key={evt.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-navy-900">{evt.title || `Event #${idx + 1}`}</span>
                <ItemActionButtons
                  onAdd={() => {
                    const next = [...events];
                    next.splice(idx + 1, 0, {
                      id: makeId('evt'),
                      title: 'New Corporate Event',
                      date: '2026-09-15',
                      time: '11:00 AM IST',
                      location: 'Kolkata / Virtual',
                      category: 'Board Meeting',
                      description: '',
                    });
                    update('events', next);
                  }}
                  onDelete={() => update('events', events.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add event below"
                  deleteTitle="Delete event"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-[1fr_160px_180px] gap-3">
                <div>
                  <label className="cms-label">Event Title</label>
                  <input type="text" value={evt.title || ''} onChange={(e) => updateEvent(idx, { title: e.target.value })} className="cms-input" />
                </div>
                <div>
                  <label className="cms-label">Event Date</label>
                  <input type="date" value={evt.date || ''} onChange={(e) => updateEvent(idx, { date: e.target.value })} className="cms-input" />
                </div>
                <div>
                  <label className="cms-label">Category</label>
                  <input type="text" value={evt.category || ''} onChange={(e) => updateEvent(idx, { category: e.target.value })} className="cms-input" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="cms-label">Time</label>
                  <input type="text" value={evt.time || ''} onChange={(e) => updateEvent(idx, { time: e.target.value })} className="cms-input text-xs" />
                </div>
                <div>
                  <label className="cms-label">Location / Mode</label>
                  <input type="text" value={evt.location || ''} onChange={(e) => updateEvent(idx, { location: e.target.value })} className="cms-input text-xs" />
                </div>
              </div>
              <div>
                <label className="cms-label">Event Description</label>
                <textarea rows={2} value={evt.description || ''} onChange={(e) => updateEvent(idx, { description: e.target.value })} className="cms-textarea" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// H. Investor Contact
export function InvestorContactEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const contacts = content.contacts || [];

  const updateContact = (idx: number, patch: Record<string, any>) => {
    const next = [...contacts];
    next[idx] = { ...next[idx], ...patch };
    update('contacts', next);
  };

  return (
    <div className="space-y-5">
      <section className="cms-card p-5 space-y-4">
        <div>
          <label className="cms-label">Intro Heading</label>
          <input type="text" value={content.introHeading || ''} onChange={(e) => update('introHeading', e.target.value)} className="cms-input" />
        </div>
        <RichTextEditor
          label="Get in Touch (Intro)"
          value={content.introduction || ''}
          onChange={(html) => update('introduction', html)}
        />
      </section>

      <section className="cms-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Phone className="w-4 h-4 text-brand-600" />
              General & Investor Relations Contacts ({contacts.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={() =>
              update('contacts', [
                ...contacts,
                { id: makeId('cnt'), name: '', department: 'Investor Relations', email: '', phone: '', address: '', description: '' },
              ])
            }
            className="cms-btn-accent text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Contact
          </button>
        </div>

        <div className="space-y-4">
          {contacts.map((c: any, idx: number) => (
            <div key={c.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-navy-900">{c.name || `Contact #${idx + 1}`} — {c.department}</span>
                <ItemActionButtons
                  onAdd={() => {
                    const next = [...contacts];
                    next.splice(idx + 1, 0, { id: makeId('cnt'), name: '', department: 'Investor Relations', email: '', phone: '', address: '', description: '' });
                    update('contacts', next);
                  }}
                  onDelete={() => update('contacts', contacts.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add contact below"
                  deleteTitle="Delete contact"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="cms-label">Contact Name</label>
                  <input type="text" value={c.name || ''} onChange={(e) => updateContact(idx, { name: e.target.value })} className="cms-input" />
                </div>
                <div>
                  <label className="cms-label">Department</label>
                  <input type="text" value={c.department || ''} onChange={(e) => updateContact(idx, { department: e.target.value })} className="cms-input" />
                </div>
                <div>
                  <label className="cms-label">Email Address</label>
                  <input type="email" value={c.email || ''} onChange={(e) => updateContact(idx, { email: e.target.value })} className="cms-input" />
                </div>
                <div>
                  <label className="cms-label">Phone Number</label>
                  <input type="text" value={c.phone || ''} onChange={(e) => updateContact(idx, { phone: e.target.value })} className="cms-input" />
                </div>
              </div>
              <div>
                <label className="cms-label">Address</label>
                <input type="text" value={c.address || ''} onChange={(e) => updateContact(idx, { address: e.target.value })} className="cms-input" />
              </div>
              <div>
                <label className="cms-label">Contact Description</label>
                <textarea rows={2} value={c.description || ''} onChange={(e) => updateContact(idx, { description: e.target.value })} className="cms-textarea" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
