import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { useEffect, useCallback } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { SearchDialog } from '@/components/shared/SearchDialog';
import { useAppStore } from '@/store';
import { HomePage } from '@/pages/HomePage';
import { DashboardPage } from '@/pages/DashboardPage';
import { RoadmapsPage } from '@/pages/RoadmapsPage';
import { DocumentationPage } from '@/pages/DocumentationPage';
import { ResourcesPage } from '@/pages/ResourcesPage';
import { BookmarksPage } from '@/pages/BookmarksPage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { ProfilePage } from '@/pages/ProfilePage';

function DocsLayout() {
  const sidebarOpen = useAppStore(s => s.sidebarOpen);
  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <Sidebar />
      <main className="flex-1 p-6 lg:p-8 transition-all duration-300" style={{ marginLeft: sidebarOpen ? 280 : 0 }}>
        <DocumentationPage />
      </main>
    </div>
  );
}

function RootLayout() {
  const { setSearchOpen, theme } = useAppStore();

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light');
  }, [theme]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setSearchOpen(true); }
    if (e.key === 'Escape') setSearchOpen(false);
  }, [setSearchOpen]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="min-h-screen relative">
      <div className="aurora" />
      <div className="relative z-10">
        <Navbar />
        <SearchDialog />
        <main className="pt-16">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<RootLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/roadmaps" element={<RoadmapsPage />} />
          <Route path="/resources" element={<ResourcesPage />} />
          <Route path="/bookmarks" element={<BookmarksPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/docs/*" element={<DocsLayout />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
