import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';

import { PreferencesProvider } from './context/PreferencesProvider';
import { ReadingProvider } from './context/ReadingProvider';
import { ToastProvider } from './context/ToastProvider';
import { HomePage } from './pages/HomePage';

const WritePage = lazy(() =>
  import('./pages/WritePage').then((module) => ({ default: module.WritePage })),
);
const PlaygroundPage = lazy(() =>
  import('./pages/PlaygroundPage').then((module) => ({ default: module.PlaygroundPage })),
);
const AnalyzerPage = lazy(() =>
  import('./pages/AnalyzerPage').then((module) => ({ default: module.AnalyzerPage })),
);
const GalleryPage = lazy(() =>
  import('./pages/GalleryPage').then((module) => ({ default: module.GalleryPage })),
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((module) => ({ default: module.SettingsPage })),
);
const DocsPage = lazy(() =>
  import('./pages/DocsPage').then((module) => ({ default: module.DocsPage })),
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((module) => ({ default: module.AboutPage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })),
);

function PageFallback() {
  return (
    <div className="container-nf py-16" role="status" aria-live="polite">
      <div className="h-4 w-24 animate-pulse rounded bg-surface-2" />
      <div className="mt-4 h-10 w-2/3 animate-pulse rounded bg-surface-2" />
      <div className="mt-3 h-4 w-1/2 animate-pulse rounded bg-surface-2" />
      <span className="sr-only">Loading page…</span>
    </div>
  );
}

const TITLES: Record<string, string> = {
  '/': 'Type it. Hand it in',
  '/write': 'Handwriting studio',
  '/playground': 'Playground',
  '/analyzer': 'Readability analyzer',
  '/gallery': 'Font gallery',
  '/settings': 'Profiles & settings',
  '/docs': 'Docs',
  '/about': 'About',
};

function RouteEffects() {
  const location = useLocation();
  const mainRef = useRef<HTMLElement | null>(null);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    const title = TITLES[location.pathname] ?? 'Page not found';
    document.title = `${title} · NeuroFont`;

    const target = window.setTimeout(() => {
      setAnnouncement(`${title} page loaded`);
      if (location.hash) {
        const element = document.getElementById(location.hash.replace(/^#/, ''));
        if (element) {
          element.scrollIntoView({ block: 'start' });
          mainRef.current?.focus({ preventScroll: true });
          return;
        }
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      mainRef.current?.focus({ preventScroll: true });
    }, 0);

    return () => window.clearTimeout(target);
  }, [location.pathname, location.hash]);

  return (
    <>
      <main id="main" ref={mainRef} tabIndex={-1} className="flex-1 outline-none">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/write" element={<WritePage />} />
            <Route path="/playground" element={<PlaygroundPage />} />
            <Route path="/analyzer" element={<AnalyzerPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/docs" element={<DocsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </>
  );
}

function SkipLink() {
  return (
    <a
      className="skip-link"
      href="#main"
      onClick={(event) => {
        event.preventDefault();
        const main = document.getElementById('main');
        main?.focus();
        main?.scrollIntoView({ block: 'start' });
      }}
    >
      Skip to content
    </a>
  );
}

export function App() {
  return (
    <PreferencesProvider>
      <ToastProvider>
        <ReadingProvider>
          <HashRouter>
            <div className="flex min-h-dvh flex-col bg-canvas">
              <SkipLink />
              <Header />
              <RouteEffects />
              <Footer />
            </div>
          </HashRouter>
        </ReadingProvider>
      </ToastProvider>
    </PreferencesProvider>
  );
}
