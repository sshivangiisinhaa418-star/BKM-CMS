import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  ChevronDown,
  ChevronRight,
  Building2,
  Briefcase,
  TrendingUp,
  Images,
  Navigation,
  Search,
  Users,
  Settings,
  ExternalLink,
  Menu,
  X,
  LogOut,
  ShieldCheck,
  Sparkles,
  Plus,
  Leaf,
  UserPlus,
  Newspaper,
} from 'lucide-react';
import { WEBSITE_TREE, type CmsPage, type CmsUser } from '../types/cms';
import { CommandPalette } from './CommandPalette';
import { api } from '../lib/api';
import { useToast } from './Toast';

interface SidebarLayoutProps {
  user: CmsUser | null;
  onLogout: () => void;
  onOpenLogin: () => void;
  children: React.ReactNode;
}

const SECTION_STYLE: Record<string, { icon: React.ReactNode; dot: string; activeText: string }> = {
  'who-we-are': {
    icon: <Building2 className="w-3.5 h-3.5" />,
    dot: 'bg-sky-400',
    activeText: 'text-sky-300',
  },
  'our-businesses': {
    icon: <Briefcase className="w-3.5 h-3.5" />,
    dot: 'bg-indigo-400',
    activeText: 'text-indigo-300',
  },
  'esg-sustainability': {
    icon: <Leaf className="w-3.5 h-3.5" />,
    dot: 'bg-teal-400',
    activeText: 'text-teal-300',
  },
  investors: {
    icon: <TrendingUp className="w-3.5 h-3.5" />,
    dot: 'bg-emerald-400',
    activeText: 'text-emerald-300',
  },
  careers: {
    icon: <UserPlus className="w-3.5 h-3.5" />,
    dot: 'bg-amber-400',
    activeText: 'text-amber-300',
  },
  media: {
    icon: <Newspaper className="w-3.5 h-3.5" />,
    dot: 'bg-rose-400',
    activeText: 'text-rose-300',
  },
};

export function SidebarLayout({ user, onLogout, onOpenLogin, children }: SidebarLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { notify } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [websiteExpanded, setWebsiteExpanded] = useState(true);
  const [livePages, setLivePages] = useState<CmsPage[]>([]);
  const [addingSection, setAddingSection] = useState<string | null>(null);
  const [newPageName, setNewPageName] = useState('');
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    'who-we-are': true,
    'our-businesses': false,
    'esg-sustainability': true,
    investors: false,
    careers: true,
    media: true,
  });

  const refreshTree = () => {
    api.listPages().then((res) => setLivePages(res.pages)).catch(() => {});
  };

  useEffect(() => {
    refreshTree();
    const handler = () => refreshTree();
    window.addEventListener('bkm:pages-changed', handler);
    return () => window.removeEventListener('bkm:pages-changed', handler);
  }, []);

  const handleCreateCustomPage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addingSection || !newPageName.trim()) return;
    try {
      const res = await api.createPage({ sectionSlug: addingSection, pageLabel: newPageName.trim() });
      notify(`Created custom page "${res.page.pageLabel}"`, 'success');
      setAddingSection(null);
      setNewPageName('');
      refreshTree();
      window.dispatchEvent(new Event('bkm:pages-changed'));
      navigate(`/content/${res.page.sectionSlug}/${res.page.pageSlug}`);
    } catch (err: any) {
      notify(err.message || 'Could not create page', 'error');
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toggleSection = (slug: string) => {
    setExpandedSections((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `group relative flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition-all duration-150 ${
      isActive
        ? 'bg-gradient-to-r from-brand-500 to-brand-600 text-white shadow-glow'
        : 'text-slate-300/90 hover:bg-white/[0.07] hover:text-white'
    }`;

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full sidebar-surface text-white border-r border-white/[0.07]">
      {/* Brand Header */}
      <div className="px-4 py-4 border-b border-white/[0.08] flex items-center justify-between">
        <button onClick={() => navigate('/')} className="flex items-center gap-3 text-left group">
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-brand-400 via-brand-600 to-navy-800 flex items-center justify-center font-display font-extrabold text-sm tracking-tight text-white shadow-lg ring-1 ring-white/20">
            BKM
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-gold-400 ring-2 ring-navy-900" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-[14.5px] font-bold text-white tracking-tight group-hover:text-sky-200 transition">
              BKM Industries
            </div>
            <div className="text-[10px] font-semibold text-gold-400/90 uppercase tracking-[0.14em] mt-0.5">
              Enterprise CMS
            </div>
          </div>
        </button>
        <button onClick={() => setMobileOpen(false)} className="lg:hidden p-1 text-slate-400 hover:text-white">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Quick Search (Ctrl+K) */}
      <div className="px-3 pt-3">
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.08] text-xs text-slate-300 transition"
        >
          <span className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-sky-400" />
            <span>Quick search...</span>
          </span>
          <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-mono text-slate-300">Ctrl K</kbd>
        </button>
      </div>

      {/* Scrollable Navigation */}
      <nav className="flex-1 overflow-y-auto sidebar-scroll px-3 py-3 space-y-1">
        <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <LayoutDashboard className="w-4 h-4 shrink-0" />
          <span>Dashboard Overview</span>
        </NavLink>

        {/* Expandable Website Content */}
        <div className="pt-3">
          <button
            type="button"
            onClick={() => setWebsiteExpanded((v) => !v)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-[12px] font-semibold uppercase tracking-[0.09em] text-slate-400 hover:text-white hover:bg-white/[0.04] transition"
          >
            <span className="flex items-center gap-2">
              <FileText className="w-3.5 h-3.5 text-sky-400" />
              Website Content
            </span>
            {websiteExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>

          {websiteExpanded && (
            <div className="mt-1.5 space-y-1.5">
              {WEBSITE_TREE.map((section) => {
                const isExpanded = expandedSections[section.slug];
                const isSectionActive = location.pathname.startsWith(`/content/${section.slug}`);
                const style = SECTION_STYLE[section.slug];
                const dynamicItems = livePages
                  .filter((p) => p.sectionSlug === section.slug)
                  .map((p) => ({ code: p.code, slug: p.pageSlug, label: p.pageLabel }));
                const items = dynamicItems.length > 0 ? dynamicItems : section.pages;
                return (
                  <div key={section.slug} className="rounded-xl bg-white/[0.025] border border-white/[0.05] overflow-hidden">
                    <div
                      className={`w-full flex items-center justify-between px-3 py-2 text-[12.5px] font-semibold transition ${
                        isSectionActive ? 'text-white bg-white/[0.06]' : 'text-slate-200 hover:text-white hover:bg-white/[0.04]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleSection(section.slug)}
                        className="flex items-center gap-2 flex-1 text-left min-w-0"
                      >
                        <span className={style.activeText}>{style.icon}</span>
                        <span className="truncate">{section.label}</span>
                      </button>
                      <span className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setAddingSection(section.slug);
                            setNewPageName('');
                          }}
                          title={`Add custom page under ${section.label}`}
                          className="p-0.5 rounded hover:bg-white/15 text-slate-400 hover:text-white transition"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-[10px] font-semibold text-slate-300 bg-white/[0.09] px-1.5 py-0.5 rounded-full">
                          {items.length}
                        </span>
                        <button type="button" onClick={() => toggleSection(section.slug)} className="p-0.5">
                          {isExpanded ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
                        </button>
                      </span>
                    </div>

                    {isExpanded && (
                      <div className="px-2 pb-2 pt-0.5 space-y-0.5">
                        {items.map((p) => (
                          <NavLink
                            key={p.slug}
                            to={`/content/${section.slug}/${p.slug}`}
                            onClick={() => setMobileOpen(false)}
                            className={({ isActive }) =>
                              `relative flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[12px] transition-all duration-150 ${
                                isActive
                                  ? 'bg-gradient-to-r from-brand-500/95 to-brand-600/90 text-white font-semibold shadow-sm'
                                  : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
                              }`
                            }
                          >
                            {({ isActive }) => (
                              <>
                                <span
                                  className={`w-1.5 h-1.5 rounded-full shrink-0 transition ${
                                    isActive ? 'bg-gold-400' : style.dot + ' opacity-50'
                                  }`}
                                />
                                <span className="text-[10px] font-semibold opacity-75 w-3 shrink-0">{p.code}.</span>
                                <span className="truncate">{p.label}</span>
                              </>
                            )}
                          </NavLink>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Management Tools */}
        <div className="pt-4 mt-3 border-t border-white/[0.08] space-y-1">
          <div className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
            System & Assets
          </div>
          <NavLink to="/media" className={navLinkClass} onClick={() => setMobileOpen(false)}>
            <Images className="w-4 h-4 shrink-0 text-amber-300/90" />
            <span>Image Library</span>
          </NavLink>
          <NavLink to="/navigation" className={navLinkClass} onClick={() => setMobileOpen(false)}>
            <Navigation className="w-4 h-4 shrink-0 text-sky-300/90" />
            <span>Navigation Manager</span>
          </NavLink>
          <NavLink to="/seo" className={navLinkClass} onClick={() => setMobileOpen(false)}>
            <Search className="w-4 h-4 shrink-0 text-emerald-300/90" />
            <span>SEO Manager</span>
          </NavLink>
          <NavLink to="/users" className={navLinkClass} onClick={() => setMobileOpen(false)}>
            <Users className="w-4 h-4 shrink-0 text-indigo-300/90" />
            <span>User Management</span>
          </NavLink>
          <NavLink to="/settings" className={navLinkClass} onClick={() => setMobileOpen(false)}>
            <Settings className="w-4 h-4 shrink-0 text-slate-300/90" />
            <span>Settings</span>
          </NavLink>
        </div>

        {/* Live Website Preview Shortcut */}
        <div className="pt-4">
          <NavLink
            to="/preview/who-we-are/about-us"
            target="_blank"
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-gold-100 bg-gradient-to-r from-gold-500/20 via-amber-500/10 to-sky-500/15 border border-gold-400/25 hover:border-gold-400/45 hover:bg-gold-500/25 transition"
          >
            <span className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-gold-400" />
              Open Live Preview
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-gold-400/90" />
          </NavLink>
        </div>
      </nav>

      {/* Bottom User Card */}
      <div className="p-3 border-t border-white/[0.08] bg-navy-950/75 backdrop-blur-sm">
        {user ? (
          <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.06]">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-brand-700 flex items-center justify-center text-xs font-bold shrink-0 ring-2 ring-white/15">
              {user.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-white truncate">{user.name}</div>
              <div className="text-[10px] text-emerald-300 font-medium capitalize flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3 h-3" />
                {user.role}
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="Sign Out"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenLogin}
            className="w-full py-2 px-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-xs font-semibold text-white transition"
          >
            Sign In as Admin
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="h-screen flex overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[278px] shrink-0 h-full shadow-xl z-30">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-[2px]" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-[284px] max-w-[85vw] h-full z-10">{renderSidebarContent()}</aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Mobile Topbar */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 sidebar-surface text-white shrink-0 border-b border-white/10">
          <button onClick={() => setMobileOpen(true)} className="p-1.5 rounded-lg hover:bg-white/10">
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display text-sm font-bold tracking-tight">BKM Industries CMS</span>
          <div className="w-8" />
        </header>

        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>

      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />

      {addingSection && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4" onClick={() => setAddingSection(null)}>
          <form
            onSubmit={handleCreateCustomPage}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Add Custom Page</h3>
              <button type="button" onClick={() => setAddingSection(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <p className="text-xs text-slate-500">
                Create a new dynamic page under <strong className="text-slate-800">{addingSection}</strong>. It will be saved to SQLite with full revision history, SEO, media picker, and live preview support.
              </p>
              <div>
                <label className="cms-label">Page Name</label>
                <input
                  autoFocus
                  required
                  type="text"
                  value={newPageName}
                  onChange={(e) => setNewPageName(e.target.value)}
                  placeholder="e.g. Sustainability & ESG"
                  className="cms-input"
                />
              </div>
            </div>
            <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
              <button type="button" onClick={() => setAddingSection(null)} className="cms-btn-secondary text-xs">Cancel</button>
              <button type="submit" className="cms-btn-accent text-xs">Create Page</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
