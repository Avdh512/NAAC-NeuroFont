import {
  BookOpen,
  Github,
  GraduationCap,
  Heart,
  Info,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { Badge } from '../components/ui/Badge';
import { LinkButton } from '../components/ui/Button';
import { APP_VERSION, REPO_URL } from '../core/meta';
import { FONTS } from '../core/typography';

export function AboutPage() {
  return (
    <PageShell
      eyebrow="About NeuroFont"
      title="A student project that refused to stay a slide deck."
      description="NeuroFont began as a NAAC submission about personalised typefaces. This rebuild keeps the name and the question, then does the unglamorous part: working modules, honest measurement, and controls a reader can actually use."
      actions={
        <>
          <Badge tone="brand">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> v{APP_VERSION}
          </Badge>
          <Badge tone="neutral">MIT · open fonts</Badge>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1.15fr,0.85fr]">
        <div className="space-y-6">
          <section className="border-t border-ink/25 pt-6" aria-labelledby="story-heading">
            <h2 id="story-heading" className="text-xl">
              The story, without the marketing
            </h2>
            <div className="prose-nf mt-3 max-w-none text-sm">
              <p>
                In 2024, three students built a NAAC project around a simple frustration: making a
                personal handwriting font was slow, and most reading tools assume one typography
                fits everyone. Their report proposed an OCR + CNN/LSTM pipeline that learns a
                person’s hand and turns it into a digital typeface. The prototype in the repository
                was a vendored text-to-handwriting web app, some notebooks, and a lot of
                exploration.
              </p>
              <p>
                The idea was good. The delivery was not a system. There was no font engine, no
                tests, no accessible interface, and no way to measure whether any of it helped a
                reader. The repo’s README was three words long.
              </p>
              <p>
                This overhaul starts by rebuilding the part that actually worked: the converter. It
                now has open handwriting faces, real page layout, custom font upload and multi-page
                PNG/PDF export. On top of it sits the accessibility layer: legible reading faces
                with documented licences, reader-controlled spacing, a readability analyzer that
                names its formulas, and an accessibility checker that shows its work. The report’s
                inverse handwriting-to-font pipeline remains a research direction, clearly labelled
                as future work — not a feature pretending to exist.
              </p>
            </div>
          </section>

          <section className="border-t border-ink/25 pt-6" aria-labelledby="principles-heading">
            <h2 id="principles-heading" className="text-xl">
              Principles
            </h2>
            <ul className="mt-3 space-y-3">
              {[
                [
                  'No invented precision',
                  'Every score is a published formula with a named limitation. Hindi text is not scored with English formulas. Reading speed is never claimed without a study.',
                ],
                [
                  'The reader is the authority',
                  'Size, line height, tracking, measure and colour are controls, not opinions baked into a stylesheet. Profiles keep the reader’s choices.',
                ],
                [
                  'Accessibility is testable',
                  'Design tokens are parsed in CI and checked against WCAG AA. Controls are native. Motion follows the OS setting.',
                ],
                [
                  'Local-first by default',
                  'No account, analytics or sync. Text is sent to the API only when the reader presses the button.',
                ],
                [
                  'Credit the foundations',
                  'The typefaces were designed by other people. The licences and foundries are named on every card.',
                ],
              ].map(([title, body]) => (
                <li key={title} className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-ink">{title}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted">{body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="border-t border-ink/25 pt-6" aria-labelledby="limits-heading">
            <h2 id="limits-heading" className="flex items-center gap-2 text-xl">
              <Info className="h-5 w-5 text-brand" aria-hidden="true" /> What this is not
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
              <li>
                Not a medical device, diagnostic or dyslexia test. It does not replace an
                optometrist, educational psychologist or assistive-technology assessment.
              </li>
              <li>
                Not a clinical study. The research module measures font metrics and documents a
                protocol; it does not report human reading-speed results.
              </li>
              <li>
                Not a new typeface. “NeuroFont Reading”, “Literacy” and “Flow” are curated presets
                over Atkinson Hyperlegible, Andika and Lexend.
              </li>
              <li>
                Not a replacement for semantic HTML, captions, alt text or plain language.
                Typography is one layer of accessibility, not all of it.
              </li>
              <li>
                Not a handwriting-forgery tool. The studio is for notes, drafts and practice;
                submitting generated handwriting as your own work may break your school’s rules.
              </li>
            </ul>
          </section>
        </div>

        <div className="space-y-6">
          <section className="border-t border-ink/25 pt-6" aria-labelledby="credits-heading">
            <h2 id="credits-heading" className="flex items-center gap-2 text-xl">
              <GraduationCap className="h-5 w-5 text-brand" aria-hidden="true" /> People
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Original NAAC project by <strong className="text-ink">Avdhesh</strong>,{' '}
              <strong className="text-ink">Tejwant</strong> and{' '}
              <strong className="text-ink">Vansh</strong>, mentored by{' '}
              <strong className="text-ink">Dr. Parneeta Dhaliwal</strong> (Manav Rachna University).
              The 2026 rebuild and documentation were produced for this repository.
            </p>
            <p className="mt-3 text-xs text-muted">
              The original one-page report (including contact details supplied in 2024) is preserved
              unredacted in <code className="font-mono">legacy/archive/</code> for provenance.
              Remove or redact it before wider distribution if those details should not remain
              public.
            </p>
          </section>

          <section className="border-t border-ink/25 pt-6" aria-labelledby="fonts-heading">
            <h2 id="fonts-heading" className="flex items-center gap-2 text-xl">
              <Layers className="h-5 w-5 text-brand" aria-hidden="true" /> Typefaces
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {FONTS.map((font) => (
                <li key={font.id} className="flex items-baseline justify-between gap-3">
                  <span className="text-ink">{font.name}</span>
                  <span className="text-right text-xs text-muted">
                    {font.family}
                    <br />
                    {font.source}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted">
              Ten bundled faces are SIL OFL 1.1; Homemade Apple is Apache-2.0. The archived
              Type-To-Write app is LGPL-2.1. See the{' '}
              <a
                className="font-semibold text-brand underline underline-offset-2"
                href={`${REPO_URL}/blob/main/LICENSE`}
                target="_blank"
                rel="noreferrer noopener"
              >
                LICENSE
              </a>{' '}
              and{' '}
              <a
                className="font-semibold text-brand underline underline-offset-2"
                href={`${REPO_URL}/tree/main/public/fonts/licenses`}
                target="_blank"
                rel="noreferrer noopener"
              >
                font licences
              </a>
              .
            </p>
          </section>

          <section className="border-t border-ink/25 pt-6" aria-labelledby="timeline-heading">
            <h2 id="timeline-heading" className="text-xl">
              Timeline
            </h2>
            <ol className="mt-3 space-y-3 border-l border-line pl-4 text-sm">
              <li>
                <p className="font-semibold text-ink">2024 · NAAC submission</p>
                <p className="text-muted">
                  Handwriting-to-font proposal, prototype app, notebooks, report.
                </p>
              </li>
              <li>
                <p className="font-semibold text-ink">2026 · Rebuild</p>
                <p className="text-muted">
                  Handwriting studio, readability core, accessible UI, API, extension, tests, docs,
                  CI, Docker.
                </p>
              </li>
              <li>
                <p className="font-semibold text-ink">Next · Honest research</p>
                <p className="text-muted">
                  Run the reading-speed protocol; add axe-core and screen-reader coverage; localise
                  the analyzer.
                </p>
              </li>
            </ol>
          </section>

          <section className="border-t border-ink/25 pt-6" aria-labelledby="repo-heading">
            <h2 id="repo-heading" className="flex items-center gap-2 text-xl">
              <BookOpen className="h-5 w-5 text-brand" aria-hidden="true" /> Repository
            </h2>
            <p className="mt-2 text-sm text-muted">
              MIT-licensed, tested, containerised, and documented. Issues and pull requests are
              welcome; the templates ask for reproduction steps and accessibility impact.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <LinkButton to="/docs" variant="secondary" size="sm">
                Read the docs
              </LinkButton>
              <a
                className="btn btn-ghost btn-sm"
                href={REPO_URL}
                target="_blank"
                rel="noreferrer noopener"
              >
                <Github className="h-4 w-4" aria-hidden="true" /> Source
              </a>
            </div>
          </section>

          <p className="flex items-start gap-2 px-1 text-xs leading-relaxed text-muted">
            <Heart className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
            Built for readers who work harder than the text. If a setting helped you, export the
            profile and keep it.
          </p>
        </div>
      </div>
    </PageShell>
  );
}
