import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { PageLoader } from '@/components/ui/Spinner';
import { CartDrawer } from '@/features/cart/components/CartDrawer';
import { Footer } from './Footer';
import { Header } from './Header';

/** The frame around every page: header, page content, footer and the cart drawer. */
export function MainLayout() {
  useScrollToTopOnNavigation();

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow"
      >
        Skip to content
      </a>

      <Header />

      {/* At least one screen tall: the footer then starts below the fold, instead of being
          visible under a loading page and jumping down when the content arrives. */}
      <main
        id="main-content"
        className="mx-auto min-h-screen w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8"
      >
        {/* Shown while the code of a lazy-loaded page is being downloaded. */}
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}

/** A new page should start at the top, like a normal page load. */
function useScrollToTopOnNavigation() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
}
