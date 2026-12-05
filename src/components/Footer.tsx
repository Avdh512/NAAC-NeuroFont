import { Link } from 'react-router-dom';
import { Github, Heart } from 'lucide-react';
import { Logo } from './ui/Logo';
import { APP_VERSION, REPO_URL } from '../core/meta';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-surface">
      <div className="container-nf grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <Link to="/" className="inline-flex items-center gap-2.5" aria-label="NeuroFont home">
            <Logo className="h-8 w-8" />
            <span className="font-display text-lg font-semibold">NeuroFont</span>
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            The handwriting converter that started this project, rebuilt with open fonts and real
            exports — plus a readability lab for the text you actually have to read.
          </p>
          <p className="mt-3 text-xs text-muted">
            No accounts. No tracking. Your text and profiles stay in your browser.
          </p>
        </div>

        <nav aria-label="Product">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Product</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link className="text-ink hover:text-brand" to="/write">
                Handwriting studio
              </Link>
            </li>
            <li>
              <Link className="text-ink hover:text-brand" to="/playground">
                Reading playground
              </Link>
            </li>
            <li>
              <Link className="text-ink hover:text-brand" to="/analyzer">
                Readability analyzer
              </Link>
            </li>
            <li>
              <Link className="text-ink hover:text-brand" to="/gallery">
                Font gallery
              </Link>
            </li>
            <li>
              <Link className="text-ink hover:text-brand" to="/settings">
                Profiles
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Project">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Project</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link className="text-ink hover:text-brand" to="/about">
                About &amp; credits
              </Link>
            </li>
            <li>
              <Link className="text-ink hover:text-brand" to="/docs">
                Docs &amp; API
              </Link>
            </li>
            <li>
              <a
                className="text-ink hover:text-brand"
                href={`${REPO_URL}/blob/main/docs/accessibility.md`}
                target="_blank"
                rel="noreferrer noopener"
              >
                Accessibility statement
              </a>
            </li>
            <li>
              <a
                className="inline-flex items-center gap-1.5 text-ink hover:text-brand"
                href={REPO_URL}
                target="_blank"
                rel="noreferrer noopener"
              >
                <Github className="h-4 w-4" aria-hidden="true" /> Source
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-line">
        <div className="container-nf flex flex-col items-start justify-between gap-2 py-5 text-xs text-muted sm:flex-row sm:items-center">
          <p>MIT licensed · v{APP_VERSION} · Fonts under SIL OFL 1.1</p>
          <p className="inline-flex items-center gap-1.5">
            Rebuilt with care <Heart className="h-3.5 w-3.5 text-danger" aria-hidden="true" /> for
            readers who work harder than the text.
          </p>
        </div>
      </div>
    </footer>
  );
}
