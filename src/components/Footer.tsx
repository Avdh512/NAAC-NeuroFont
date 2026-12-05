import { Link } from 'react-router-dom';
import { ArrowUpRight, Github } from 'lucide-react';
import { Logo } from './ui/Logo';
import { APP_VERSION, REPO_URL } from '../core/meta';

export function Footer() {
  return (
    <footer className="mt-20 border-t-2 border-ink bg-ink text-canvas">
      <div className="container-nf grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr,1fr,1fr,1fr]">
        <div>
          <Link to="/" className="inline-flex items-center gap-2.5">
            <Logo className="h-9 w-9" />
            <span className="font-display text-2xl font-semibold text-canvas">NeuroFont</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-canvas/85">
            The handwriting converter that started this project, rebuilt with open fonts and real
            exports — plus a readability lab for the text you actually have to read.
          </p>
          <p className="mt-4 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-canvas/80">
            No accounts · no tracking · local-first
          </p>
        </div>

        <nav aria-label="Product">
          <h2 className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.18em] text-canvas/80">
            Product
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link className="text-canvas/85 hover:text-inverse-accent" to="/write">
                Handwriting studio
              </Link>
            </li>
            <li>
              <Link className="text-canvas/85 hover:text-inverse-accent" to="/playground">
                Reading playground
              </Link>
            </li>
            <li>
              <Link className="text-canvas/85 hover:text-inverse-accent" to="/analyzer">
                Readability analyzer
              </Link>
            </li>
            <li>
              <Link className="text-canvas/85 hover:text-inverse-accent" to="/gallery">
                Font gallery
              </Link>
            </li>
            <li>
              <Link className="text-canvas/85 hover:text-inverse-accent" to="/settings">
                Profiles
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Project">
          <h2 className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.18em] text-canvas/80">
            Project
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link className="text-canvas/85 hover:text-inverse-accent" to="/about">
                About &amp; credits
              </Link>
            </li>
            <li>
              <Link className="text-canvas/85 hover:text-inverse-accent" to="/docs">
                Docs &amp; API
              </Link>
            </li>
            <li>
              <a
                className="text-canvas/85 hover:text-inverse-accent"
                href={`${REPO_URL}/blob/main/docs/accessibility.md`}
                target="_blank"
                rel="noreferrer noopener"
              >
                Accessibility statement
              </a>
            </li>
            <li>
              <a
                className="inline-flex items-center gap-1.5 text-canvas/85 hover:text-inverse-accent"
                href={REPO_URL}
                target="_blank"
                rel="noreferrer noopener"
              >
                <Github className="h-4 w-4" aria-hidden="true" /> Source
              </a>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.18em] text-canvas/80">
            Built with
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-canvas/85">
            <li>React · Vite · TypeScript</li>
            <li>Canvas 2D · jsPDF</li>
            <li>Express · Zod · OpenAPI</li>
            <li>Vitest · Testing Library</li>
          </ul>
          <a
            className="mt-5 inline-flex items-center gap-1 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-inverse-accent hover:underline"
            href={`${REPO_URL}/blob/main/CHANGELOG.md`}
            target="_blank"
            rel="noreferrer noopener"
          >
            Changelog <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="border-t border-canvas/15">
        <div className="container-nf flex flex-col items-start justify-between gap-2 py-5 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-canvas/80 sm:flex-row sm:items-center">
          <p>MIT licensed · v{APP_VERSION} · fonts under SIL OFL 1.1</p>
          <p>Type it. Hand it in. Then make it easier to read.</p>
        </div>
      </div>
    </footer>
  );
}
