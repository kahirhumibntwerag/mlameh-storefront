import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext';
import { Header } from './components/Header';
import { WhatsAppPill } from './components/WhatsAppPill';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';

// Route-level & drawer-level code splitting for ultra-fast initial landing page load
const CatalogPage = lazy(() => import('./pages/CatalogPage').then((m) => ({ default: m.CatalogPage })));
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const BranchesPage = lazy(() => import('./pages/BranchesPage').then((m) => ({ default: m.BranchesPage })));
const SearchOverlay = lazy(() => import('./components/SearchOverlay').then((m) => ({ default: m.SearchOverlay })));
const BasketDrawer = lazy(() => import('./components/BasketDrawer').then((m) => ({ default: m.BasketDrawer })));
const SavedDrawer = lazy(() => import('./components/SavedDrawer').then((m) => ({ default: m.SavedDrawer })));
const LookModal = lazy(() => import('./components/LookModal').then((m) => ({ default: m.LookModal })));
const AccountModal = lazy(() => import('./components/AccountModal').then((m) => ({ default: m.AccountModal })));
const TryOnLibraryPage = lazy(() => import('./pages/TryOnLibraryPage').then((m) => ({ default: m.TryOnLibraryPage })));

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const ToastBanner: React.FC = () => {
  const { toast } = useStore();
  if (!toast) return null;
  return (
    <div className="fixed top-[66px] left-1/2 -translate-x-1/2 z-50 bg-[#141210] text-[#FAF9F7] border border-[#C4A882]/40 px-6 py-3 text-[10px] font-display font-medium tracking-[0.16em] uppercase shadow-xl animate-fade-in whitespace-nowrap">
      {toast}
    </div>
  );
};

const PageSkeleton: React.FC = () => (
  <div className="min-h-[80vh] bg-[#FAF9F7] px-5 sm:px-10 pt-12">
    <div className="h-7 w-56 mx-auto bsk-shimmer-light mb-10" />
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="aspect-[3/4] bsk-shimmer-light" />
      ))}
    </div>
  </div>
);

const LazyOverlays: React.FC = () => {
  const { isSearchOpen, isBasketOpen, isSavedOpen, isAccountOpen, activeLookId } = useStore();
  return (
    <Suspense fallback={null}>
      {isSearchOpen && <SearchOverlay />}
      {isBasketOpen && <BasketDrawer />}
      {isSavedOpen && <SavedDrawer />}
      {activeLookId && <LookModal />}
      {isAccountOpen && <AccountModal />}
    </Suspense>
  );
};

const AppShell: React.FC = () => {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const isPdp = location.pathname.startsWith('/product/');

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EE] text-[#191613]">
      <ScrollToTop />
      {/* Background content shell automatically receives `inert` + `aria-hidden` whenever any sidebar/modal opens */}
      <div id="app-main-shell" className="min-h-screen flex flex-col">
        <Header />
        <ToastBanner />

        {/* Homepage fills 100dvh; Desktop PDP starts cleanly at y=32px like live zara.com (no 84px top gap!) */}
        <div className={`flex-1 ${isHome ? '' : isPdp ? 'pt-[54px] lg:pt-0' : 'pt-[54px] lg:pt-[84px]'}`}>
          <Suspense fallback={<PageSkeleton />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/collection/:slug" element={<CatalogPage />} />
              <Route path="/product/:slug" element={<ProductDetailPage />} />
              <Route path="/try-ons" element={<TryOnLibraryPage />} />
              <Route path="/branches" element={<BranchesPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </Suspense>
        </div>

        {/* On Homepage Zara's full-viewport snap-scroll magazine owns its own Slide 7 editorial footer */}
        {!isHome && <Footer />}
        <WhatsAppPill />
      </div>
      <LazyOverlays />
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </BrowserRouter>
  );
}
