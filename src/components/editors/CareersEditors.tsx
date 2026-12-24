import React from 'react';
import { Briefcase, Users, Plus, MapPin } from 'lucide-react';
import { makeId } from '../../types/cms';
import { RichTextEditor } from '../RichTextEditor';
import { MediaPickerField } from '../MediaPickerField';
import { ContentBlocksEditor, ItemActionButtons } from '../ContentBlocksEditor';

interface EditorProps {
  content: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
}

// A. Careers & Culture Overview
export function CareersOverviewEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const benefits = content.benefits || [];
  const testimonials = content.testimonials || [];

  return (
    <div className="space-y-5">
      <section className="cms-card p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Users className="w-4 h-4 text-amber-600" />
          Careers Introduction & HR Contact
        </h3>
        <RichTextEditor value={content.introduction || ''} onChange={(html) => update('introduction', html)} />
        <MediaPickerField
          label="Careers Hero Banner"
          value={content.bannerImage || ''}
          altText={content.bannerImageAlt || ''}
          onChange={(url, alt) => onChange({ ...content, bannerImage: url, bannerImageAlt: alt })}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="cms-label">Primary CTA Text</label>
            <input type="text" value={content.primaryCtaText || ''} onChange={(e) => update('primaryCtaText', e.target.value)} className="cms-input" />
          </div>
          <div>
            <label className="cms-label">Primary CTA URL</label>
            <input type="text" value={content.primaryCtaUrl || ''} onChange={(e) => update('primaryCtaUrl', e.target.value)} className="cms-input font-mono text-xs" />
          </div>
          <div>
            <label className="cms-label">HR Recruitment Email</label>
            <input type="email" value={content.hrEmail || ''} onChange={(e) => update('hrEmail', e.target.value)} className="cms-input" />
          </div>
          <div>
            <label className="cms-label">HR Phone</label>
            <input type="text" value={content.hrPhone || ''} onChange={(e) => update('hrPhone', e.target.value)} className="cms-input" />
          </div>
        </div>
      </section>

      <section className="cms-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <input
            type="text"
            value={content.whyJoinHeading || 'Why Build Your Career Here'}
            onChange={(e) => update('whyJoinHeading', e.target.value)}
            className="cms-input font-bold text-sm py-1.5 max-w-sm"
          />
          <button
            type="button"
            onClick={() => update('benefits', [...benefits, { id: makeId('ben'), title: 'New Benefit', description: '' }])}
            className="cms-btn-accent text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Benefit
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {benefits.map((b: any, idx: number) => (
            <div key={b.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase text-slate-400">Benefit #{idx + 1}</span>
                <ItemActionButtons
                  onAdd={() => {
                    const next = [...benefits];
                    next.splice(idx + 1, 0, { id: makeId('ben'), title: 'New Benefit', description: '' });
                    update('benefits', next);
                  }}
                  onDelete={() => update('benefits', benefits.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add benefit below"
                  deleteTitle="Delete benefit"
                />
              </div>
              <input
                type="text"
                value={b.title || ''}
                onChange={(e) => {
                  const next = [...benefits];
                  next[idx] = { ...b, title: e.target.value };
                  update('benefits', next);
                }}
                className="cms-input text-xs font-semibold"
                placeholder="Benefit title"
              />
              <textarea
                rows={2}
                value={b.description || ''}
                onChange={(e) => {
                  const next = [...benefits];
                  next[idx] = { ...b, description: e.target.value };
                  update('benefits', next);
                }}
                className="cms-textarea text-xs"
                placeholder="Benefit description"
              />
            </div>
          ))}
        </div>
      </section>

      <section className="cms-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Employee Stories & Testimonials ({testimonials.length})</h3>
          <button
            type="button"
            onClick={() => update('testimonials', [...testimonials, { id: makeId('tm'), name: '', role: '', quote: '', image: '', imageAlt: '' }])}
            className="cms-btn-secondary text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Story
          </button>
        </div>
        <div className="space-y-4">
          {testimonials.map((t: any, idx: number) => (
            <div key={t.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-navy-900">{t.name || `Employee #${idx + 1}`}</span>
                <ItemActionButtons
                  onAdd={() => {
                    const next = [...testimonials];
                    next.splice(idx + 1, 0, { id: makeId('tm'), name: '', role: '', quote: '', image: '', imageAlt: '' });
                    update('testimonials', next);
                  }}
                  onDelete={() => update('testimonials', testimonials.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add story below"
                  deleteTitle="Delete story"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={t.name || ''}
                  onChange={(e) => {
                    const next = [...testimonials];
                    next[idx] = { ...t, name: e.target.value };
                    update('testimonials', next);
                  }}
                  className="cms-input"
                  placeholder="Employee Name"
                />
                <input
                  type="text"
                  value={t.role || ''}
                  onChange={(e) => {
                    const next = [...testimonials];
                    next[idx] = { ...t, role: e.target.value };
                    update('testimonials', next);
                  }}
                  className="cms-input"
                  placeholder="Role & Plant Location"
                />
              </div>
              <textarea
                rows={2}
                value={t.quote || ''}
                onChange={(e) => {
                  const next = [...testimonials];
                  next[idx] = { ...t, quote: e.target.value };
                  update('testimonials', next);
                }}
                className="cms-textarea"
                placeholder="Employee quote..."
              />
              <MediaPickerField
                label="Employee Photo"
                value={t.image || ''}
                altText={t.imageAlt || ''}
                onChange={(url, alt) => {
                  const next = [...testimonials];
                  next[idx] = { ...t, image: url, imageAlt: alt };
                  update('testimonials', next);
                }}
              />
            </div>
          ))}
        </div>
      </section>

      <ContentBlocksEditor title="Additional Culture Sections" blocks={content.contentBlocks || []} onChange={(b) => update('contentBlocks', b)} />
    </div>
  );
}

// B. Open Positions / Job Board Manager
export function OpenPositionsEditor({ content, onChange }: EditorProps) {
  const update = (key: string, val: any) => onChange({ ...content, [key]: val });
  const jobs = content.jobs || [];

  const updateJob = (idx: number, patch: Record<string, any>) => {
    const next = [...jobs];
    next[idx] = { ...next[idx], ...patch };
    update('jobs', next);
  };

  const moveJob = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= jobs.length) return;
    const next = [...jobs];
    [next[idx], next[target]] = [next[target], next[idx]];
    update('jobs', next);
  };

  const newJob = () => ({
    id: makeId('job'),
    title: 'New Job Opening',
    department: 'Manufacturing & Operations',
    location: 'Kolkata / Silvassa',
    employmentType: 'Full-Time',
    experience: '2–5 Years',
    compensation: 'Competitive',
    status: 'open',
    postedDate: new Date().toISOString().slice(0, 10),
    description: '',
    requirements: '',
    applyUrl: `mailto:${content.generalApplyEmail || 'careers@bkmindustries.in'}`,
  });

  const openCount = jobs.filter((j: any) => j.status === 'open').length;

  return (
    <div className="space-y-5">
      <section className="cms-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-amber-600" />
            Job Board Overview
          </h3>
          <span className="cms-badge bg-emerald-50 text-emerald-700 border border-emerald-200">
            {openCount} Open / {jobs.length} Total Roles
          </span>
        </div>
        <RichTextEditor value={content.introduction || ''} onChange={(html) => update('introduction', html)} />
        <div>
          <label className="cms-label">General Application Email (Fallback CV Inbox)</label>
          <input
            type="email"
            value={content.generalApplyEmail || ''}
            onChange={(e) => update('generalApplyEmail', e.target.value)}
            className="cms-input max-w-md"
          />
        </div>
      </section>

      <section className="cms-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Open Positions & Job Listings ({jobs.length})</h3>
            <p className="text-xs text-slate-500 mt-0.5">Add, edit, reorder, pause, or close live corporate job openings.</p>
          </div>
          <button type="button" onClick={() => update('jobs', [newJob(), ...jobs])} className="cms-btn-accent text-xs py-1.5">
            <Plus className="w-3.5 h-3.5" /> Post New Job
          </button>
        </div>

        <div className="space-y-4">
          {jobs.map((job: any, idx: number) => (
            <div key={job.id || idx} className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs font-bold text-navy-900 truncate">{job.title || `Role #${idx + 1}`}</span>
                  <span
                    className={`cms-badge uppercase text-[10px] ${
                      job.status === 'open'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : job.status === 'paused'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {job.status || 'open'}
                  </span>
                </div>
                <ItemActionButtons
                  onMoveUp={() => moveJob(idx, -1)}
                  onMoveDown={() => moveJob(idx, 1)}
                  disableMoveUp={idx === 0}
                  disableMoveDown={idx === jobs.length - 1}
                  onAdd={() => {
                    const next = [...jobs];
                    next.splice(idx + 1, 0, newJob());
                    update('jobs', next);
                  }}
                  onDelete={() => update('jobs', jobs.filter((_: any, i: number) => i !== idx))}
                  addTitle="Add job listing below"
                  deleteTitle="Delete job listing"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[1fr_200px_130px] gap-3">
                <div>
                  <label className="cms-label">Job Title</label>
                  <input type="text" value={job.title || ''} onChange={(e) => updateJob(idx, { title: e.target.value })} className="cms-input font-semibold" />
                </div>
                <div>
                  <label className="cms-label">Department</label>
                  <input type="text" value={job.department || ''} onChange={(e) => updateJob(idx, { department: e.target.value })} className="cms-input" />
                </div>
                <div>
                  <label className="cms-label">Status</label>
                  <select value={job.status || 'open'} onChange={(e) => updateJob(idx, { status: e.target.value })} className="cms-input">
                    <option value="open">Open</option>
                    <option value="paused">Paused</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="cms-label flex items-center gap-1"><MapPin className="w-3 h-3" /> Location</label>
                  <input type="text" value={job.location || ''} onChange={(e) => updateJob(idx, { location: e.target.value })} className="cms-input text-xs" />
                </div>
                <div>
                  <label className="cms-label">Employment Type</label>
                  <select value={job.employmentType || 'Full-Time'} onChange={(e) => updateJob(idx, { employmentType: e.target.value })} className="cms-input text-xs">
                    <option>Full-Time</option>
                    <option>Part-Time</option>
                    <option>Contract</option>
                    <option>Internship</option>
                  </select>
                </div>
                <div>
                  <label className="cms-label">Experience</label>
                  <input type="text" value={job.experience || ''} onChange={(e) => updateJob(idx, { experience: e.target.value })} className="cms-input text-xs" />
                </div>
                <div>
                  <label className="cms-label">Posted Date</label>
                  <input type="date" value={job.postedDate || ''} onChange={(e) => updateJob(idx, { postedDate: e.target.value })} className="cms-input text-xs" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="cms-label">Compensation / CTC Band (Optional)</label>
                  <input type="text" value={job.compensation || ''} onChange={(e) => updateJob(idx, { compensation: e.target.value })} className="cms-input text-xs" />
                </div>
                <div>
                  <label className="cms-label">Apply URL / mailto Link</label>
                  <input type="text" value={job.applyUrl || ''} onChange={(e) => updateJob(idx, { applyUrl: e.target.value })} className="cms-input font-mono text-xs" />
                </div>
              </div>

              <div>
                <label className="cms-label">Role Description</label>
                <textarea rows={2} value={job.description || ''} onChange={(e) => updateJob(idx, { description: e.target.value })} className="cms-textarea text-xs" />
              </div>
              <div>
                <label className="cms-label">Key Requirements</label>
                <textarea rows={2} value={job.requirements || ''} onChange={(e) => updateJob(idx, { requirements: e.target.value })} className="cms-textarea text-xs" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
