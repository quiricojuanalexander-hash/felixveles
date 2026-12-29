import { X } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SiteFooter, TopHeader } from './components/Layout';
import { PlatformProvider, usePlatform } from './context/PlatformContext';
import { ProductsShowcase } from './components/ProductsSection';
import { HomePage } from './pages/HomePage';
import { AcademyPage } from './pages/AcademyPage';
import { AssistantPage } from './pages/AssistantPage';
import { OfficePage } from './pages/OfficePage';
import { AdminPage } from './pages/AdminPage';

function PlatformShell() {
  const { route, toast, authError, clearAuthError } = usePlatform();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#141D19]">
      <TopHeader />

      {authError && (
        <div className="bg-[#FDF2F2] border-b border-[#F5C6C6] px-6 py-3 flex items-center justify-between gap-4 text-xs text-[#991B1B]">
          <span>{authError}</span>
          <button
            type="button"
            onClick={clearAuthError}
            className="p-1 cursor-pointer"
            aria-label="Cerrar aviso"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <main className="flex-1">
        {(route === 'home' || route === 'invite') && <HomePage />}
        {route === 'products' && <ProductsShowcase standalone />}
        {route === 'academy' && <AcademyPage />}
        {route === 'assistant' && <AssistantPage />}
        {route === 'office' && <OfficePage />}
        {route === 'admin' && <AdminPage />}
      </main>

      <SiteFooter />

      {toast && (
        <div
          className="fixed bottom-5 right-5 z-50 bg-[#121B17] text-white px-5 py-3 text-xs font-medium border border-white/10 shadow-lg no-print"
          role="status"
          aria-live="polite"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PlatformProvider>
        <PlatformShell />
      </PlatformProvider>
    </ErrorBoundary>
  );
}
