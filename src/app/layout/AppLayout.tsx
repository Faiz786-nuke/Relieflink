import { Suspense, useEffect, useRef } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { DonationProvider } from '@/features/donations/DonationProvider';
import { ChatProvider } from '@/features/support/ChatProvider';
import { Loading } from '@/shared/ui/QueryState';
import { Footer } from './Footer';
import { Header } from './Header';

/** Moves focus to the new page after navigation, or to the linked section. */
function useFocusOnNavigate() {
  const { pathname, hash } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (hash) {
      // The target may still be loading; look for it briefly.
      let tries = 0;
      const timer = setInterval(() => {
        const target = document.getElementById(hash.slice(1));
        target?.scrollIntoView();
        if (target || ++tries > 20) clearInterval(timer);
      }, 50);
      return () => clearInterval(timer);
    }
    if (!firstRender.current) mainRef.current?.focus({ preventScroll: true });
    firstRender.current = false;
  }, [pathname, hash]);
  return mainRef;
}

export function AppLayout() {
  const mainRef = useFocusOnNavigate();
  return (
    <DonationProvider>
      <ChatProvider>
        <a href="#main" className="sr-only z-50 rounded-control bg-ink px-4 py-2 text-canvas focus:not-sr-only focus:fixed focus:left-4 focus:top-3">Skip to content</a>
        <div className="flex min-h-dvh flex-col">
          <aside aria-label="Demo notice" className="bg-ink px-4 py-1.5 text-center text-sm text-canvas">
            Demo project with sample data. No real payments or aid requests.
          </aside>
          <Header />
          <main id="main" ref={mainRef} tabIndex={-1} className="flex-1 outline-none">
            <Suspense fallback={<Loading />}><Outlet /></Suspense>
          </main>
          <Footer />
        </div>
        <ScrollRestoration />
      </ChatProvider>
    </DonationProvider>
  );
}
