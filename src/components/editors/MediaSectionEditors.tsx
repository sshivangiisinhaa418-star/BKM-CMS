import React from 'react';
import { Newspaper, FileText, Plus, Star, Phone } from 'lucide-react';
import { makeId } from '../../types/cms';
import { RichTextEditor } from '../RichTextEditor';
import { MediaPickerField } from '../MediaPickerField';
import { DocumentPickerField } from '../DocumentPickerField';
import { ContentBlocksEditor, ItemActionButtons } from '../ContentBlocksEditor';

interface EditorProps {
  content: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
}

// A. Press Releases & Investor Desk (matches Screenshot 3 layout!)
export function MediaPressReleasesEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const press = content.pressReleases || [];
  const desk = content.investorDeskItems || [];

  const updatePress = (idx: number, patch: Record<string, any>) => {
    const next = [...press];
    next[idx] = { ...next[idx], ...patch };
    update('pressReleases', next);
  };

  const movePress = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= press.length) return;
    const next = [...press];
    [next[idx], next[target]] = [next[target], next[idx]];
    update('pressReleases', next);
  };

  const updateDesk = (idx: number, patch: Record<string, any>) => {
    const next = [...desk];
    next[idx] = { ...next[idx], ...patch };
    update('investorDeskItems', next);
  };

  const moveDesk = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= desk.length) return;
    const next = [...desk];
    [next[idx], next[target]] = [next[target], next[idx]];
    update('investorDeskItems', next);
  };

  const newPressItem = () => ({
    id: makeId('pr'),
    title: 'New Press Release Headline',
    date: new Date().toISOString().slice(0, 10),
    displayDate: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase(),
    category: 'Corporate News',
    summary: '',
    body: '<p>Full press release content...</p>',
    image: '',
    imageAlt: '',
    externalUrl: '',
    pdfUrl: '',
    featured: true,
  });

  const newDeskItem = () => ({
    id: makeId('id'),
    title: 'New Disclosure PDF',
    tag: 'REGULATORY FILING',
    pdfUrl: '',
    linkUrl: '',
  });

  return (
    <div className="space-y-5">
      {/* Left Column Section: Latest Press Releases */}
      <section className="cms-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Newspaper className="w-4 h-4 text-rose-600" />
              Latest Press Releases ({press.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Appears in the main left news feed on the corporate website Media section.
            </p>
          </div>
          <button type="button" onClick={() => update('pressReleases', [newPressItem(), ...press])} className="cms-btn-accent text-xs py-1.5">
            <Plus className="w-3.5 h-3.5" /> Add Press Release
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pb-2 border-b border-slate-100">
          <div>
            <label className="cms-label">Section Heading</label>
            <input type="text" value={content.pressSectionHeading || 'Latest Press Releases'} onChange={(e) => update('pressSectionHeading', e.target.value)} className="cms-input text-xs" />
          </div>
          <div>
            <label className="cms-label">Link Label</label>
            <input type="text" value={content.viewAllNewsText || 'VIEW ALL NEWS'} onChange={(e) => update('viewAllNewsText', e.target.value)} className="cms-input text-xs" />
          </div>
          <div>
            <label className="cms-label">View All Link URL</label>
            <input type="text" value={content.viewAllNewsUrl || '/media/newsroom-media-kit'} onChange={(e) => update('viewAllNewsUrl', e.target.value)} className="cms-input font-mono text-xs" />
          </div>
        </div>

        <div className="space-y-4">
          {press.map((item: any, idx: number) => (
            <div key={item.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs font-bold text-navy-900 truncate">{item.title || `Release #${idx + 1}`}</span>
                  {item.featured && (
                    <span className="cms-badge bg-amber-50 text-amber-700 border border-amber-200 text-[10px] shrink-0">
                      <Star className="w-2.5 h-2.5 fill-amber-500" /> Featured
                    </span>
                  )}
                </div>
                <ItemActionButtons
                  onMoveUp={() => movePress(idx, -1)}
                  onMoveDown={() => movePress(idx, 1)}
                  disableMoveUp={idx === 0}
                  disableMoveDown={idx === press.length - 1}
                  onAdd={() => {
                    const next = [...press];
                    next.splice(idx + 1, 0, newPressItem());
                    update('pressReleases', next);
                  }}
                  onDelete={() => update('pressReleases', press.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add press release below"
                  deleteTitle="Delete press release"
                />
              </div>

              <div>
                <label className="cms-label">Headline</label>
                <input type="text" value={item.title || ''} onChange={(e) => updatePress(idx, { title: e.target.value })} className="cms-input font-semibold" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
                <div>
                  <label className="cms-label">Publish Date</label>
                  <input
                    type="date"
                    value={item.date || ''}
                    onChange={(e) => {
                      const d = new Date(e.target.value);
                      const disp = !Number.isNaN(d.getTime())
                        ? d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase()
                        : e.target.value;
                      updatePress(idx, { date: e.target.value, displayDate: disp });
                    }}
                    className="cms-input text-xs"
                  />
                </div>
                <div>
                  <label className="cms-label">Display Label</label>
                  <input type="text" value={item.displayDate || ''} onChange={(e) => updatePress(idx, { displayDate: e.target.value })} className="cms-input text-xs" placeholder="NOV 18, 2025" />
                </div>
                <div>
                  <label className="cms-label">Category</label>
                  <input type="text" value={item.category || ''} onChange={(e) => updatePress(idx, { category: e.target.value })} className="cms-input text-xs" />
                </div>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 pb-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(item.featured)}
                    onChange={(e) => updatePress(idx, { featured: e.target.checked })}
                    className="rounded border-slate-300 text-blue-600"
                  />
                  Show in Latest Feed
                </label>
              </div>

              <div>
                <label className="cms-label">Short Summary</label>
                <textarea rows={2} value={item.summary || ''} onChange={(e) => updatePress(idx, { summary: e.target.value })} className="cms-textarea text-xs" />
              </div>

              <RichTextEditor label="Full Press Release Body" value={item.body || ''} onChange={(html) => updatePress(idx, { body: html })} minHeight={90} />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="cms-label">Read More / Target URL</label>
                  <input type="text" value={item.externalUrl || ''} onChange={(e) => updatePress(idx, { externalUrl: e.target.value })} className="cms-input font-mono text-xs" placeholder="/our-businesses/shipbuilding-marine" />
                </div>
                <DocumentPickerField label="Optional Press Release PDF" value={item.pdfUrl || ''} onChange={(url) => updatePress(idx, { pdfUrl: url })} />
              </div>

              <MediaPickerField label="Article Thumbnail Image" value={item.image || ''} altText={item.imageAlt || ''} onChange={(url, alt) => updatePress(idx, { image: url, imageAlt: alt })} />
            </div>
          ))}
        </div>
      </section>

      {/* Right Column Section: Investor Desk (Financial Disclosures) */}
      <section className="cms-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              Investor Desk — Financial Disclosures ({desk.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Appears in the right-side Investor Desk PDF panel alongside Latest Press Releases.
            </p>
          </div>
          <button type="button" onClick={() => update('investorDeskItems', [...desk, newDeskItem()])} className="cms-btn-secondary text-xs py-1.5">
            <Plus className="w-3.5 h-3.5" /> Add Disclosure Card
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pb-2 border-b border-slate-100">
          <div>
            <label className="cms-label">Heading</label>
            <input type="text" value={content.investorDeskHeading || 'Investor Desk'} onChange={(e) => update('investorDeskHeading', e.target.value)} className="cms-input text-xs" />
          </div>
          <div>
            <label className="cms-label">Subheading</label>
            <input type="text" value={content.investorDeskSubheading || 'FINANCIAL DISCLOSURES'} onChange={(e) => update('investorDeskSubheading', e.target.value)} className="cms-input text-xs" />
          </div>
          <div>
            <label className="cms-label">All Reports Label</label>
            <input type="text" value={content.allReportsText || 'ALL REPORTS'} onChange={(e) => update('allReportsText', e.target.value)} className="cms-input text-xs" />
          </div>
          <div>
            <label className="cms-label">All Reports URL</label>
            <input type="text" value={content.allReportsUrl || '/investors/results-reports'} onChange={(e) => update('allReportsUrl', e.target.value)} className="cms-input font-mono text-xs" />
          </div>
        </div>

        <div className="space-y-3">
          {desk.map((item: any, idx: number) => (
            <div key={item.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-navy-900">{item.title || `Disclosure #${idx + 1}`}</span>
                <ItemActionButtons
                  onMoveUp={() => moveDesk(idx, -1)}
                  onMoveDown={() => moveDesk(idx, 1)}
                  disableMoveUp={idx === 0}
                  disableMoveDown={idx === desk.length - 1}
                  onAdd={() => {
                    const next = [...desk];
                    next.splice(idx + 1, 0, newDeskItem());
                    update('investorDeskItems', next);
                  }}
                  onDelete={() => update('investorDeskItems', desk.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add disclosure card below"
                  deleteTitle="Delete disclosure card"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="cms-label">Document Title</label>
                  <input type="text" value={item.title || ''} onChange={(e) => updateDesk(idx, { title: e.target.value })} className="cms-input font-semibold" />
                </div>
                <div>
                  <label className="cms-label">Tag / Subtitle (e.g. INTERACTIVE PDF)</label>
                  <input type="text" value={item.tag || ''} onChange={(e) => updateDesk(idx, { tag: e.target.value })} className="cms-input text-xs uppercase" />
                </div>
              </div>
              <DocumentPickerField label="PDF File" value={item.pdfUrl || ''} onChange={(url) => updateDesk(idx, { pdfUrl: url, linkUrl: url })} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// B. Newsroom & Media Kit
export function NewsroomMediaKitEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const kits = content.mediaKitItems || [];
  const gallery = content.mediaGallery || [];
  const contact = content.mediaContact || {};

  return (
    <div className="space-y-5">
      <section className="cms-card p-5">
        <RichTextEditor label="Newsroom Introduction" value={content.introduction || ''} onChange={(html) => update('introduction', html)} />
      </section>

      <section className="cms-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Downloadable Brand & Media Kits ({kits.length})</h3>
          <button
            type="button"
            onClick={() => update('mediaKitItems', [...kits, { id: makeId('mk'), title: 'New Kit', category: 'Brand Assets', description: '', pdfUrl: '', downloadText: 'Download PDF' }])}
            className="cms-btn-accent text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Kit Item
          </button>
        </div>
        <div className="space-y-3">
          {kits.map((k: any, idx: number) => (
            <div key={k.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-navy-900">{k.title || `Kit #${idx + 1}`}</span>
                <ItemActionButtons
                  onAdd={() => {
                    const next = [...kits];
                    next.splice(idx + 1, 0, { id: makeId('mk'), title: 'New Kit', category: '', description: '', pdfUrl: '', downloadText: 'Download PDF' });
                    update('mediaKitItems', next);
                  }}
                  onDelete={() => update('mediaKitItems', kits.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add kit below"
                  deleteTitle="Delete kit"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input type="text" value={k.title || ''} onChange={(e) => { const n = [...kits]; n[idx] = { ...k, title: e.target.value }; update('mediaKitItems', n); }} className="cms-input" placeholder="Title" />
                <input type="text" value={k.category || ''} onChange={(e) => { const n = [...kits]; n[idx] = { ...k, category: e.target.value }; update('mediaKitItems', n); }} className="cms-input" placeholder="Category" />
                <input type="text" value={k.downloadText || ''} onChange={(e) => { const n = [...kits]; n[idx] = { ...k, downloadText: e.target.value }; update('mediaKitItems', n); }} className="cms-input" placeholder="Button text" />
              </div>
              <textarea rows={2} value={k.description || ''} onChange={(e) => { const n = [...kits]; n[idx] = { ...k, description: e.target.value }; update('mediaKitItems', n); }} className="cms-textarea text-xs" placeholder="Description" />
              <DocumentPickerField value={k.pdfUrl || ''} onChange={(url) => { const n = [...kits]; n[idx] = { ...k, pdfUrl: url }; update('mediaKitItems', n); }} />
            </div>
          ))}
        </div>
      </section>

      <section className="cms-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Press Photo Gallery ({gallery.length})</h3>
          <button
            type="button"
            onClick={() => update('mediaGallery', [...gallery, { id: makeId('mg'), caption: 'New Press Photo', image: '', imageAlt: '' }])}
            className="cms-btn-secondary text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Photo
          </button>
        </div>
        <div className="space-y-4">
          {gallery.map((g: any, idx: number) => (
            <div key={g.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-navy-900">{g.caption || `Photo #${idx + 1}`}</span>
                <ItemActionButtons
                  onAdd={() => {
                    const next = [...gallery];
                    next.splice(idx + 1, 0, { id: makeId('mg'), caption: 'New Press Photo', image: '', imageAlt: '' });
                    update('mediaGallery', next);
                  }}
                  onDelete={() => update('mediaGallery', gallery.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add photo below"
                  deleteTitle="Delete photo"
                />
              </div>
              <input type="text" value={g.caption || ''} onChange={(e) => { const n = [...gallery]; n[idx] = { ...g, caption: e.target.value }; update('mediaGallery', n); }} className="cms-input" placeholder="Caption" />
              <MediaPickerField label="Gallery Image" value={g.image || ''} altText={g.imageAlt || ''} onChange={(url, alt) => { const n = [...gallery]; n[idx] = { ...g, image: url, imageAlt: alt }; update('mediaGallery', n); }} />
            </div>
          ))}
        </div>
      </section>

      <section className="cms-card p-5 space-y-3">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Phone className="w-4 h-4 text-rose-600" />
          Media Enquiries Contact Desk
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input type="text" value={contact.name || ''} onChange={(e) => update('mediaContact', { ...contact, name: e.target.value })} className="cms-input" placeholder="Contact Desk Name" />
          <input type="email" value={contact.email || ''} onChange={(e) => update('mediaContact', { ...contact, email: e.target.value })} className="cms-input" placeholder="Press Email" />
          <input type="text" value={contact.phone || ''} onChange={(e) => update('mediaContact', { ...contact, phone: e.target.value })} className="cms-input" placeholder="Phone" />
        </div>
        <input type="text" value={contact.address || ''} onChange={(e) => update('mediaContact', { ...contact, address: e.target.value })} className="cms-input" placeholder="Office Address" />
      </section>

      <ContentBlocksEditor title="Additional Sections" blocks={content.contentBlocks || []} onChange={(b) => update('contentBlocks', b)} />
    </div>
  );
}
