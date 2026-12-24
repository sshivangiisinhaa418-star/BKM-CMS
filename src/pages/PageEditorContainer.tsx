import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Loader2, AlertCircle, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { makeId, type CmsPage, type PageStatus } from '../types/cms';
import { PageEditorLayout } from '../components/PageEditorLayout';
import { RevisionHistoryModal } from '../components/RevisionHistoryModal';
import { RichTextEditor } from '../components/RichTextEditor';
import { ContentBlocksEditor } from '../components/ContentBlocksEditor';
import { useToast } from '../components/Toast';
import {
  AboutUsEditor,
  JourneyHistoryEditor,
  LeadershipEditor,
  AwardsRecognitionEditor,
} from '../components/editors/WhoWeAreEditors';
import {
  BusinessesOverviewEditor,
  ProductVerticalEditor,
  ShipbuildingMarineEditor,
  DigitalServicesEditor,
} from '../components/editors/OurBusinessesEditors';
import {
  InvestorOverviewEditor,
  ResultsReportsEditor,
  ShareholderInfoEditor,
  CorporateGovernanceEditor,
  StockExchangeAnnouncementsEditor,
  SebiDisclosuresEditor,
  CorporateCalendarEditor,
  InvestorContactEditor,
} from '../components/editors/InvestorsEditors';
import {
  EsgOverviewEditor,
  CommunityInitiativesEditor,
  EnvironmentalPoliciesEditor,
  WorkplaceSafetyEditor,
} from '../components/editors/EsgEditors';
import {
  CareersOverviewEditor,
  OpenPositionsEditor,
} from '../components/editors/CareersEditors';
import {
  MediaPressReleasesEditor,
  NewsroomMediaKitEditor,
} from '../components/editors/MediaSectionEditors';

export function PageEditorContainer() {
  const { section = '', slug = '' } = useParams();
  const navigate = useNavigate();
  const { notify } = useToast();

  const [page, setPage] = useState<CmsPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [conflictMsg, setConflictMsg] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);

  const [meta, setMeta] = useState({
    pageTitle: '',
    mainHeading: '',
    urlSlug: '',
    status: 'published' as PageStatus,
    seoTitle: '',
    seoDescription: '',
    featuredImage: '',
    featuredImageAlt: '',
    scheduledAt: '',
  });
  const [content, setContent] = useState<Record<string, any>>({});

  const loadPage = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getPage(section, slug);
      const p = res.page;
      setPage(p);
      setMeta({
        pageTitle: p.pageTitle,
        mainHeading: p.mainHeading,
        urlSlug: p.urlSlug,
        status: p.status,
        seoTitle: p.seoTitle,
        seoDescription: p.seoDescription,
        featuredImage: p.featuredImage,
        featuredImageAlt: p.featuredImageAlt,
        scheduledAt: p.scheduledAt || '',
      });
      // Prefer editing pending draft if one exists
      setContent(p.draft || p.content || {});
      setDirty(false);
    } catch (err: any) {
      setError(err.message || 'Failed to load page');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPage();
  }, [section, slug]);

  // Warn user before accidentally closing tab with unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  // Ctrl+S / Cmd+S quick Save Draft shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (page && !saving && !publishing) {
          handleSaveDraft();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleMetaChange = (patch: Partial<typeof meta>) => {
    setMeta((prev) => ({ ...prev, ...patch }));
    setDirty(true);
  };

  const handleContentChange = (next: Record<string, any>) => {
    setContent(next);
    setDirty(true);
  };

  const handleAddNewSection = () => {
    const key = Array.isArray(content.additionalSections) ? 'additionalSections' : 'contentBlocks';
    const existing = Array.isArray(content[key]) ? content[key] : [];
    handleContentChange({
      ...content,
      [key]: [
        ...existing,
        {
          id: makeId('sec'),
          heading: 'New Content Section',
          description: '<p>Enter details for this new section...</p>',
          image: '',
          imageAlt: '',
          ctaText: '',
          ctaUrl: '',
        },
      ],
    });
    notify('Added a new section block at the bottom of the page', 'info');
  };

  const handleSaveDraft = async () => {
    if (!page) return;
    setSaving(true);
    try {
      const res = await api.savePage(section, slug, {
        ...meta,
        content,
        expectedVersion: page.version,
        mode: 'draft',
      });
      setPage(res.page);
      setDirty(false);
      setConflictMsg('');
      window.dispatchEvent(new Event('bkm:pages-changed'));
      notify(`Draft saved for "${page.pageLabel}" (v${res.page.version ?? ''})`, 'success');
    } catch (err: any) {
      if (String(err.message || '').toLowerCase().includes('conflict')) {
        setConflictMsg(err.message);
      }
      notify(err.message || 'Failed to save draft', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!page) return;
    setPublishing(true);
    try {
      const res = await api.savePage(section, slug, {
        ...meta,
        content,
        status: 'published',
        expectedVersion: page.version,
        mode: 'publish',
      });
      setPage(res.page);
      setMeta((prev) => ({ ...prev, status: 'published' }));
      setDirty(false);
      setConflictMsg('');
      window.dispatchEvent(new Event('bkm:pages-changed'));
      notify(`"${page.pageLabel}" published live (v${res.page.version ?? ''})!`, 'success');
    } catch (err: any) {
      if (String(err.message || '').toLowerCase().includes('conflict')) {
        setConflictMsg(err.message);
      }
      notify(err.message || 'Failed to publish page', 'error');
    } finally {
      setPublishing(false);
    }
  };

  const handleDeleteCustomPage = async () => {
    if (!page || !page.isCustom) return;
    if (!window.confirm(`Permanently delete custom page "${page.pageLabel}"? This cannot be undone.`)) return;
    try {
      await api.deletePage(section, slug);
      notify(`Deleted custom page "${page.pageLabel}"`, 'success');
      window.dispatchEvent(new Event('bkm:pages-changed'));
      navigate('/');
    } catch (err: any) {
      notify(err.message || 'Failed to delete page', 'error');
    }
  };

  const handleDiscardDraft = async () => {
    if (!page || !window.confirm('Discard pending draft edits and revert to the currently published version?')) return;
    try {
      const res = await api.discardDraft(section, slug);
      setPage(res.page);
      setContent(res.page.content || {});
      setDirty(false);
      notify('Pending draft discarded', 'info');
    } catch (err: any) {
      notify(err.message || 'Failed to discard draft', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32 text-slate-500 text-sm gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
        Loading CMS page editor...
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="max-w-xl mx-auto my-20 cms-card p-8 text-center space-y-3">
        <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />
        <h2 className="text-base font-semibold text-slate-900">Unable to load page</h2>
        <p className="text-sm text-slate-500">{error || 'This CMS page does not exist.'}</p>
      </div>
    );
  }

  const renderDedicatedEditor = () => {
    const key = `${section}/${slug}`;
    switch (key) {
      // WHO WE ARE
      case 'who-we-are/about-us':
        return <AboutUsEditor content={content} onChange={handleContentChange} />;
      case 'who-we-are/our-journey-history':
        return <JourneyHistoryEditor content={content} onChange={handleContentChange} />;
      case 'who-we-are/leadership':
        return <LeadershipEditor content={content} onChange={handleContentChange} />;
      case 'who-we-are/awards-recognition':
        return <AwardsRecognitionEditor content={content} onChange={handleContentChange} />;

      // OUR BUSINESSES
      case 'our-businesses/overview':
        return <BusinessesOverviewEditor content={content} onChange={handleContentChange} />;
      case 'our-businesses/tin-cans-packaging':
        return (
          <ProductVerticalEditor
            content={content}
            onChange={handleContentChange}
            primaryDefaultTitle="Precision General Line Tin Cans"
            secondaryDefaultTitle="High-Performance Tin Cans & Containers"
          />
        );
      case 'our-businesses/ropp-closures':
        return (
          <ProductVerticalEditor
            content={content}
            onChange={handleContentChange}
            primaryDefaultTitle="ROPP Caps Aluminium Closures"
            secondaryDefaultTitle="Roll-On Pilfer-Proof Caps & Closures"
          />
        );
      case 'our-businesses/metal-crown-caps':
        return (
          <ProductVerticalEditor
            content={content}
            onChange={handleContentChange}
            primaryDefaultTitle="High-Performance Crown Caps & Corks"
            secondaryDefaultTitle="Metal Crown Caps"
          />
        );
      case 'our-businesses/shipbuilding-marine':
        return <ShipbuildingMarineEditor content={content} onChange={handleContentChange} />;
      case 'our-businesses/digital-services':
        return <DigitalServicesEditor content={content} onChange={handleContentChange} />;

      // INVESTORS
      case 'investors/investor-overview':
        return <InvestorOverviewEditor content={content} onChange={handleContentChange} />;
      case 'investors/results-reports':
        return <ResultsReportsEditor content={content} onChange={handleContentChange} />;
      case 'investors/shareholder-information':
        return <ShareholderInfoEditor content={content} onChange={handleContentChange} />;
      case 'investors/corporate-governance':
        return <CorporateGovernanceEditor content={content} onChange={handleContentChange} />;
      case 'investors/stock-exchange-announcements':
        return <StockExchangeAnnouncementsEditor content={content} onChange={handleContentChange} />;
      case 'investors/sebi-disclosures':
        return <SebiDisclosuresEditor content={content} onChange={handleContentChange} />;
      case 'investors/corporate-calendar':
        return <CorporateCalendarEditor content={content} onChange={handleContentChange} />;
      case 'investors/investor-contact':
        return <InvestorContactEditor content={content} onChange={handleContentChange} />;

      // ESG & SUSTAINABILITY
      case 'esg-sustainability/esg-overview':
        return <EsgOverviewEditor content={content} onChange={handleContentChange} />;
      case 'esg-sustainability/community-initiatives':
        return <CommunityInitiativesEditor content={content} onChange={handleContentChange} />;
      case 'esg-sustainability/environmental-policies':
        return <EnvironmentalPoliciesEditor content={content} onChange={handleContentChange} />;
      case 'esg-sustainability/workplace-safety':
        return <WorkplaceSafetyEditor content={content} onChange={handleContentChange} />;

      // CAREERS
      case 'careers/overview':
        return <CareersOverviewEditor content={content} onChange={handleContentChange} />;
      case 'careers/open-positions':
        return <OpenPositionsEditor content={content} onChange={handleContentChange} />;

      // MEDIA
      case 'media/press-releases':
        return <MediaPressReleasesEditor content={content} onChange={handleContentChange} />;
      case 'media/newsroom-media-kit':
        return <NewsroomMediaKitEditor content={content} onChange={handleContentChange} />;

      default:
        return (
          <div className="space-y-5">
            <section className="cms-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">Custom Page Introduction</h3>
                {page.isCustom && (
                  <button type="button" onClick={handleDeleteCustomPage} className="cms-btn-danger text-xs py-1.5">
                    <Trash2 className="w-3.5 h-3.5" /> Delete Custom Page
                  </button>
                )}
              </div>
              <RichTextEditor
                value={content.introduction || ''}
                onChange={(html) => handleContentChange({ ...content, introduction: html })}
              />
            </section>
            <ContentBlocksEditor
              title="Dynamic Content Sections"
              blocks={content.contentBlocks || []}
              onChange={(blocks) => handleContentChange({ ...content, contentBlocks: blocks })}
            />
          </div>
        );
    }
  };

  return (
    <>
      <PageEditorLayout
        page={page}
        meta={meta}
        onMetaChange={handleMetaChange}
        dirty={dirty}
        saving={saving}
        publishing={publishing}
        onSaveDraft={handleSaveDraft}
        onPublish={handlePublish}
        onDiscardDraft={handleDiscardDraft}
        onAddNewSection={handleAddNewSection}
        onOpenHistory={() => setHistoryOpen(true)}
      >
        {conflictMsg && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900">
            <span>{conflictMsg}</span>
            <button
              type="button"
              onClick={() => {
                setConflictMsg('');
                loadPage();
              }}
              className="cms-btn-secondary text-xs py-1 px-3"
            >
              Reload Latest Version
            </button>
          </div>
        )}
        {renderDedicatedEditor()}
      </PageEditorLayout>

      <RevisionHistoryModal
        open={historyOpen}
        section={section}
        slug={slug}
        pageLabel={page.pageLabel}
        onClose={() => setHistoryOpen(false)}
        onRestored={(restored) => {
          setPage(restored);
          setMeta((prev) => ({
            ...prev,
            pageTitle: restored.pageTitle,
            mainHeading: restored.mainHeading,
            seoTitle: restored.seoTitle,
            seoDescription: restored.seoDescription,
          }));
          setContent(restored.draft || restored.content || {});
          setDirty(false);
        }}
      />
    </>
  );
}
