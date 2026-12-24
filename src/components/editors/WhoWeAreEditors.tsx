import React from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, Award, Users, History, Star } from 'lucide-react';
import { makeId } from '../../types/cms';
import { RichTextEditor } from '../RichTextEditor';
import { MediaPickerField } from '../MediaPickerField';
import { ContentBlocksEditor, ItemActionButtons } from '../ContentBlocksEditor';

interface EditorProps {
  content: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
}

// A. About Us
export function AboutUsEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const impact = content.drivingIndustrialImpact || {};
  const core = content.coreValues || { values: [] };
  const precision = content.precisionEngineering || { highlights: [] };

  const valuesList = core.values || [];
  const highlightsList = precision.highlights || [];

  return (
    <div className="space-y-5">
      {/* Introduction / Hero Description */}
      <section className="cms-card p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">Introduction / Hero Description</h3>
        <RichTextEditor
          value={content.heroDescription || ''}
          onChange={(html) => update('heroDescription', html)}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="cms-label">CTA Text</label>
            <input
              type="text"
              value={content.primaryCtaText || ''}
              onChange={(e) => update('primaryCtaText', e.target.value)}
              className="cms-input"
              placeholder="Explore Our Businesses"
            />
          </div>
          <div>
            <label className="cms-label">CTA URL</label>
            <input
              type="text"
              value={content.primaryCtaUrl || ''}
              onChange={(e) => update('primaryCtaUrl', e.target.value)}
              className="cms-input font-mono text-xs"
              placeholder="/our-businesses/overview"
            />
          </div>
        </div>
      </section>

      {/* Driving Industrial Impact */}
      <section className="cms-card p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">Driving Industrial Impact</h3>
        <div>
          <label className="cms-label">Section Heading</label>
          <input
            type="text"
            value={impact.heading || ''}
            onChange={(e) => update('drivingIndustrialImpact', { ...impact, heading: e.target.value })}
            className="cms-input"
          />
        </div>
        <RichTextEditor
          label="Section Description"
          value={impact.description || ''}
          onChange={(html) => update('drivingIndustrialImpact', { ...impact, description: html })}
        />
        <MediaPickerField
          label="Section Image"
          value={impact.image || ''}
          altText={impact.imageAlt || ''}
          onChange={(url, alt) => update('drivingIndustrialImpact', { ...impact, image: url, imageAlt: alt })}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="cms-label">CTA Text</label>
            <input
              type="text"
              value={impact.ctaText || ''}
              onChange={(e) => update('drivingIndustrialImpact', { ...impact, ctaText: e.target.value })}
              className="cms-input"
            />
          </div>
          <div>
            <label className="cms-label">CTA URL</label>
            <input
              type="text"
              value={impact.ctaUrl || ''}
              onChange={(e) => update('drivingIndustrialImpact', { ...impact, ctaUrl: e.target.value })}
              className="cms-input font-mono text-xs"
            />
          </div>
        </div>
      </section>

      {/* Our Core Values */}
      <section className="cms-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Our Core Values</h3>
          <button
            type="button"
            onClick={() =>
              update('coreValues', {
                ...core,
                values: [...valuesList, { id: makeId('val'), title: 'New Core Value', description: '' }],
              })
            }
            className="cms-btn-secondary text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Value
          </button>
        </div>
        <div>
          <label className="cms-label">Section Heading</label>
          <input
            type="text"
            value={core.heading || ''}
            onChange={(e) => update('coreValues', { ...core, heading: e.target.value })}
            className="cms-input"
          />
        </div>
        <RichTextEditor
          label="Section Description"
          value={core.description || ''}
          onChange={(html) => update('coreValues', { ...core, description: html })}
        />
        <MediaPickerField
          label="Core Values Image"
          value={core.image || ''}
          altText={core.imageAlt || ''}
          onChange={(url, alt) => update('coreValues', { ...core, image: url, imageAlt: alt })}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          {valuesList.map((v: any, idx: number) => (
            <div key={v.id || idx} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-500 uppercase">Value #{idx + 1}</span>
                <ItemActionButtons
                  onAdd={() => {
                    const next = [...valuesList];
                    next.splice(idx + 1, 0, { id: makeId('val'), title: 'New Core Value', description: '' });
                    update('coreValues', { ...core, values: next });
                  }}
                  onDelete={() => update('coreValues', { ...core, values: valuesList.filter((_: any, i: number) => i !== idx) })}
                  addTitle="Add value"
                  deleteTitle="Delete value"
                />
              </div>
              <input
                type="text"
                value={v.title}
                onChange={(e) => {
                  const next = [...valuesList];
                  next[idx] = { ...v, title: e.target.value };
                  update('coreValues', { ...core, values: next });
                }}
                placeholder="Value title"
                className="cms-input text-xs py-1.5"
              />
              <textarea
                rows={2}
                value={v.description}
                onChange={(e) => {
                  const next = [...valuesList];
                  next[idx] = { ...v, description: e.target.value };
                  update('coreValues', { ...core, values: next });
                }}
                placeholder="Short description..."
                className="cms-textarea text-xs py-1.5"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Precision Engineering, Global Impact */}
      <section className="cms-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Precision Engineering, Global Impact</h3>
          <button
            type="button"
            onClick={() =>
              update('precisionEngineering', {
                ...precision,
                highlights: [...highlightsList, { id: makeId('hl'), metric: '100%', label: 'New Metric' }],
              })
            }
            className="cms-btn-secondary text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Metric
          </button>
        </div>
        <div>
          <label className="cms-label">Section Heading</label>
          <input
            type="text"
            value={precision.heading || ''}
            onChange={(e) => update('precisionEngineering', { ...precision, heading: e.target.value })}
            className="cms-input"
          />
        </div>
        <RichTextEditor
          label="Section Description"
          value={precision.description || ''}
          onChange={(html) => update('precisionEngineering', { ...precision, description: html })}
        />
        <MediaPickerField
          label="Section Image"
          value={precision.image || ''}
          altText={precision.imageAlt || ''}
          onChange={(url, alt) => update('precisionEngineering', { ...precision, image: url, imageAlt: alt })}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {highlightsList.map((hl: any, idx: number) => (
            <div key={hl.id || idx} className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">#{idx + 1}</span>
                <ItemActionButtons
                  onAdd={() => {
                    const next = [...highlightsList];
                    next.splice(idx + 1, 0, { id: makeId('hl'), metric: '0+', label: 'New Metric' });
                    update('precisionEngineering', { ...precision, highlights: next });
                  }}
                  onDelete={() =>
                    update('precisionEngineering', {
                      ...precision,
                      highlights: highlightsList.filter((_: any, i: number) => i !== idx),
                    })
                  }
                  addTitle="Add metric"
                  deleteTitle="Delete metric"
                />
              </div>
              <input
                type="text"
                value={hl.metric}
                onChange={(e) => {
                  const next = [...highlightsList];
                  next[idx] = { ...hl, metric: e.target.value };
                  update('precisionEngineering', { ...precision, highlights: next });
                }}
                className="cms-input text-sm font-bold py-1"
                placeholder="30+"
              />
              <input
                type="text"
                value={hl.label}
                onChange={(e) => {
                  const next = [...highlightsList];
                  next[idx] = { ...hl, label: e.target.value };
                  update('precisionEngineering', { ...precision, highlights: next });
                }}
                className="cms-input text-xs py-1"
                placeholder="Label"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Repeatable Content Blocks */}
      <ContentBlocksEditor
        title="Content Blocks"
        blocks={content.contentBlocks || []}
        onChange={(blocks) => update('contentBlocks', blocks)}
      />
    </div>
  );
}

// B. Our Journey & History
export function JourneyHistoryEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const humble = content.humbleBeginnings || {};
  const roadmap = content.roadmapSection || {};
  const intro = content.companyIntro || {};
  const timeline = content.timelineEntries || [];

  const updateTimeline = (idx: number, patch: Record<string, any>) => {
    const next = [...timeline];
    next[idx] = { ...next[idx], ...patch };
    update('timelineEntries', next);
  };

  const moveTimeline = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= timeline.length) return;
    const next = [...timeline];
    [next[idx], next[target]] = [next[target], next[idx]];
    update('timelineEntries', next);
  };

  return (
    <div className="space-y-5">
      <section className="cms-card p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">Humble Beginnings, Extraordinary Vision</h3>
        <div>
          <label className="cms-label">Section Heading</label>
          <input
            type="text"
            value={humble.heading || ''}
            onChange={(e) => update('humbleBeginnings', { ...humble, heading: e.target.value })}
            className="cms-input"
          />
        </div>
        <RichTextEditor
          label="Description"
          value={humble.description || ''}
          onChange={(html) => update('humbleBeginnings', { ...humble, description: html })}
        />
        <MediaPickerField
          label="Hero / Heritage Image"
          value={humble.image || ''}
          altText={humble.imageAlt || ''}
          onChange={(url, alt) => update('humbleBeginnings', { ...humble, image: url, imageAlt: alt })}
        />
      </section>

      <section className="cms-card p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">Chronological Roadmap of Excellence</h3>
        <div>
          <label className="cms-label">Roadmap Heading</label>
          <input
            type="text"
            value={roadmap.heading || ''}
            onChange={(e) => update('roadmapSection', { ...roadmap, heading: e.target.value })}
            className="cms-input"
          />
        </div>
        <RichTextEditor
          label="Roadmap Introduction"
          value={roadmap.description || ''}
          onChange={(html) => update('roadmapSection', { ...roadmap, description: html })}
        />
      </section>

      <section className="cms-card p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">BKM Industries Limited — Historical Introduction</h3>
        <div>
          <label className="cms-label">Heading</label>
          <input
            type="text"
            value={intro.heading || ''}
            onChange={(e) => update('companyIntro', { ...intro, heading: e.target.value })}
            className="cms-input"
          />
        </div>
        <RichTextEditor
          label="Historical Introduction"
          value={intro.historicalIntroduction || ''}
          onChange={(html) => update('companyIntro', { ...intro, historicalIntroduction: html })}
        />
        <MediaPickerField
          label="Company Heritage Image"
          value={intro.image || ''}
          altText={intro.imageAlt || ''}
          onChange={(url, alt) => update('companyIntro', { ...intro, image: url, imageAlt: alt })}
        />
      </section>

      {/* Timeline Entries */}
      <section className="cms-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <History className="w-4 h-4 text-brand-600" />
              Timeline Entries ({timeline.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Add, edit, reorder, and delete historical milestones.</p>
          </div>
          <button
            type="button"
            onClick={() =>
              update('timelineEntries', [
                ...timeline,
                { id: makeId('tl'), year: '2026', heading: 'New Milestone', description: '', image: '', imageAlt: '' },
              ])
            }
            className="cms-btn-accent text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Timeline Entry
          </button>
        </div>

        <div className="space-y-4">
          {timeline.map((entry: any, idx: number) => (
            <div key={entry.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-navy-900">
                  Milestone #{idx + 1} — {entry.year || 'Year'}
                </span>
                <ItemActionButtons
                  onMoveUp={() => moveTimeline(idx, -1)}
                  onMoveDown={() => moveTimeline(idx, 1)}
                  disableMoveUp={idx === 0}
                  disableMoveDown={idx === timeline.length - 1}
                  onAdd={() => {
                    const next = [...timeline];
                    next.splice(idx + 1, 0, { id: makeId('tl'), year: '2026', heading: 'New Milestone', description: '', image: '', imageAlt: '' });
                    update('timelineEntries', next);
                  }}
                  onDelete={() => update('timelineEntries', timeline.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add milestone below"
                  deleteTitle="Delete milestone"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-3">
                <div>
                  <label className="cms-label">Timeline Year / Date</label>
                  <input
                    type="text"
                    value={entry.year || ''}
                    onChange={(e) => updateTimeline(idx, { year: e.target.value })}
                    className="cms-input font-semibold"
                    placeholder="e.g. 1995"
                  />
                </div>
                <div>
                  <label className="cms-label">Timeline Heading</label>
                  <input
                    type="text"
                    value={entry.heading || ''}
                    onChange={(e) => updateTimeline(idx, { heading: e.target.value })}
                    className="cms-input"
                  />
                </div>
              </div>

              <div>
                <label className="cms-label">Timeline Description</label>
                <textarea
                  rows={3}
                  value={entry.description || ''}
                  onChange={(e) => updateTimeline(idx, { description: e.target.value })}
                  className="cms-textarea"
                />
              </div>

              <MediaPickerField
                label="Timeline Image"
                value={entry.image || ''}
                altText={entry.imageAlt || ''}
                onChange={(url, alt) => updateTimeline(idx, { image: url, imageAlt: alt })}
              />
            </div>
          ))}
        </div>
      </section>

      <ContentBlocksEditor
        title="Additional Content Sections"
        blocks={content.additionalSections || []}
        onChange={(blocks) => update('additionalSections', blocks)}
      />
    </div>
  );
}

// C. Leadership
export function LeadershipEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const members = content.members || [];
  const gov = content.governanceFramework || { tiers: [] };
  const tiers = gov.tiers || [];

  const updateMember = (idx: number, patch: Record<string, any>) => {
    const next = [...members];
    next[idx] = { ...next[idx], ...patch };
    update('members', next);
  };

  const moveMember = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= members.length) return;
    const next = [...members];
    [next[idx], next[target]] = [next[target], next[idx]];
    update('members', next);
  };

  return (
    <div className="space-y-5">
      <section className="cms-card p-5 space-y-4">
        <RichTextEditor
          label="Introduction"
          value={content.introduction || ''}
          onChange={(html) => update('introduction', html)}
        />
        <div>
          <label className="cms-label">Team Section Heading</label>
          <input
            type="text"
            value={content.teamHeading || ''}
            onChange={(e) => update('teamHeading', e.target.value)}
            className="cms-input"
            placeholder="Our Leadership Team"
          />
        </div>
      </section>

      {/* Leadership Team Records */}
      <section className="cms-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-brand-600" />
              Our Leadership Team ({members.length} Member Records)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Each leadership member is managed as a separate editable content record.</p>
          </div>
          <button
            type="button"
            onClick={() =>
              update('members', [
                ...members,
                {
                  id: makeId('ld'),
                  name: 'New Executive',
                  designation: '',
                  department: 'Executive Board',
                  biography: '',
                  profileImage: '',
                  imageAlt: '',
                  profileUrl: '',
                },
              ])
            }
            className="cms-btn-accent text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Leadership Member
          </button>
        </div>

        <div className="space-y-4">
          {members.map((m: any, idx: number) => (
            <div key={m.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3.5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-navy-900">
                  {m.name || `Member #${idx + 1}`} {m.designation ? `· ${m.designation}` : ''}
                </span>
                <ItemActionButtons
                  onMoveUp={() => moveMember(idx, -1)}
                  onMoveDown={() => moveMember(idx, 1)}
                  disableMoveUp={idx === 0}
                  disableMoveDown={idx === members.length - 1}
                  onAdd={() => {
                    const next = [...members];
                    next.splice(idx + 1, 0, {
                      id: makeId('ld'),
                      name: 'New Executive',
                      designation: '',
                      department: 'Executive Board',
                      biography: '',
                      profileImage: '',
                      imageAlt: '',
                      profileUrl: '',
                    });
                    update('members', next);
                  }}
                  onDelete={() => update('members', members.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add member below"
                  deleteTitle="Delete member"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="cms-label">Leadership Member Name</label>
                  <input
                    type="text"
                    value={m.name || ''}
                    onChange={(e) => updateMember(idx, { name: e.target.value })}
                    className="cms-input"
                  />
                </div>
                <div>
                  <label className="cms-label">Designation</label>
                  <input
                    type="text"
                    value={m.designation || ''}
                    onChange={(e) => updateMember(idx, { designation: e.target.value })}
                    className="cms-input"
                  />
                </div>
                <div>
                  <label className="cms-label">LinkedIn / Profile Link</label>
                  <input
                    type="url"
                    value={m.profileUrl || ''}
                    onChange={(e) => updateMember(idx, { profileUrl: e.target.value })}
                    className="cms-input font-mono text-xs"
                    placeholder="https://www.linkedin.com/in/..."
                  />
                </div>
              </div>

              <div>
                <label className="cms-label">Biography</label>
                <textarea
                  rows={3}
                  value={m.biography || ''}
                  onChange={(e) => updateMember(idx, { biography: e.target.value })}
                  className="cms-textarea"
                />
              </div>

              <MediaPickerField
                label="Profile Image"
                value={m.profileImage || ''}
                altText={m.imageAlt || ''}
                onChange={(url, alt) => updateMember(idx, { profileImage: url, imageAlt: alt })}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Three-Tier Governance Framework */}
      <section className="cms-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Three-Tier Governance Framework</h3>
          <button
            type="button"
            onClick={() =>
              update('governanceFramework', {
                ...gov,
                tiers: [...tiers, { id: makeId('t'), tier: `Tier ${tiers.length + 1}`, title: '', description: '' }],
              })
            }
            className="cms-btn-secondary text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Tier
          </button>
        </div>

        <div>
          <label className="cms-label">Framework Heading</label>
          <input
            type="text"
            value={gov.heading || ''}
            onChange={(e) => update('governanceFramework', { ...gov, heading: e.target.value })}
            className="cms-input"
          />
        </div>

        <RichTextEditor
          label="Governance Description"
          value={gov.description || ''}
          onChange={(html) => update('governanceFramework', { ...gov, description: html })}
        />

        <MediaPickerField
          label="Governance Image"
          value={gov.image || ''}
          altText={gov.imageAlt || ''}
          onChange={(url, alt) => update('governanceFramework', { ...gov, image: url, imageAlt: alt })}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {tiers.map((tier: any, idx: number) => (
            <div key={tier.id || idx} className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase text-slate-400">Tier #{idx + 1}</span>
                <ItemActionButtons
                  onAdd={() => {
                    const next = [...tiers];
                    next.splice(idx + 1, 0, { id: makeId('t'), tier: `Tier ${tiers.length + 1}`, title: '', description: '' });
                    update('governanceFramework', { ...gov, tiers: next });
                  }}
                  onDelete={() =>
                    update('governanceFramework', {
                      ...gov,
                      tiers: tiers.filter((_: any, i: number) => i !== idx),
                    })
                  }
                  addTitle="Add governance tier"
                  deleteTitle="Delete tier"
                />
              </div>
              <input
                type="text"
                value={tier.tier}
                onChange={(e) => {
                  const next = [...tiers];
                  next[idx] = { ...tier, tier: e.target.value };
                  update('governanceFramework', { ...gov, tiers: next });
                }}
                className="cms-input text-[11px] font-bold uppercase py-1"
                placeholder="Tier 1"
              />
              <input
                type="text"
                value={tier.title}
                onChange={(e) => {
                  const next = [...tiers];
                  next[idx] = { ...tier, title: e.target.value };
                  update('governanceFramework', { ...gov, tiers: next });
                }}
                className="cms-input text-xs font-semibold py-1.5"
                placeholder="Tier Title"
              />
              <textarea
                rows={3}
                value={tier.description}
                onChange={(e) => {
                  const next = [...tiers];
                  next[idx] = { ...tier, description: e.target.value };
                  update('governanceFramework', { ...gov, tiers: next });
                }}
                className="cms-textarea text-xs py-1.5"
              />
            </div>
          ))}
        </div>
      </section>

      <ContentBlocksEditor
        title="Additional Content Sections"
        blocks={content.additionalSections || []}
        onChange={(blocks) => update('additionalSections', blocks)}
      />
    </div>
  );
}

// D. Awards & Recognition
export function AwardsRecognitionEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const awards = content.awards || [];

  const updateAward = (idx: number, patch: Record<string, any>) => {
    const next = [...awards];
    next[idx] = { ...next[idx], ...patch };
    update('awards', next);
  };

  const moveAward = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= awards.length) return;
    const next = [...awards];
    [next[idx], next[target]] = [next[target], next[idx]];
    update('awards', next);
  };

  return (
    <div className="space-y-5">
      <section className="cms-card p-5 space-y-4">
        <RichTextEditor
          label="Introduction"
          value={content.introduction || ''}
          onChange={(html) => update('introduction', html)}
        />
        <div>
          <label className="cms-label">Operational & Engineering Excellence — Heading</label>
          <input
            type="text"
            value={content.excellenceHeading || ''}
            onChange={(e) => update('excellenceHeading', e.target.value)}
            className="cms-input"
          />
        </div>
        <RichTextEditor
          label="Operational & Engineering Excellence — Description"
          value={content.excellenceDescription || ''}
          onChange={(html) => update('excellenceDescription', html)}
        />
      </section>

      <section className="cms-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" />
              Award Entries & Certifications ({awards.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Includes National Packaging Quality Excellence Award, 5-Star Green Factory Certification, and custom awards.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              update('awards', [
                ...awards,
                {
                  id: makeId('aw'),
                  name: 'New Award / Certification',
                  year: '2026',
                  issuer: '',
                  category: 'Quality & Engineering',
                  description: '',
                  image: '',
                  imageAlt: '',
                  featured: false,
                },
              ])
            }
            className="cms-btn-accent text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Award Entry
          </button>
        </div>

        <div className="space-y-4">
          {awards.map((aw: any, idx: number) => (
            <div key={aw.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3.5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-navy-900">{aw.name || `Award #${idx + 1}`}</span>
                  {aw.featured && (
                    <span className="cms-badge bg-amber-50 text-amber-700 border border-amber-200 text-[10px]">
                      <Star className="w-2.5 h-2.5 fill-amber-500" /> Featured
                    </span>
                  )}
                </div>
                <ItemActionButtons
                  onMoveUp={() => moveAward(idx, -1)}
                  onMoveDown={() => moveAward(idx, 1)}
                  disableMoveUp={idx === 0}
                  disableMoveDown={idx === awards.length - 1}
                  onAdd={() => {
                    const next = [...awards];
                    next.splice(idx + 1, 0, {
                      id: makeId('aw'),
                      name: 'New Award / Certification',
                      year: '2026',
                      issuer: '',
                      category: 'Quality & Engineering',
                      description: '',
                      image: '',
                      imageAlt: '',
                      featured: false,
                    });
                    update('awards', next);
                  }}
                  onDelete={() => update('awards', awards.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add award entry below"
                  deleteTitle="Delete award entry"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[1fr_110px_200px] gap-3">
                <div>
                  <label className="cms-label">Award Name</label>
                  <input
                    type="text"
                    value={aw.name || ''}
                    onChange={(e) => updateAward(idx, { name: e.target.value })}
                    className="cms-input"
                  />
                </div>
                <div>
                  <label className="cms-label">Award Year</label>
                  <input
                    type="text"
                    value={aw.year || ''}
                    onChange={(e) => updateAward(idx, { year: e.target.value })}
                    className="cms-input"
                    placeholder="2025"
                  />
                </div>
                <div>
                  <label className="cms-label">Category</label>
                  <input
                    type="text"
                    value={aw.category || ''}
                    onChange={(e) => updateAward(idx, { category: e.target.value })}
                    className="cms-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 items-end">
                <div>
                  <label className="cms-label">Issuing Organization</label>
                  <input
                    type="text"
                    value={aw.issuer || ''}
                    onChange={(e) => updateAward(idx, { issuer: e.target.value })}
                    className="cms-input"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 pb-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(aw.featured)}
                    onChange={(e) => updateAward(idx, { featured: e.target.checked })}
                    className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                  Highlight as Featured Award
                </label>
              </div>

              <div>
                <label className="cms-label">Award Description</label>
                <textarea
                  rows={3}
                  value={aw.description || ''}
                  onChange={(e) => updateAward(idx, { description: e.target.value })}
                  className="cms-textarea"
                />
              </div>

              <MediaPickerField
                label="Award Image / Certificate"
                value={aw.image || ''}
                altText={aw.imageAlt || ''}
                onChange={(url, alt) => updateAward(idx, { image: url, imageAlt: alt })}
              />
            </div>
          ))}
        </div>
      </section>

      <ContentBlocksEditor
        title="Additional Content Sections"
        blocks={content.additionalSections || []}
        onChange={(blocks) => update('additionalSections', blocks)}
      />
    </div>
  );
}
