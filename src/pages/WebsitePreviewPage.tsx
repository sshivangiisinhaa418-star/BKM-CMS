import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Calendar, ExternalLink, Mail, Phone, MapPin, Award, ChevronDown, ArrowUpRight } from 'lucide-react';
import { api } from '../lib/api';

function HtmlBlock({ html, className = '' }: { html?: string; className?: string }) {
  if (!html) return null;
  return (
    <div
      className={`prose prose-slate max-w-none text-slate-600 leading-relaxed space-y-2 ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function WebsitePreviewPage() {
  const { section = 'who-we-are', slug = 'about-us' } = useParams();
  const [data, setData] = useState<any>(null);
  const [nav, setNav] = useState<{ header: any[]; footer: any[] }>({ header: [], footer: [] });
  const [siteMeta, setSiteMeta] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([api.getPublicPage(section, slug, true), api.getPublicNav(), api.getPublicSettings()])
      .then(([p, n, s]) => {
        setData(p);
        setNav(n);
        setSiteMeta(s.general || {});
        if (p?.seo?.title || p?.pageTitle) {
          document.title = p.seo?.title || p.pageTitle;
        }
      })
      .finally(() => setLoading(false));
  }, [section, slug]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">Loading BKM Industries website preview...</div>;
  }

  if (!data) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-red-600">Preview page not found.</div>;
  }

  const c = data.content || {};

  const renderGenericBlocks = (blocks?: any[]) => {
    if (!blocks || blocks.length === 0) return null;
    return (
      <div className="space-y-12 mt-12">
        {blocks.map((blk: any, i: number) => (
          <div key={blk.id || i} className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className={i % 2 === 1 ? 'md:order-2' : ''}>
              <h3 className="text-2xl font-bold text-navy-900 mb-3">{blk.heading}</h3>
              <HtmlBlock html={blk.description} />
              {blk.ctaText && (
                <Link to={blk.ctaUrl ? `/preview${blk.ctaUrl}` : '#'} className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 rounded-lg bg-navy-900 text-white text-sm font-medium hover:bg-navy-800">
                  {blk.ctaText}
                </Link>
              )}
            </div>
            {blk.image && (
              <div className={i % 2 === 1 ? 'md:order-1' : ''}>
                <img src={blk.image} alt={blk.imageAlt || blk.heading} className="rounded-2xl shadow-md w-full object-cover aspect-[16/10]" />
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderDocCards = (items: any[]) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-8">
      {items.map((d: any, i: number) => (
        <div key={d.id || i} className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between shadow-sm">
          <div>
            {(d.period || d.category || d.regulation) && (
              <div className="text-[11px] font-semibold uppercase tracking-wider text-brand-600 mb-1.5">
                {[d.period, d.category, d.regulation].filter(Boolean).join(' · ')}
              </div>
            )}
            <h3 className="text-lg font-bold text-navy-900">{d.title}</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">{d.description}</p>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {d.pdfUrl && (
              <a href={d.pdfUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-navy-900 text-white text-xs font-semibold hover:bg-navy-800">
                <Download className="w-3.5 h-3.5" /> {d.downloadText || 'Download PDF'}
              </a>
            )}
            {d.externalUrl && (
              <a href={d.externalUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline">
                Exchange Filing <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* CMS Preview Banner */}
      <div className="bg-amber-500 text-navy-950 px-4 py-2 text-xs font-semibold flex flex-wrap items-center justify-between gap-2">
        <span>
          CMS LIVE PREVIEW MODE · Viewing <strong>{data.sectionLabel} / {data.pageLabel}</strong> ({data.status.toUpperCase()})
        </span>
        <Link to={`/content/${section}/${slug}`} className="inline-flex items-center gap-1.5 bg-navy-950 text-white px-3 py-1 rounded-md hover:bg-navy-800">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to CMS Editor
        </Link>
      </div>

      {/* Corporate Header */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <Link to="/preview/who-we-are/about-us" className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-navy-900 text-white font-bold text-sm flex items-center justify-center">BKM</div>
            <div className="leading-tight">
              <div className="text-sm font-bold text-navy-900">BKM Industries Limited</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-wider">Industrial Excellence</div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {nav.header.map((group: any) => (
              <div key={group.id} className="relative group py-5">
                <button className="text-sm font-medium text-slate-700 hover:text-navy-900 inline-flex items-center gap-1">
                  {group.label}
                  {group.children?.length > 0 && <ChevronDown className="w-3.5 h-3.5" />}
                </button>
                {group.children?.length > 0 && (
                  <div className="hidden group-hover:block absolute left-0 top-full w-64 bg-white border border-slate-200 rounded-xl shadow-xl py-2 z-30">
                    {group.children.map((ch: any) => (
                      <Link
                        key={ch.id}
                        to={`/preview${ch.url}`}
                        className="block px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-brand-700"
                      >
                        {ch.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
        </div>
      </header>

      {/* Hero Band */}
      <section className="relative bg-navy-900 text-white overflow-hidden">
        {(data.seo?.ogImage || c.mainBannerImage || c.bannerImage || c.heroImage) && (
          <img
            src={c.mainBannerImage || c.bannerImage || c.heroImage || data.seo?.ogImage}
            alt={data.seo?.ogImageAlt || data.mainHeading}
            className="absolute inset-0 w-full h-full object-cover opacity-25"
          />
        )}
        <div className="relative max-w-7xl mx-auto px-6 py-20 lg:py-24">
          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-300 mb-3">
            {data.sectionLabel} · {data.pageLabel}
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold tracking-tight max-w-3xl">{data.mainHeading}</h1>
          {(c.heroDescription || c.introduction || c.introDescription) && (
            <div
              className="mt-5 text-base lg:text-lg text-slate-200 max-w-2xl leading-relaxed"
              dangerouslySetInnerHTML={{ __html: c.heroDescription || c.introDescription || c.introduction }}
            />
          )}
          {c.primaryCtaText && (
            <Link to={`/preview${c.primaryCtaUrl || '/our-businesses/overview'}`} className="inline-flex items-center mt-7 px-6 py-3 rounded-lg bg-brand-500 text-white text-sm font-semibold hover:bg-brand-600 transition">
              {c.primaryCtaText}
            </Link>
          )}
        </div>
      </section>

      {/* Main Dynamic Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-14 space-y-14">
        {/* About Us */}
        {slug === 'about-us' && (
          <>
            {c.drivingIndustrialImpact && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
                <div>
                  <h2 className="text-3xl font-bold text-navy-900 mb-4">{c.drivingIndustrialImpact.heading}</h2>
                  <HtmlBlock html={c.drivingIndustrialImpact.description} />
                </div>
                {c.drivingIndustrialImpact.image && (
                  <img src={c.drivingIndustrialImpact.image} alt={c.drivingIndustrialImpact.imageAlt} className="rounded-2xl shadow-lg w-full" />
                )}
              </div>
            )}
            {c.coreValues && (
              <div className="bg-slate-50 rounded-3xl p-8 lg:p-12 border border-slate-200">
                <h2 className="text-3xl font-bold text-navy-900 mb-3">{c.coreValues.heading}</h2>
                <HtmlBlock html={c.coreValues.description} />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
                  {(c.coreValues.values || []).map((v: any, i: number) => (
                    <div key={i} className="bg-white rounded-xl p-5 border border-slate-200">
                      <h3 className="text-base font-bold text-navy-900 mb-1.5">{v.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{v.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {c.precisionEngineering && (
              <div>
                <h2 className="text-3xl font-bold text-navy-900 mb-3">{c.precisionEngineering.heading}</h2>
                <HtmlBlock html={c.precisionEngineering.description} />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                  {(c.precisionEngineering.highlights || []).map((h: any, i: number) => (
                    <div key={i} className="bg-navy-900 text-white rounded-xl p-6 text-center">
                      <div className="text-3xl font-bold text-sky-400">{h.metric}</div>
                      <div className="text-xs text-slate-300 mt-1">{h.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {renderGenericBlocks(c.contentBlocks)}
          </>
        )}

        {/* Journey & History */}
        {slug === 'our-journey-history' && (
          <>
            {c.humbleBeginnings && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
                <div>
                  <h2 className="text-3xl font-bold text-navy-900 mb-3">{c.humbleBeginnings.heading}</h2>
                  <HtmlBlock html={c.humbleBeginnings.description} />
                </div>
                {c.humbleBeginnings.image && <img src={c.humbleBeginnings.image} alt={c.humbleBeginnings.imageAlt} className="rounded-2xl shadow-lg" />}
              </div>
            )}
            <div className="space-y-6">
              <h2 className="text-3xl font-bold text-navy-900">{c.roadmapSection?.heading || 'Chronological Roadmap'}</h2>
              <div className="space-y-6 border-l-2 border-brand-200 pl-6">
                {(c.timelineEntries || []).map((tl: any, i: number) => (
                  <div key={i} className="bg-slate-50 border border-slate-200 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-[1fr_280px] gap-6 items-center">
                    <div>
                      <span className="inline-block px-3 py-1 rounded-full bg-navy-900 text-white text-xs font-bold mb-2">{tl.year}</span>
                      <h3 className="text-xl font-bold text-navy-900">{tl.heading}</h3>
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed">{tl.description}</p>
                    </div>
                    {tl.image && <img src={tl.image} alt={tl.imageAlt} className="rounded-xl w-full object-cover aspect-[16/10]" />}
                  </div>
                ))}
              </div>
            </div>
            {renderGenericBlocks(c.additionalSections)}
          </>
        )}

        {/* Leadership */}
        {slug === 'leadership' && (
          <>
            <div>
              <h2 className="text-3xl font-bold text-navy-900 mb-8">{c.teamHeading || 'Our Leadership Team'}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {(c.members || []).map((m: any, i: number) => (
                  <div key={i} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                    {m.profileImage && <img src={m.profileImage} alt={m.imageAlt || m.name} className="w-full aspect-[4/4.2] object-cover" />}
                    <div className="p-5">
                      <h3 className="text-base font-bold text-navy-900">{m.name}</h3>
                      <div className="text-xs font-semibold text-brand-600 mt-0.5">{m.designation}</div>
                      <p className="text-xs text-slate-600 mt-3 leading-relaxed">{m.biography}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {c.governanceFramework && (
              <div className="bg-slate-50 border border-slate-200 rounded-3xl p-8 lg:p-10 space-y-6">
                <h2 className="text-3xl font-bold text-navy-900">{c.governanceFramework.heading}</h2>
                <HtmlBlock html={c.governanceFramework.description} />
                {c.governanceFramework.image && <img src={c.governanceFramework.image} alt={c.governanceFramework.imageAlt} className="rounded-2xl shadow-md w-full" />}
              </div>
            )}
          </>
        )}

        {/* Awards */}
        {slug === 'awards-recognition' && (
          <div className="space-y-8">
            <div>
              <h2 className="text-3xl font-bold text-navy-900">{c.excellenceHeading}</h2>
              <HtmlBlock html={c.excellenceDescription} className="mt-2" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(c.awards || []).map((a: any, i: number) => (
                <div key={i} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col">
                  {a.image && <img src={a.image} alt={a.imageAlt} className="w-full aspect-[16/10] object-cover" />}
                  <div className="p-5 flex-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 mb-1">
                      <Award className="w-3.5 h-3.5" /> {a.year} · {a.category}
                    </div>
                    <h3 className="text-lg font-bold text-navy-900">{a.name}</h3>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">{a.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Businesses Overview */}
        {section === 'our-businesses' && slug === 'overview' && (
          <>
            <HtmlBlock html={c.overviewDescription} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(c.categories || []).map((cat: any, i: number) => (
                <Link key={i} to={`/preview${cat.link}`} className="group bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition">
                  {cat.image && <img src={cat.image} alt={cat.imageAlt} className="w-full aspect-[16/10] object-cover group-hover:scale-[1.02] transition" />}
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-navy-900 group-hover:text-brand-600">{cat.title}</h3>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">{cat.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}

        {/* Packaging Verticals */}
        {['tin-cans-packaging', 'ropp-closures', 'metal-crown-caps'].includes(slug) && (
          <div className="space-y-12">
            {c.primarySection && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
                <div>
                  <h2 className="text-3xl font-bold text-navy-900 mb-3">{c.primarySection.heading}</h2>
                  <HtmlBlock html={c.primarySection.description} />
                </div>
                {c.primarySection.image && <img src={c.primarySection.image} alt={c.primarySection.imageAlt} className="rounded-2xl shadow-lg" />}
              </div>
            )}
            {c.secondarySection && (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8">
                <h2 className="text-2xl font-bold text-navy-900 mb-3">{c.secondarySection.heading}</h2>
                <HtmlBlock html={c.secondarySection.description} />
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(c.products || []).map((p: any, i: number) => (
                <div key={i} className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
                  {p.image && <img src={p.image} alt={p.imageAlt} className="w-full aspect-[16/10] object-cover" />}
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-navy-900">{p.title}</h3>
                    {p.specs && <div className="text-[11px] font-semibold text-brand-600 mt-1">{p.specs}</div>}
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">{p.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Shipbuilding & Marine */}
        {slug === 'shipbuilding-marine' && (
          <div className="space-y-12">
            <HtmlBlock html={c.description} />
            {c.offshoreDeal && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center bg-slate-50 border border-slate-200 rounded-2xl p-8">
                <div>
                  <div className="text-xs font-semibold text-brand-600 uppercase mb-1">{c.offshoreDeal.date}</div>
                  <h2 className="text-2xl font-bold text-navy-900 mb-3">{c.offshoreDeal.heading}</h2>
                  <HtmlBlock html={c.offshoreDeal.description} />
                </div>
                {c.offshoreDeal.image && <img src={c.offshoreDeal.image} alt={c.offshoreDeal.imageAlt} className="rounded-xl shadow" />}
              </div>
            )}
            {c.cargoBarges && (
              <div>
                <h2 className="text-2xl font-bold text-navy-900 mb-2">{c.cargoBarges.heading}</h2>
                <div className="text-xs font-semibold text-slate-500 mb-3">{c.cargoBarges.specs}</div>
                <HtmlBlock html={c.cargoBarges.description} />
              </div>
            )}
          </div>
        )}

        {/* Digital Services */}
        {slug === 'digital-services' && (
          <div className="space-y-12">
            <HtmlBlock html={c.serviceDescription} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[c.digitisationExpands, c.northAmericaClientBase].filter(Boolean).map((sec: any, i: number) => (
                <div key={i} className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
                  {sec.image && <img src={sec.image} alt={sec.imageAlt} className="w-full aspect-[16/10] object-cover" />}
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-navy-900 mb-2">{sec.heading}</h3>
                    <HtmlBlock html={sec.description} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ESG & Sustainability Overview */}
        {section === 'esg-sustainability' && slug === 'esg-overview' && (
          <div className="space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(c.pillars || []).map((p: any, i: number) => (
                <Link key={i} to={p.link ? `/preview${p.link}` : '#'} className="group bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition">
                  {p.image && <img src={p.image} alt={p.imageAlt} className="w-full aspect-[16/9] object-cover" />}
                  <div className="p-6">
                    {p.metric && <div className="text-[11px] font-bold uppercase tracking-wider text-teal-700 mb-1">{p.metric}</div>}
                    <h3 className="text-xl font-bold text-navy-900 group-hover:text-teal-700">{p.title}</h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{p.description}</p>
                  </div>
                </Link>
              ))}
            </div>
            {c.ecoFriendlyMetal && (
              <div className="bg-emerald-50/60 border border-emerald-200 rounded-3xl p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                <div>
                  <h2 className="text-3xl font-bold text-navy-900 mb-3">{c.ecoFriendlyMetal.heading}</h2>
                  <HtmlBlock html={c.ecoFriendlyMetal.description} />
                </div>
                {c.ecoFriendlyMetal.image && <img src={c.ecoFriendlyMetal.image} alt={c.ecoFriendlyMetal.imageAlt} className="rounded-2xl shadow" />}
              </div>
            )}
          </div>
        )}

        {/* ESG Sub-pages */}
        {section === 'esg-sustainability' && slug !== 'esg-overview' && (
          <div className="space-y-10">
            {Array.isArray(c.metrics) && c.metrics.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {c.metrics.map((m: any, i: number) => (
                  <div key={i} className="bg-navy-900 text-white rounded-2xl p-5 text-center">
                    <div className="text-3xl font-bold text-teal-300">{m.metric}</div>
                    <div className="text-xs text-slate-300 mt-1">{m.label}</div>
                  </div>
                ))}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(c.programs || c.initiatives || c.safetyPrograms || []).map((item: any, i: number) => (
                <div key={i} className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
                  {item.image && <img src={item.image} alt={item.imageAlt} className="w-full aspect-[16/10] object-cover" />}
                  <div className="p-5">
                    {(item.focusArea || item.category) && (
                      <div className="text-[11px] font-bold uppercase text-teal-700 mb-1">{item.focusArea || item.category} {item.location ? `· ${item.location}` : ''}</div>
                    )}
                    <h3 className="text-lg font-bold text-navy-900">{item.title}</h3>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
            {(c.policies || c.policyDocuments) && renderDocCards(c.policies || c.policyDocuments)}
          </div>
        )}

        {/* Careers Overview */}
        {section === 'careers' && slug === 'overview' && (
          <div className="space-y-12">
            <div>
              <h2 className="text-3xl font-bold text-navy-900 mb-6">{c.whyJoinHeading || 'Why Build Your Career Here'}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {(c.benefits || []).map((b: any, i: number) => (
                  <div key={i} className="bg-slate-50 border border-slate-200 rounded-2xl p-6">
                    <h3 className="text-base font-bold text-navy-900 mb-2">{b.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{b.description}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(c.testimonials || []).map((t: any, i: number) => (
                <div key={i} className="bg-white border border-slate-200 rounded-2xl p-6 flex items-start gap-4 shadow-sm">
                  {t.image && <img src={t.image} alt={t.imageAlt} className="w-16 h-16 rounded-full object-cover shrink-0" />}
                  <div>
                    <p className="text-sm text-slate-700 italic leading-relaxed">“{t.quote}”</p>
                    <div className="text-sm font-bold text-navy-900 mt-3">{t.name}</div>
                    <div className="text-xs text-slate-500">{t.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Careers Open Positions */}
        {section === 'careers' && slug === 'open-positions' && (
          <div className="space-y-4">
            {(c.jobs || []).filter((j: any) => j.status === 'open').map((job: any, i: number) => (
              <div key={i} className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-start justify-between gap-4 shadow-sm">
                <div className="flex-1 min-w-[260px]">
                  <div className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                    {job.department} · {job.employmentType} · {job.experience}
                  </div>
                  <h3 className="text-xl font-bold text-navy-900 mt-1">{job.title}</h3>
                  <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" /> {job.location} {job.compensation ? `· ${job.compensation}` : ''}
                  </div>
                  <p className="text-sm text-slate-600 mt-3 leading-relaxed">{job.description}</p>
                  {job.requirements && <p className="text-xs text-slate-500 mt-2"><strong>Requirements:</strong> {job.requirements}</p>}
                </div>
                <a href={job.applyUrl || `mailto:${c.generalApplyEmail || 'careers@bkmindustries.in'}`} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-white text-xs font-semibold hover:bg-navy-800 shrink-0">
                  Apply Now <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        )}

        {/* Media Hub — Exact Screenshot 3 Two-Column Layout */}
        {section === 'media' && slug === 'press-releases' && (
          <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-10 items-start">
            {/* Left: Latest Press Releases */}
            <div>
              <div className="flex items-end justify-between border-b border-slate-200 pb-4 mb-6">
                <h2 className="text-3xl font-bold text-navy-900 tracking-tight">{c.pressSectionHeading || 'Latest Press Releases'}</h2>
                <Link to={c.viewAllNewsUrl ? `/preview${c.viewAllNewsUrl}` : '#'} className="text-xs font-semibold uppercase tracking-wider text-blue-600 border-b border-blue-600 pb-0.5 hover:text-blue-700">
                  {c.viewAllNewsText || 'VIEW ALL NEWS'} »
                </Link>
              </div>
              <div className="divide-y divide-slate-200">
                {(c.pressReleases || []).filter((p: any) => p.featured !== false).map((pr: any, i: number) => (
                  <div key={i} className="py-6 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="text-xl font-medium text-slate-900 leading-snug">{pr.title}</h3>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mt-2">
                        {pr.displayDate || pr.date}
                      </div>
                    </div>
                    <a
                      href={pr.pdfUrl || (pr.externalUrl ? `/preview${pr.externalUrl}` : '#')}
                      target={pr.pdfUrl ? '_blank' : undefined}
                      rel={pr.pdfUrl ? 'noreferrer' : undefined}
                      className="w-10 h-10 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 transition"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Investor Desk */}
            <div>
              <div className="flex items-end justify-between pb-4 mb-6">
                <h2 className="text-3xl font-bold text-navy-900 tracking-tight">{c.investorDeskHeading || 'Investor Desk'}</h2>
                <Link to={c.allReportsUrl ? `/preview${c.allReportsUrl}` : '#'} className="text-xs font-semibold uppercase tracking-wider text-blue-600 border-b border-blue-600 pb-0.5 hover:text-blue-700">
                  {c.allReportsText || 'ALL REPORTS'} »
                </Link>
              </div>
              <div className="rounded-2xl bg-slate-100/80 border border-slate-200 p-5 space-y-3">
                <div className="text-[11px] font-semibold uppercase tracking-widest text-slate-500 px-1">
                  {c.investorDeskSubheading || 'FINANCIAL DISCLOSURES'}
                </div>
                {(c.investorDeskItems || []).map((item: any, i: number) => (
                  <a
                    key={i}
                    href={item.pdfUrl || item.linkUrl || '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-xl px-4 py-3.5 hover:border-blue-300 hover:shadow-sm transition"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 text-[10px] font-bold flex items-center justify-center shrink-0">
                        PDF
                      </span>
                      <div className="min-w-0">
                        <div className="text-base font-medium text-slate-900 truncate">{item.title}</div>
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mt-0.5">{item.tag}</div>
                      </div>
                    </div>
                    <span className="w-9 h-9 rounded-lg bg-slate-50 text-slate-700 flex items-center justify-center shrink-0">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Newsroom & Media Kit */}
        {section === 'media' && slug === 'newsroom-media-kit' && (
          <div className="space-y-10">
            {renderDocCards(c.mediaKitItems || [])}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {(c.mediaGallery || []).map((g: any, i: number) => (
                <div key={i} className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
                  {g.image && <img src={g.image} alt={g.imageAlt} className="w-full aspect-[16/10] object-cover" />}
                  <div className="p-3.5 text-xs font-semibold text-navy-900">{g.caption}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Investors Pages */}
        {slug === 'investor-overview' && (
          <div>
            <h2 className="text-3xl font-bold text-navy-900">{c.introHeading}</h2>
            {renderDocCards(c.featuredDocuments || [])}
          </div>
        )}
        {slug === 'results-reports' && renderDocCards(c.reports || [])}
        {slug === 'sebi-disclosures' && renderDocCards(c.disclosures || [])}
        {slug === 'stock-exchange-announcements' && renderDocCards(c.announcements || [])}
        {slug === 'corporate-governance' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(c.sections || []).map((s: any, i: number) => (
                <div key={i} className="bg-slate-50 border border-slate-200 rounded-2xl p-6">
                  <h3 className="text-xl font-bold text-navy-900 mb-2">{s.heading}</h3>
                  <HtmlBlock html={s.description} />
                </div>
              ))}
            </div>
            {renderDocCards(c.policyDocuments || [])}
          </div>
        )}
        {slug === 'shareholder-information' && (
          <div className="space-y-10">
            {renderDocCards(c.documents || [])}
            {[c.shareholdingTable, c.dividendTable].filter(Boolean).map((tbl: any, i: number) => (
              <div key={i} className="border border-slate-200 rounded-2xl overflow-hidden">
                <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 font-bold text-navy-900">{tbl.title}</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-white border-b border-slate-200 text-xs uppercase text-slate-500">
                      <tr>{(tbl.headers || []).map((h: string, hi: number) => <th key={hi} className="px-6 py-3 text-left">{h}</th>)}</tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(tbl.rows || []).map((row: string[], ri: number) => (
                        <tr key={ri}>{(row || []).map((cell: string, ci: number) => <td key={ci} className="px-6 py-3 text-slate-700">{cell}</td>)}</tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
        {slug === 'corporate-calendar' && (
          <div className="space-y-4">
            {(c.events || []).map((e: any, i: number) => (
              <div key={i} className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-start gap-5">
                <div className="w-16 h-16 rounded-xl bg-navy-900 text-white flex flex-col items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5 text-sky-400" />
                </div>
                <div className="flex-1 min-w-[220px]">
                  <div className="text-xs font-semibold text-brand-600 uppercase">{e.category} · {e.date} · {e.time}</div>
                  <h3 className="text-xl font-bold text-navy-900 mt-0.5">{e.title}</h3>
                  <div className="text-xs text-slate-500 mt-1">{e.location}</div>
                  <p className="text-sm text-slate-600 mt-2">{e.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
        {slug === 'investor-contact' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(c.contacts || []).map((cnt: any, i: number) => (
              <div key={i} className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-2.5">
                <div className="text-xs font-semibold uppercase text-brand-600">{cnt.department}</div>
                <h3 className="text-lg font-bold text-navy-900">{cnt.name}</h3>
                <p className="text-xs text-slate-600">{cnt.description}</p>
                <div className="pt-2 space-y-1.5 text-xs text-slate-700">
                  <div className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-slate-400" /> {cnt.email}</div>
                  <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-slate-400" /> {cnt.phone}</div>
                  <div className="flex items-start gap-2"><MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" /> {cnt.address}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Corporate Footer */}
      <footer className="bg-navy-950 text-slate-400 py-10 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="space-y-1">
            <div className="text-slate-200 font-semibold">
              © {new Date().getFullYear()} {siteMeta.companyName || 'BKM Industries Limited'}. All rights reserved.
            </div>
            <div>
              CIN: {siteMeta.cin || 'L27100WB2011PLC161235'} · BSE: {siteMeta.bseScripCode || '539043'} · NSE: {siteMeta.nseSymbol || 'BKMINDST'}
            </div>
            <div className="text-slate-500">
              {siteMeta.registeredAddress || '2A, Ganesh Chandra Avenue, 2nd Floor, Room No. 11, Kolkata – 700013, West Bengal, India'}
            </div>
          </div>
          <div className="text-slate-500">Live preview connected to BKM Enterprise CMS API</div>
        </div>
      </footer>
    </div>
  );
}
