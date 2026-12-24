import React from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, Package, Ship, Cpu, Grid } from 'lucide-react';
import { makeId } from '../../types/cms';
import { RichTextEditor } from '../RichTextEditor';
import { MediaPickerField } from '../MediaPickerField';
import { ContentBlocksEditor, ItemActionButtons } from '../ContentBlocksEditor';

interface EditorProps {
  content: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
}

// A. Overview
export function BusinessesOverviewEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const categories = content.categories || [];

  const updateCat = (idx: number, patch: Record<string, any>) => {
    const next = [...categories];
    next[idx] = { ...next[idx], ...patch };
    update('categories', next);
  };

  const moveCat = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= categories.length) return;
    const next = [...categories];
    [next[idx], next[target]] = [next[target], next[idx]];
    update('categories', next);
  };

  return (
    <div className="space-y-5">
      <section className="cms-card p-5 space-y-4">
        <RichTextEditor
          label="Introduction"
          value={content.introduction || ''}
          onChange={(html) => update('introduction', html)}
        />
        <RichTextEditor
          label="Overview Description"
          value={content.overviewDescription || ''}
          onChange={(html) => update('overviewDescription', html)}
        />
      </section>

      <section className="cms-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Grid className="w-4 h-4 text-brand-600" />
              Business Categories ({categories.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Tin Cans, ROPP Closures, Metal Crown Caps, Shipbuilding & Marine, Digital Services.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              update('categories', [
                ...categories,
                { id: makeId('cat'), title: 'New Category', description: '', image: '', imageAlt: '', link: '/our-businesses/overview' },
              ])
            }
            className="cms-btn-accent text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Category
          </button>
        </div>

        <div className="space-y-4">
          {categories.map((cat: any, idx: number) => (
            <div key={cat.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-navy-900">{cat.title || `Category #${idx + 1}`}</span>
                <ItemActionButtons
                  onMoveUp={() => moveCat(idx, -1)}
                  onMoveDown={() => moveCat(idx, 1)}
                  disableMoveUp={idx === 0}
                  disableMoveDown={idx === categories.length - 1}
                  onAdd={() => {
                    const next = [...categories];
                    next.splice(idx + 1, 0, { id: makeId('cat'), title: 'New Category', description: '', image: '', imageAlt: '', link: '/our-businesses/overview' });
                    update('categories', next);
                  }}
                  onDelete={() => update('categories', categories.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add category below"
                  deleteTitle="Delete category"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="cms-label">Category Title</label>
                  <input
                    type="text"
                    value={cat.title || ''}
                    onChange={(e) => updateCat(idx, { title: e.target.value })}
                    className="cms-input"
                  />
                </div>
                <div>
                  <label className="cms-label">Category Link</label>
                  <input
                    type="text"
                    value={cat.link || ''}
                    onChange={(e) => updateCat(idx, { link: e.target.value })}
                    className="cms-input font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="cms-label">Category Description</label>
                <textarea
                  rows={2}
                  value={cat.description || ''}
                  onChange={(e) => updateCat(idx, { description: e.target.value })}
                  className="cms-textarea"
                />
              </div>

              <MediaPickerField
                label="Category Image"
                value={cat.image || ''}
                altText={cat.imageAlt || ''}
                onChange={(url, alt) => updateCat(idx, { image: url, imageAlt: alt })}
              />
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

// Reusable Product Packaging Vertical Editor (B. Tin Cans Packaging, C. ROPP Closures, D. Metal Crown Caps)
export function ProductVerticalEditor({
  content,
  onChange,
  primaryDefaultTitle,
  secondaryDefaultTitle,
}: EditorProps & { primaryDefaultTitle: string; secondaryDefaultTitle: string }) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const primary = content.primarySection || { heading: primaryDefaultTitle };
  const secondary = content.secondarySection || { heading: secondaryDefaultTitle };
  const products = content.products || [];

  const updateProduct = (idx: number, patch: Record<string, any>) => {
    const next = [...products];
    next[idx] = { ...next[idx], ...patch };
    update('products', next);
  };

  return (
    <div className="space-y-5">
      <section className="cms-card p-5 space-y-4">
        <RichTextEditor
          label="Introduction"
          value={content.introduction || ''}
          onChange={(html) => update('introduction', html)}
        />
        <MediaPickerField
          label="Main Banner Image"
          value={content.mainBannerImage || ''}
          altText={content.mainBannerImageAlt || ''}
          onChange={(url, alt) => onChange({ ...content, mainBannerImage: url, mainBannerImageAlt: alt })}
        />
      </section>

      {/* Primary Section */}
      <section className="cms-card p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">{primary.heading || primaryDefaultTitle}</h3>
        <div>
          <label className="cms-label">Section Heading</label>
          <input
            type="text"
            value={primary.heading || ''}
            onChange={(e) => update('primarySection', { ...primary, heading: e.target.value })}
            className="cms-input"
          />
        </div>
        <RichTextEditor
          label="Description"
          value={primary.description || ''}
          onChange={(html) => update('primarySection', { ...primary, description: html })}
        />
        <MediaPickerField
          label="Section Image"
          value={primary.image || ''}
          altText={primary.imageAlt || ''}
          onChange={(url, alt) => update('primarySection', { ...primary, image: url, imageAlt: alt })}
        />
      </section>

      {/* Secondary Section */}
      <section className="cms-card p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">{secondary.heading || secondaryDefaultTitle}</h3>
        <div>
          <label className="cms-label">Section Heading</label>
          <input
            type="text"
            value={secondary.heading || ''}
            onChange={(e) => update('secondarySection', { ...secondary, heading: e.target.value })}
            className="cms-input"
          />
        </div>
        <RichTextEditor
          label="Description"
          value={secondary.description || ''}
          onChange={(html) => update('secondarySection', { ...secondary, description: html })}
        />
        <MediaPickerField
          label="Section Image"
          value={secondary.image || ''}
          altText={secondary.imageAlt || ''}
          onChange={(url, alt) => update('secondarySection', { ...secondary, image: url, imageAlt: alt })}
        />
      </section>

      {/* Product Showcase Items */}
      <section className="cms-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <Package className="w-4 h-4 text-brand-600" />
            Product Content Blocks ({products.length})
          </h3>
          <button
            type="button"
            onClick={() =>
              update('products', [
                ...products,
                { id: makeId('prod'), title: 'New Product', description: '', specs: '', image: '', imageAlt: '' },
              ])
            }
            className="cms-btn-accent text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Product Block
          </button>
        </div>

        <div className="space-y-4">
          {products.map((prod: any, idx: number) => (
            <div key={prod.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-navy-900">{prod.title || `Product #${idx + 1}`}</span>
                <ItemActionButtons
                  onAdd={() => {
                    const next = [...products];
                    next.splice(idx + 1, 0, { id: makeId('prod'), title: 'New Product', description: '', specs: '', image: '', imageAlt: '' });
                    update('products', next);
                  }}
                  onDelete={() => update('products', products.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add product block below"
                  deleteTitle="Delete product block"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="cms-label">Product Title</label>
                  <input
                    type="text"
                    value={prod.title || ''}
                    onChange={(e) => updateProduct(idx, { title: e.target.value })}
                    className="cms-input"
                  />
                </div>
                <div>
                  <label className="cms-label">Specifications</label>
                  <input
                    type="text"
                    value={prod.specs || ''}
                    onChange={(e) => updateProduct(idx, { specs: e.target.value })}
                    className="cms-input text-xs"
                    placeholder="Dimensions | Material | Liner"
                  />
                </div>
              </div>
              <div>
                <label className="cms-label">Product Description</label>
                <textarea
                  rows={2}
                  value={prod.description || ''}
                  onChange={(e) => updateProduct(idx, { description: e.target.value })}
                  className="cms-textarea"
                />
              </div>
              <MediaPickerField
                label="Product Image"
                value={prod.image || ''}
                altText={prod.imageAlt || ''}
                onChange={(url, alt) => updateProduct(idx, { image: url, imageAlt: alt })}
              />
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

// E. Shipbuilding & Marine
export function ShipbuildingMarineEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const deal = content.offshoreDeal || {};
  const barges = content.cargoBarges || {};

  return (
    <div className="space-y-5">
      <section className="cms-card p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
          <Ship className="w-4 h-4 text-brand-600" />
          Overview & Banner
        </h3>
        <RichTextEditor
          label="Introduction"
          value={content.introduction || ''}
          onChange={(html) => update('introduction', html)}
        />
        <RichTextEditor
          label="Division Description"
          value={content.description || ''}
          onChange={(html) => update('description', html)}
        />
        <MediaPickerField
          label="Banner Image"
          value={content.bannerImage || ''}
          altText={content.bannerImageAlt || ''}
          onChange={(url, alt) => onChange({ ...content, bannerImage: url, bannerImageAlt: alt })}
        />
        <MediaPickerField
          label="News / Business Update Image"
          value={content.newsUpdateImage || ''}
          altText={content.newsUpdateImageAlt || ''}
          onChange={(url, alt) => onChange({ ...content, newsUpdateImage: url, newsUpdateImageAlt: alt })}
        />
      </section>

      <section className="cms-card p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">Offshore Logistics Deal Sealed</h3>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_180px] gap-3">
          <div>
            <label className="cms-label">Heading</label>
            <input
              type="text"
              value={deal.heading || ''}
              onChange={(e) => update('offshoreDeal', { ...deal, heading: e.target.value })}
              className="cms-input"
            />
          </div>
          <div>
            <label className="cms-label">Announcement Date</label>
            <input
              type="text"
              value={deal.date || ''}
              onChange={(e) => update('offshoreDeal', { ...deal, date: e.target.value })}
              className="cms-input"
              placeholder="February 2026"
            />
          </div>
        </div>
        <RichTextEditor
          label="Description"
          value={deal.description || ''}
          onChange={(html) => update('offshoreDeal', { ...deal, description: html })}
        />
        <MediaPickerField
          label="Update Image"
          value={deal.image || ''}
          altText={deal.imageAlt || ''}
          onChange={(url, alt) => update('offshoreDeal', { ...deal, image: url, imageAlt: alt })}
        />
      </section>

      <section className="cms-card p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">Six Cargo Barges for Inland Trade</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="cms-label">Heading</label>
            <input
              type="text"
              value={barges.heading || ''}
              onChange={(e) => update('cargoBarges', { ...barges, heading: e.target.value })}
              className="cms-input"
            />
          </div>
          <div>
            <label className="cms-label">Vessel Specifications</label>
            <input
              type="text"
              value={barges.specs || ''}
              onChange={(e) => update('cargoBarges', { ...barges, specs: e.target.value })}
              className="cms-input text-xs"
            />
          </div>
        </div>
        <RichTextEditor
          label="Description"
          value={barges.description || ''}
          onChange={(html) => update('cargoBarges', { ...barges, description: html })}
        />
        <MediaPickerField
          label="Barges Image"
          value={barges.image || ''}
          altText={barges.imageAlt || ''}
          onChange={(url, alt) => update('cargoBarges', { ...barges, image: url, imageAlt: alt })}
        />
      </section>

      <ContentBlocksEditor
        title="Additional Content Blocks"
        blocks={content.contentBlocks || []}
        onChange={(blocks) => update('contentBlocks', blocks)}
      />
    </div>
  );
}

// F. Digital Services
export function DigitalServicesEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const exp = content.digitisationExpands || {};
  const na = content.northAmericaClientBase || {};
  const updates = content.businessUpdates || [];

  const updateItem = (idx: number, patch: Record<string, any>) => {
    const next = [...updates];
    next[idx] = { ...next[idx], ...patch };
    update('businessUpdates', next);
  };

  return (
    <div className="space-y-5">
      <section className="cms-card p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
          <Cpu className="w-4 h-4 text-brand-600" />
          Overview, Banner & Service Description
        </h3>
        <RichTextEditor
          label="Introduction"
          value={content.introduction || ''}
          onChange={(html) => update('introduction', html)}
        />
        <RichTextEditor
          label="Service Description"
          value={content.serviceDescription || ''}
          onChange={(html) => update('serviceDescription', html)}
        />
        <MediaPickerField
          label="Banner Image"
          value={content.bannerImage || ''}
          altText={content.bannerImageAlt || ''}
          onChange={(url, alt) => onChange({ ...content, bannerImage: url, bannerImageAlt: alt })}
        />
      </section>

      <section className="cms-card p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">Digitisation Services Expands</h3>
        <div>
          <label className="cms-label">Heading</label>
          <input
            type="text"
            value={exp.heading || ''}
            onChange={(e) => update('digitisationExpands', { ...exp, heading: e.target.value })}
            className="cms-input"
          />
        </div>
        <RichTextEditor
          label="Description"
          value={exp.description || ''}
          onChange={(html) => update('digitisationExpands', { ...exp, description: html })}
        />
        <MediaPickerField
          label="Service Image"
          value={exp.image || ''}
          altText={exp.imageAlt || ''}
          onChange={(url, alt) => update('digitisationExpands', { ...exp, image: url, imageAlt: alt })}
        />
      </section>

      <section className="cms-card p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">North America Client Base</h3>
        <div>
          <label className="cms-label">Heading</label>
          <input
            type="text"
            value={na.heading || ''}
            onChange={(e) => update('northAmericaClientBase', { ...na, heading: e.target.value })}
            className="cms-input"
          />
        </div>
        <RichTextEditor
          label="Description"
          value={na.description || ''}
          onChange={(html) => update('northAmericaClientBase', { ...na, description: html })}
        />
        <MediaPickerField
          label="North America Expansion Image"
          value={na.image || ''}
          altText={na.imageAlt || ''}
          onChange={(url, alt) => update('northAmericaClientBase', { ...na, image: url, imageAlt: alt })}
        />
      </section>

      {/* Business Updates */}
      <section className="cms-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Business Updates ({updates.length})</h3>
          <button
            type="button"
            onClick={() =>
              update('businessUpdates', [
                ...updates,
                { id: makeId('dig'), date: '2026', title: 'New Update', description: '', image: '', imageAlt: '' },
              ])
            }
            className="cms-btn-accent text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Business Update
          </button>
        </div>

        <div className="space-y-4">
          {updates.map((u: any, idx: number) => (
            <div key={u.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-navy-900">{u.title || `Update #${idx + 1}`}</span>
                <ItemActionButtons
                  onAdd={() => {
                    const next = [...updates];
                    next.splice(idx + 1, 0, { id: makeId('dig'), date: '2026', title: 'New Update', description: '', image: '', imageAlt: '' });
                    update('businessUpdates', next);
                  }}
                  onDelete={() => update('businessUpdates', updates.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add business update below"
                  deleteTitle="Delete business update"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_180px] gap-3">
                <div>
                  <label className="cms-label">Update Title</label>
                  <input type="text" value={u.title || ''} onChange={(e) => updateItem(idx, { title: e.target.value })} className="cms-input" />
                </div>
                <div>
                  <label className="cms-label">Date</label>
                  <input type="text" value={u.date || ''} onChange={(e) => updateItem(idx, { date: e.target.value })} className="cms-input" />
                </div>
              </div>
              <div>
                <label className="cms-label">Description</label>
                <textarea rows={2} value={u.description || ''} onChange={(e) => updateItem(idx, { description: e.target.value })} className="cms-textarea" />
              </div>
              <MediaPickerField
                label="Update Image"
                value={u.image || ''}
                altText={u.imageAlt || ''}
                onChange={(url, alt) => updateItem(idx, { image: url, imageAlt: alt })}
              />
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
