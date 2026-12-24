import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './components/Toast';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SidebarLayout } from './components/SidebarLayout';
import { LoginModal } from './components/LoginModal';
import { DashboardOverview } from './pages/DashboardOverview';
import { PageEditorContainer } from './pages/PageEditorContainer';
import { MediaLibraryPage } from './pages/MediaLibraryPage';
import { NavigationManagerPage } from './pages/NavigationManagerPage';
import { SeoManagerPage } from './pages/SeoManagerPage';
import { UserManagementPage } from './pages/UserManagementPage';
import { SettingsPage } from './pages/SettingsPage';
import { WebsitePreviewPage } from './pages/WebsitePreviewPage';
import { api, getStoredToken, setStoredToken } from './lib/api';
import type { CmsUser } from './types/cms';

function CmsShell() {
  const [user, setUser] = useState<CmsUser | null>({
    id: 1,
    name: 'Arjun Mehta',
    email: 'admin@bkmindustries.com',
    role: 'admin',
    department: 'Corporate Communications',
    status: 'active',
    lastLogin: null,
    createdAt: '',
  });
  const [loginOpen, setLoginOpen] = useState(false);

  useEffect(() => {
    const token = getStoredToken();
    if (token) {
      api
        .me()
        .then((res) => setUser(res.user))
        .catch(() => setStoredToken(null));
    }
  }, []);

  const handleLogout = async () => {
    await api.logout().catch(() => {});
    setStoredToken(null);
    setUser(null);
    setLoginOpen(true);
  };

  return (
    <>
      <SidebarLayout user={user} onLogout={handleLogout} onOpenLogin={() => setLoginOpen(true)}>
        <Routes>
          <Route path="/" element={<DashboardOverview />} />
          <Route path="/content/:section/:slug" element={<PageEditorContainer />} />
          <Route path="/media" element={<MediaLibraryPage />} />
          <Route path="/navigation" element={<NavigationManagerPage />} />
          <Route path="/seo" element={<SeoManagerPage />} />
          <Route path="/users" element={<UserManagementPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </SidebarLayout>

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} onSuccess={(u) => setUser(u)} />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/preview/:section/:slug" element={<WebsitePreviewPage />} />
            <Route path="/*" element={<CmsShell />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </ErrorBoundary>
  );
}
