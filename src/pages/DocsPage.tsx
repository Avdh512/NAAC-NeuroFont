import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Boxes,
  Code2,
  Command,
  FlaskConical,
  Puzzle,
  ShieldCheck,
} from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { CopyButton } from '../components/CopyButton';
import { Badge } from '../components/ui/Badge';
import { LinkButton } from '../components/ui/Button';
import { APP_VERSION, REPO_URL } from '../core/meta';

const SECTIONS = [
  { id: 'quickstart', label: 'Quick start' },
  { id: 'write', label: 'Handwriting studio' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'subsystems', label: 'Subsystems' },
  { id: 'api', label: 'REST API' },
  { id: 'accessibility', label: 'Accessibility' },
  { id: 'research', label: 'Research' },
  { id: 'extension', label: 'Extension' },
  { id: 'legacy', label: 'Legacy archive' },
  { id: 'license', label: 'License & credits' },
];

function CodeBlock({ code, label }: { code: string; label: string }) {
  return (
    <div className="mt-3">
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-muted">{label}</span>
        <CopyButton text={code} label="Copy" copiedLabel="Copied" />
      </div>
      <pre className="code-block">{code}</pre>
    </div>
  );
}

function DocSection({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-24 border-t border-ink/25 pt-6"
      aria-labelledby={`${id}-title`}
    >
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={`${id}-title`} className="mt-2 text-2xl sm:text-3xl">
        {title}
      </h2>
      <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted">{children}</div>
    </section>
  );
}

export function DocsPage() {
  const [active, setActive] = useState(SECTIONS[0]!.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-20% 0px -65% 0px' },
    );
    for (const section of SECTIONS) {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <PageShell
      eyebrow="Docs"
      title="Everything the code actually does."
      description="Setup, architecture, subsystem boundaries, API contracts, accessibility limits and the legacy archive. No features are described that are not in the repository."
      actions={
        <>
          <Badge tone="brand">v{APP_VERSION}</Badge>
          <a
            className="text-sm font-semibold text-brand underline decoration-1 underline-offset-2"
            href={REPO_URL}
            target="_blank"
            rel="noreferrer noopener"
          >
            Source on GitHub
          </a>
        </>
      }
    >
      <div className="grid gap-8 lg:grid-cols-[13rem,minmax(0,1fr)]">
        <nav aria-label="Documentation sections" className="self-start lg:sticky lg:top-24">
          <p className="mb-3 border-b border-line pb-2 font-mono text-[0.6rem] font-bold uppercase tracking-[0.16em] text-muted">
            Index
          </p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 lg:flex-col lg:gap-0">
            {SECTIONS.map((section, index) => (
              <li key={section.id}>
                <button
                  type="button"
                  onClick={() => {
                    document.getElementById(section.id)?.scrollIntoView({ block: 'start' });
                    setActive(section.id);
                  }}
                  aria-current={active === section.id ? 'location' : undefined}
                  className={`flex w-full items-baseline gap-2 border-l-2 px-3 py-2 text-left font-heading text-sm transition-colors ${
                    active === section.id
                      ? 'border-accent font-semibold text-ink'
                      : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  <span className="font-mono text-[0.55rem] opacity-60">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {section.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 space-y-8">
          <DocSection id="quickstart" eyebrow="Start here" title="Quick start">
            <p>
              Node 20.19+ is required for the Vite 8 toolchain. Nothing needs a database, an account
              or a secret.
            </p>
            <CodeBlock
              label="Local development"
              code={`git clone https://github.com/Avdh512/NAAC-NeuroFont.git
cd NAAC-NeuroFont
npm install
npm run dev        # web app at http://localhost:5173
npm run api        # API + Swagger at http://localhost:8787/docs`}
            />
            <CodeBlock
              label="Verify the build"
              code={`npm run lint
npm run typecheck
npm run test
npm run build`}
            />
            <CodeBlock
              label="Docker (web + API in one container)"
              code={`docker compose up --build
# http://localhost:8787`}
            />
            <p>
              The browser analyzer works without the API. The API is optional and is only contacted
              when you press “Run via API” (or another tool calls it directly).
            </p>
          </DocSection>

          <DocSection id="write" eyebrow="The main tool" title="Text in, handwritten page out">
            <p>
              <Link to="/write" className="font-semibold text-brand underline underline-offset-2">
                Open the studio
              </Link>{' '}
              and type an answer. Choose one of five open hands (or upload a TTF/OTF/WOFF), set the
              ink and paper, toggle rules, the margin and the date, then adjust size, line spacing,
              top offset and word spacing.
            </p>
            <ul>
              <li>
                <strong className="text-ink">Layout:</strong> A4 1240×1754 or US Letter 1275×1650 at
                ~150 dpi. The default A4 preset fits 26 lines per page; text wraps, over-long tokens
                split, and pages are generated automatically.
              </li>
              <li>
                <strong className="text-ink">Exports:</strong> PNG of the current page, PDF of every
                page (lazy-loaded jsPDF), or a CSS rule for the chosen hand. Files are named with
                the date.
              </li>
              <li>
                <strong className="text-ink">Scanned lighting:</strong> deterministic paper grain, a
                a strong top-to-bottom scan shadow, a side shade and grain. It is a toggle, not a
                forced filter.
              </li>
              <li>
                <strong className="text-ink">Custom fonts:</strong> parsed by the browser’s FontFace
                API, capped at 8 MB, held for the session and never uploaded. The bytes are not
                persisted with the preset.
              </li>
              <li>
                <strong className="text-ink">Accessibility:</strong> the canvas is a labelled image
                with a page/line summary; the source text remains in a labelled textarea; export
                buttons report progress through an <code className="font-mono">aria-live</code>{' '}
                region.
              </li>
            </ul>
            <p className="text-xs">
              Deeper detail:{' '}
              <a
                className="font-semibold text-brand underline underline-offset-2"
                href={`${REPO_URL}/blob/main/docs/handwriting-engine.md`}
                target="_blank"
                rel="noreferrer noopener"
              >
                docs/handwriting-engine.md
              </a>
              . The studio is for notes, drafts and practice — check your school’s rules before
              submitting generated handwriting as your own.
            </p>
          </DocSection>

          <DocSection
            id="architecture"
            eyebrow="Under the hood"
            title="One TypeScript core, three consumers"
          >
            <div className="grid gap-px border border-line bg-line sm:grid-cols-3">
              <div className="bg-brand/10 p-4">
                <p className="flex items-center gap-2 font-mono text-[0.62rem] font-bold uppercase tracking-[0.1em] text-ink">
                  <Boxes className="h-4 w-4" aria-hidden="true" /> src/core
                </p>
                <p className="mt-2 text-xs">
                  Readability, contrast, presets, profiles, audits, samples. Pure functions, no DOM.
                </p>
              </div>
              <div className="bg-surface p-4">
                <p className="flex items-center gap-2 font-mono text-[0.62rem] font-bold uppercase tracking-[0.1em] text-ink">
                  <Code2 className="h-4 w-4" aria-hidden="true" /> src/pages
                </p>
                <p className="mt-2 text-xs">
                  React 19 + Vite. Uses the core directly; scores never wait for a network call.
                </p>
              </div>
              <div className="bg-surface p-4">
                <p className="flex items-center gap-2 font-mono text-[0.62rem] font-bold uppercase tracking-[0.1em] text-ink">
                  <Command className="h-4 w-4" aria-hidden="true" /> api + extension
                </p>
                <p className="mt-2 text-xs">
                  Express 5 exposes the same functions; the MV3 extension applies a saved preset to
                  other tabs.
                </p>
              </div>
            </div>
            <p>
              The API returns the same report object the UI computes, so a test can compare them.
              Presets are normalised at every boundary (localStorage, JSON import, request body) —
              invalid values are clamped, not trusted.
            </p>
            <ul>
              <li>
                <strong className="text-ink">Frontend:</strong> React 19, Vite 8, TypeScript,
                Tailwind CSS 3, React Router 7 (hash routing for GitHub Pages).
              </li>
              <li>
                <strong className="text-ink">Core:</strong> zero-dependency formulas and validators;
                Zod schemas at the I/O edge.
              </li>
              <li>
                <strong className="text-ink">API:</strong> Express 5, express-rate-limit, Swagger
                UI, in-memory demo profile store.
              </li>
              <li>
                <strong className="text-ink">Tooling:</strong> Vitest 5, Testing Library, ESLint 9,
                Prettier, GitHub Actions, Docker.
              </li>
            </ul>
          </DocSection>

          <DocSection
            id="subsystems"
            eyebrow="Modules"
            title="Seven subsystems with separate responsibilities"
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
                <caption className="sr-only">
                  NeuroFont subsystems, code locations and tests
                </caption>
                <thead>
                  <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
                    <th scope="col" className="py-2 pr-3">
                      Subsystem
                    </th>
                    <th scope="col" className="py-2 pr-3">
                      Code
                    </th>
                    <th scope="col" className="py-2">
                      Responsibility
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    [
                      'Handwriting engine',
                      'src/core/handwriting.ts, src/lib/handwriting-render.ts',
                      'Wrap, paginate, draw paper, PNG/PDF export',
                    ],
                    [
                      'Font engine',
                      'src/core/typography.ts, scripts/export-fonts.mjs',
                      'Registry, weights, spacing presets, CSS export, WOFF2/TTF pack',
                    ],
                    [
                      'Readability analyzer',
                      'src/core/readability.ts',
                      'Six formulas, surface stats, sentence diagnostics, suggestions',
                    ],
                    [
                      'Personal profiles',
                      'src/core/profiles.ts',
                      'Versioned schema, localStorage, JSON import/export',
                    ],
                    [
                      'Accessibility checker',
                      'src/core/accessibility.ts, src/lib/pageAudit.ts',
                      'Ten setup checks plus computed-style page audit',
                    ],
                    [
                      'REST API',
                      'api/app.ts, api/openapi.ts',
                      'Validation, rate limits, OpenAPI, fonts and profiles',
                    ],
                    [
                      'Research',
                      'research/measure_fonts.py',
                      'Font metrics, CSV/JSON output, SVG charts, study protocol',
                    ],
                  ].map(([name, code, responsibility]) => (
                    <tr key={name} className="border-b border-line/70 align-top">
                      <th scope="row" className="py-3 pr-3 font-semibold text-ink">
                        {name}
                      </th>
                      <td className="py-3 pr-3 font-mono text-xs text-muted">{code}</td>
                      <td className="py-3 text-muted">{responsibility}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs">
              The optional browser extension lives in <code className="font-mono">extension/</code>{' '}
              and is not part of the web bundle. See{' '}
              <a
                className="font-semibold text-brand underline underline-offset-2"
                href="#extension"
                onClick={(event) => {
                  event.preventDefault();
                  document.getElementById('extension')?.scrollIntoView({ block: 'start' });
                }}
              >
                the extension section
              </a>
              .
            </p>
          </DocSection>

          <DocSection
            id="api"
            eyebrow="REST API"
            title="Five endpoints, validated and rate-limited"
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
                <caption className="sr-only">API endpoints</caption>
                <thead>
                  <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
                    <th scope="col" className="py-2 pr-3">
                      Method
                    </th>
                    <th scope="col" className="py-2 pr-3">
                      Path
                    </th>
                    <th scope="col" className="py-2">
                      Purpose
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['GET', '/api/health', 'Status, version, uptime'],
                    ['GET', '/api/fonts', 'Font metadata + WOFF2/TTF paths'],
                    ['POST', '/api/analyze', 'Readability report + setup audit + contrast'],
                    ['GET/POST', '/api/profiles', 'List or create demo profiles (in-memory)'],
                    [
                      'GET/PUT/DELETE',
                      '/api/profiles/:id',
                      'Read, update or delete a demo profile',
                    ],
                  ].map(([method, path, purpose]) => (
                    <tr key={path} className="border-b border-line/70 align-top">
                      <td className="py-2 pr-3 font-mono text-xs font-semibold text-brand">
                        {method}
                      </td>
                      <td className="py-2 pr-3 font-mono text-xs text-ink">{path}</td>
                      <td className="py-2 text-muted">{purpose}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <CodeBlock
              label="Analyze with curl"
              code={`curl -s http://localhost:8787/api/analyze \\
  -H "Content-Type: application/json" \\
  -d '{"text":"Short sentences are easier to read. This one is short."}' \\
  | jq '{ease: .readability.scores.fleschReadingEase, grade: .audit.grade}'`}
            />
            <CodeBlock
              label="Health and fonts"
              code={`curl -s http://localhost:8787/api/health
curl -s http://localhost:8787/api/fonts | jq '.fonts[].name'`}
            />
            <p>
              OpenAPI 3.1 is served at <code className="font-mono">/openapi.json</code> and Swagger
              UI at <code className="font-mono">/docs</code> when the API is running. Requests are
              capped at 64kb, text at 20,000 characters, 60 requests/minute per IP (30/minute for
              analysis), and the demo profile store holds at most 50 entries. It resets when the
              process restarts.
            </p>
            <p className="text-xs">
              The API is not deployed publicly. On GitHub Pages the app runs entirely in the
              browser; the API ships in the Docker image and can be hosted separately by setting{' '}
              <code className="font-mono">VITE_API_URL</code>.
            </p>
          </DocSection>

          <DocSection
            id="accessibility"
            eyebrow="Statement"
            title="Targeting WCAG 2.2 AA — and saying what is not done"
          >
            <p>
              <strong className="text-ink">Scope:</strong> the web interface, reading presets and
              downloadable assets. NeuroFont is a reading-comfort tool, not a medical device,
              diagnostic, or a substitute for an individual assessment.
            </p>
            <ul>
              <li>
                Text/background pairs used for copy meet or exceed 4.5:1 in light, dark and
                high-contrast themes. A unit test parses{' '}
                <code className="font-mono">src/styles/tokens.css</code> and fails below AA.
              </li>
              <li>
                All interactive controls are native buttons, links, inputs or selects. A skip link
                and landmarks are present; route changes move focus to{' '}
                <code className="font-mono">main</code>.
              </li>
              <li>
                Focus is always visible (3px outline, offset). The accessibility panel offers
                interface text scaling, high contrast and reduced motion.
              </li>
              <li>
                Animations are brief and disabled by the OS preference or the in-app toggle. No
                content flashes.
              </li>
              <li>
                Reading panes respect the preset’s own AA-checked colours; the analyzer reports
                contrast failures and suggests a compliant ink.
              </li>
              <li>
                The handwriting preview is a labelled image with a page/line summary; the editable
                source text keeps the full text alternative.
              </li>
              <li>
                The page auditor checks computed contrast, line height and estimated line length,
                and labels itself a smoke test.
              </li>
            </ul>
            <p>
              <strong className="text-ink">Known limits:</strong> automated checks cover maybe a
              third of WCAG issues. There is no formal third-party audit, no axe-core run in CI yet,
              and no screen-reader matrix beyond manual testing with browser defaults. Hindi
              readability is intentionally not scored with English formulas. Report accessibility
              bugs through the repository issue template.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <LinkButton to="/analyzer#checks" variant="secondary" size="sm">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Run the setup audit
              </LinkButton>
              <a
                className="btn btn-ghost btn-sm"
                href={`${REPO_URL}/blob/main/docs/accessibility.md`}
                target="_blank"
                rel="noreferrer noopener"
              >
                Full statement <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </DocSection>

          <DocSection
            id="research"
            eyebrow="Evaluation"
            title="Font metrics, not invented reading-speed claims"
          >
            <p>
              <code className="font-mono">research/measure_fonts.py</code> reads the exported TTFs
              with fontTools and measures x-height, cap height, average advance width, characters
              per line at a fixed measure, and words per screen. It writes CSV, JSON and SVG charts
              to <code className="font-mono">research/out/</code>.
            </p>
            <p>
              The repository also contains a documented protocol for a human reading-speed study —
              counterbalanced passages, comprehension questions, sample-size guidance and exclusion
              rules. That study has <strong className="text-ink">not</strong> been run, so no
              reading-speed result is claimed anywhere.
            </p>
            <CodeBlock
              label="Generate the metrics"
              code={`pip install fonttools brotli
npm run research
# research/out/font-metrics.csv
# research/out/chars-per-line.svg`}
            />
            <p className="flex items-start gap-2 text-xs">
              <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />A
              typeface that measures wider is not automatically easier to read. Metrics describe the
              design; only readers can report comprehension and fatigue. The docs keep those claims
              apart.
            </p>
          </DocSection>

          <DocSection id="extension" eyebrow="Optional" title="Apply a reading preset to any page">
            <p>
              The Manifest V3 extension in <code className="font-mono">extension/</code> injects a
              content script that applies a saved font stack, size, line height, letter spacing and
              optional warm tint to prose elements (
              <code className="font-mono">p, li, article, blockquote, td</code>). It never reads
              page content or sends anything anywhere.
            </p>
            <CodeBlock
              label="Load unpacked (Chrome / Edge)"
              code={`1. Open chrome://extensions
2. Enable Developer mode
3. "Load unpacked" → select the extension/ folder
4. Pin NeuroFont, toggle "Apply to this site"`}
            />
            <p>
              Limitations: site CSS can win with <code className="font-mono">!important</code> or
              Shadow DOM; icon fonts may be affected if a site uses them inside prose elements; the
              extension is not published in any store.
            </p>
            <p className="flex items-center gap-2 text-xs">
              <Puzzle className="h-4 w-4 text-brand" aria-hidden="true" /> Extension files are
              excluded from the web bundle and from Jest-style UI tests; the preset logic it reuses
              is unit-tested in the core.
            </p>
          </DocSection>

          <DocSection id="legacy" eyebrow="Provenance" title="What came before this overhaul">
            <p>
              The original repository was a 2024 NAAC submission: a proposal for turning a person’s
              handwriting into a custom digital typeface, a vendored text-to-handwriting web app,
              five Jupyter notebooks, trial renders, a poster and a one-page report. There was no
              running font engine, no tests and a three-word README.
            </p>
            <p>
              Those files are preserved under <code className="font-mono">legacy/</code> with their
              original licences. The third-party Type-To-Write app remains LGPL-2.1 and is{' '}
              <strong className="text-ink">not</strong> part of the MIT-licensed code. Two
              unlicensed TTF files and personal audio recordings were removed from the public tree;
              see <code className="font-mono">AUDIT.md</code> and{' '}
              <code className="font-mono">legacy/README.md</code> for the exact reasoning.
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                className="btn btn-secondary btn-sm"
                href={`${REPO_URL}/blob/main/legacy/archive/project-report.pdf`}
                target="_blank"
                rel="noreferrer noopener"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" /> Original report (PDF)
              </a>
              <a
                className="btn btn-ghost btn-sm"
                href={`${REPO_URL}/tree/main/legacy`}
                target="_blank"
                rel="noreferrer noopener"
              >
                Browse legacy archive <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </DocSection>

          <DocSection id="license" eyebrow="Legal" title="MIT code, open fonts">
            <p>
              Application code is MIT licensed. Ten bundled fonts are SIL Open Font License 1.1 and
              Homemade Apple is Apache-2.0; licence texts ship in
              <code className="font-mono">public/fonts/licenses/</code>. The archived Type-To-Write
              app keeps its LGPL-2.1 licence. The original report and poster belong to their
              authors.
            </p>
            <p>
              NeuroFont is independent of the Braille Institute, Google, SIL, and the Lexend
              Project. Inclusion of a typeface is not an endorsement by its foundry.
            </p>
            <p className="text-xs">
              <Link to="/about" className="font-semibold text-brand underline underline-offset-2">
                Full credits and project history →
              </Link>
            </p>
          </DocSection>
        </div>
      </div>
    </PageShell>
  );
}
