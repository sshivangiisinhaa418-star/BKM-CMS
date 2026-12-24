import type {
  AuditLog,
  CmsPage,
  CmsUser,
  DashboardData,
  MediaFolder,
  MediaItem,
  NavigationItem,
  PageRevision,
  SystemDiagnostics,
} from '../types/cms';

const TOKEN_KEY = 'bkm_cms_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<{ token: string; user: CmsUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<{ user: CmsUser }>('/api/auth/me'),
  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  // Dashboard
  getDashboard: () => request<DashboardData>('/api/dashboard'),

  // Pages
  listPages: (full = false) => request<{ pages: CmsPage[] }>(`/api/pages${full ? '?full=1' : ''}`),
  getPage: (section: string, slug: string) => request<{ page: CmsPage }>(`/api/pages/${section}/${slug}`),
  createPage: (payload: { sectionSlug: string; pageLabel: string; pageTitle?: string; mainHeading?: string }) =>
    request<{ page: CmsPage }>('/api/pages', { method: 'POST', body: JSON.stringify(payload) }),
  deletePage: (section: string, slug: string) =>
    request<{ ok: boolean }>(`/api/pages/${section}/${slug}`, { method: 'DELETE' }),
  savePage: (section: string, slug: string, payload: Record<string, any>) =>
    request<{ page: CmsPage }>(`/api/pages/${section}/${slug}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  discardDraft: (section: string, slug: string) =>
    request<{ page: CmsPage }>(`/api/pages/${section}/${slug}/discard-draft`, {
      method: 'POST',
    }),
  getRevisions: (section: string, slug: string) =>
    request<{ revisions: PageRevision[] }>(`/api/pages/${section}/${slug}/revisions`),
  restoreRevision: (section: string, slug: string, revId: number) =>
    request<{ page: CmsPage }>(`/api/pages/${section}/${slug}/revisions/${revId}/restore`, {
      method: 'POST',
    }),

  // Global quick search (Ctrl+K)
  quickSearch: (q: string) =>
    request<{
      pages: Array<{ sectionSlug: string; sectionLabel: string; pageSlug: string; pageLabel: string; status: string; route: string }>;
      media: Array<{ id: number; displayName: string; url: string; mediaType: string }>;
      users: Array<{ id: number; name: string; email: string; role: string }>;
    }>(`/api/search?q=${encodeURIComponent(q)}`),

  // Media
  listFolders: () => request<{ folders: MediaFolder[] }>('/api/media/folders'),
  createFolder: (name: string) =>
    request<{ folder: MediaFolder }>('/api/media/folders', {
      method: 'POST',
      body: JSON.stringify({ name }),
    }),
  deleteFolder: (id: number) => request<{ ok: boolean }>(`/api/media/folders/${id}`, { method: 'DELETE' }),
  listMedia: (params?: { type?: string; folderId?: string | number; search?: string; unusedOnly?: boolean }) => {
    const qs = new URLSearchParams();
    if (params?.type) qs.set('type', params.type);
    if (params?.folderId !== undefined && params.folderId !== '') qs.set('folderId', String(params.folderId));
    if (params?.search) qs.set('search', params.search);
    if (params?.unusedOnly) qs.set('unusedOnly', '1');
    return request<{ items: MediaItem[] }>(`/api/media?${qs.toString()}`);
  },
  uploadMedia: (file: File, meta?: { displayName?: string; altText?: string; folderId?: number | null }) => {
    const form = new FormData();
    form.append('file', file);
    if (meta?.displayName) form.append('displayName', meta.displayName);
    if (meta?.altText) form.append('altText', meta.altText);
    if (meta?.folderId) form.append('folderId', String(meta.folderId));
    return request<{ item: MediaItem }>('/api/media/upload', { method: 'POST', body: form });
  },
  updateMedia: (id: number, payload: { displayName?: string; altText?: string; folderId?: number | null }) =>
    request<{ item: MediaItem }>(`/api/media/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  replaceMedia: (id: number, file: File) => {
    const form = new FormData();
    form.append('file', file);
    return request<{ item: MediaItem }>(`/api/media/${id}/replace`, { method: 'POST', body: form });
  },
  deleteMedia: (id: number, force = false) =>
    request<{ ok: boolean }>(`/api/media/${id}${force ? '?force=1' : ''}`, { method: 'DELETE' }),

  // Navigation
  listNavigation: () => request<{ items: NavigationItem[] }>('/api/navigation'),
  createNavigation: (payload: Partial<NavigationItem>) =>
    request<{ id: number }>('/api/navigation', { method: 'POST', body: JSON.stringify(payload) }),
  updateNavigation: (id: number, payload: Partial<NavigationItem>) =>
    request<{ ok: boolean }>(`/api/navigation/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  reorderNavigation: (items: Array<{ id: number; sortOrder: number }>) =>
    request<{ ok: boolean }>('/api/navigation/reorder', { method: 'POST', body: JSON.stringify({ items }) }),
  deleteNavigation: (id: number) => request<{ ok: boolean }>(`/api/navigation/${id}`, { method: 'DELETE' }),

  // Users
  listUsers: () => request<{ users: CmsUser[] }>('/api/users'),
  createUser: (payload: Record<string, any>) =>
    request<{ id: number }>('/api/users', { method: 'POST', body: JSON.stringify(payload) }),
  updateUser: (id: number, payload: Record<string, any>) =>
    request<{ ok: boolean }>(`/api/users/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteUser: (id: number) => request<{ ok: boolean }>(`/api/users/${id}`, { method: 'DELETE' }),

  // Settings & Audit
  getSettings: () => request<{ settings: Record<string, any> }>('/api/settings'),
  saveSetting: (key: string, value: Record<string, any>) =>
    request<{ ok: boolean; key: string; value: any }>(`/api/settings/${key}`, {
      method: 'PUT',
      body: JSON.stringify(value),
    }),
  getAuditLogs: () => request<{ logs: AuditLog[] }>('/api/audit-logs'),
  getDiagnostics: () => request<SystemDiagnostics>('/api/system/diagnostics'),
  restoreBackup: (snapshot: Record<string, any>) =>
    request<{ ok: boolean; restoredPages: number }>('/api/backup/restore', {
      method: 'POST',
      body: JSON.stringify(snapshot),
    }),
  testWebhook: (webhookUrl: string) =>
    request<{ ok: boolean; status?: number; statusText?: string; error?: string; latencyMs: number }>('/api/settings/test-webhook', {
      method: 'POST',
      body: JSON.stringify({ webhookUrl }),
    }),

  // Public preview
  getPublicPage: (section: string, slug: string, preview = true) =>
    request<any>(`/api/public/pages/${section}/${slug}${preview ? '?preview=1' : ''}`),
  getPublicNav: () => request<{ header: any[]; footer: any[] }>('/api/public/navigation'),
  getPublicSettings: () => request<{ general?: Record<string, any>; seo?: Record<string, any> }>('/api/public/settings'),
};
