import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Braces,
  Check,
  FileImage,
  Gauge,
  Layers,
  Lock,
  PenLine,
  ScanText,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Type,
  Waves,
} from 'lucide-react';
import { LinkButton } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { DEFAULT_PRESET, FONTS, HANDWRITING_FONTS } from '../core/typography';
import { auditReadingEnvironment } from '../core/accessibility';
import { contrastRatio } from '../core/contrast';
import { SAMPLE_TEXTS } from '../core/sample-texts';
import { ReadingPane } from '../components/ReadingPane';
import { cn } from '../lib/cn';

const HAND_SAMPLE = `Q1. Explain the water cycle in your own words.

The sun heats the oceans and lakes. Water rises as vapour, cools into clouds, and returns as rain. Some of it sinks into the ground; the rest flows back to the sea.

The cycle never stops.`;

const HAND_PRESET = { ...DEFAULT_PRESET, measureCh: 58 };
const DEFAULT_CONTRAST = contrastRatio(DEFAULT_PRESET.inkColor, DEFAULT_PRESET.paperColor).toFixed(
  2,
);

const FEATURES = [
  {
    icon: PenLine,
    title: 'Handwriting studio',
    body: 'Type your notes, choose a hand, set the ink and paper, add a date, then export a PNG or multi-page PDF on ruled A4.',
    to: '/write',
    cta: 'Write a page',
  },
  {
    icon: Type,
    title: 'Reading playground',
    body: 'Put the same paragraph in a legible face and a familiar baseline. Change size, tracking, line height and measure live.',
    to: '/playground',
    cta: 'Compare fonts',
  },
  {
    icon: ScanText,
    title: 'Readability analyzer',
    body: 'Six named formulas, sentence-level suggestions and a WCAG-aware check of the reading setup — no invented precision.',
    to: '/analyzer',
    cta: 'Score some text',
  },
  {
    icon: SlidersHorizontal,
    title: 'Personal profiles',
    body: 'Save the size, spacing, colour and typeface that work for you. Export the preset as JSON and take it with you.',
    to: '/settings',
    cta: 'Manage profiles',
  },
  {
    icon: Layers,
    title: 'Open font engine',
    body: 'Ten curated faces, all SIL OFL 1.1: five handwriting hands and five reading faces. WOFF2 and TTF downloads, with licences.',
    to: '/gallery',
    cta: 'Browse the fonts',
  },
  {
    icon: Braces,
    title: 'API + extension',
    body: 'The same TypeScript core powers /api/analyze and a Manifest V3 extension that applies a reading preset to any page.',
    to: '/docs#api',
    cta: 'Read the API docs',
  },
];

export function HomePage() {
  const [mode, setMode] = useState<'handwriting' | 'reading'>('handwriting');
  const sample = SAMPLE_TEXTS[0]!;
  const checkCount = auditReadingEnvironment({ preset: DEFAULT_PRESET, text: HAND_SAMPLE }).checks
    .length;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_78%_12%,rgb(var(--c-brand)/0.10),transparent_72%)]"
          aria-hidden="true"
        />
        <div className="container-nf relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.02fr,0.98fr] lg:py-24">
          <div className="animate-fade-up">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brand">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                NAAC · NeuroFont 2.0
              </Badge>
              <Badge tone="neutral">Local-first</Badge>
              <Badge tone="neutral">MIT</Badge>
            </div>
            <h1 className="mt-5 text-4xl leading-[1.02] sm:text-5xl lg:text-[3.6rem]">
              Type it. <span className="text-brand">Hand it in.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
              Turn typed notes into a clean handwritten page — pick a hand, set the ink, add the
              date, export PNG or PDF. Then use the same project to tune the type until reading
              feels easier.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <LinkButton to="/write" size="lg">
                Open the studio <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </LinkButton>
              <LinkButton to="/playground" variant="secondary" size="lg">
                Tune your reading
              </LinkButton>
            </div>
            <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" /> No sign-up
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" /> PNG + PDF
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" /> Works offline
                after first load
              </span>
            </p>
          </div>

          <div className="animate-fade-up animate-delay-1">
            <div className="card overflow-hidden p-3 shadow-lift">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-3">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">
                  Live specimen
                </p>
                <div className="flex gap-1" role="group" aria-label="Specimen mode">
                  {(
                    [
                      ['handwriting', 'Handwriting'],
                      ['reading', 'Reading'],
                    ] as const
                  ).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={mode === value}
                      onClick={() => setMode(value)}
                      className={cn('chip text-xs', mode === value && 'chip-active')}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {mode === 'handwriting' ? (
                <div
                  className="relative overflow-hidden rounded-lg border border-[#e4dccb] text-[#123A8F]"
                  style={{
                    backgroundColor: '#FDFBF4',
                    backgroundImage:
                      'repeating-linear-gradient(to bottom, transparent 0 42px, rgba(68,102,140,0.20) 42px 43px)',
                    backgroundPosition: '0 30px',
                  }}
                  aria-label="Handwriting output specimen on ruled paper"
                >
                  <div
                    className="absolute bottom-0 left-11 top-0 w-px bg-[#b05252]/45"
                    aria-hidden="true"
                  />
                  <div className="p-5 pl-14">
                    <p
                      className="text-right text-lg"
                      style={{ fontFamily: '"Caveat", cursive', transform: 'rotate(-1.5deg)' }}
                    >
                      05/12/2026
                    </p>
                    <p
                      className="mt-1 whitespace-pre-line"
                      style={{ fontFamily: '"Caveat", cursive', fontSize: 26, lineHeight: '43px' }}
                    >
                      {HAND_SAMPLE}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-[#e4dccb] bg-[#faf5e9] px-4 py-2 text-[0.68rem] font-semibold text-[#4b4a44]">
                    <span>Caveat · 30px · blue ink</span>
                    <span>A4 · PNG / PDF</span>
                  </div>
                </div>
              ) : (
                <ReadingPane
                  preset={HAND_PRESET}
                  text={sample.text.split('\n')[0] ?? sample.text}
                  label="NeuroFont Reading"
                  sublabel={`${HAND_PRESET.sizePx}px · ${HAND_PRESET.lineHeight} line height · ${HAND_PRESET.measureCh}ch`}
                  lang={sample.language}
                />
              )}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
                <p className="font-mono text-xs text-muted" aria-hidden="true">
                  {mode === 'handwriting'
                    ? 'Ruled · margin · scanned lighting'
                    : 'Aa I l 1 O 0 — shape cues'}
                </p>
                <Link
                  to={mode === 'handwriting' ? '/write' : '/playground'}
                  className="text-xs font-semibold text-brand underline decoration-1 underline-offset-2 hover:decoration-2"
                >
                  {mode === 'handwriting' ? 'Make your own →' : 'Tune it yourself →'}
                </Link>
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-muted">
              Toggle the two halves of the project. Same words: one is output, one is a reading
              test.
            </p>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-surface">
        <div className="container-nf grid grid-cols-2 gap-4 py-6 sm:grid-cols-4">
          {[
            { value: `${HANDWRITING_FONTS.length}`, label: 'handwriting hands', icon: PenLine },
            { value: `${FONTS.length}`, label: 'open faces, all OFL', icon: Type },
            { value: 'PNG + PDF', label: 'multi-page export', icon: FileImage },
            { value: '0', label: 'accounts required', icon: Lock },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand/10 text-brand">
                <item.icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-lg font-semibold leading-none text-ink">
                  {item.value}
                </p>
                <p className="mt-1 text-xs text-muted">{item.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container-nf">
          <div className="max-w-2xl">
            <p className="eyebrow">Why this exists</p>
            <h2 className="section-heading mt-2">
              It started as a way out of hand cramps. It stayed because reading is a settings
              problem.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted">
              The original NAAC project asked whether a personal, readable typeface could make
              digital work feel less hostile. The first working idea was a text-to-handwriting
              converter. This rebuild keeps that idea and does it properly: open faces, real
              exports, and no pretend “scanned” artefacts you cannot control.
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: PenLine,
                title: 'The homework came first',
                body: 'Type the answer once, choose a hand, and export a page that sits on the lines. Custom fonts and Hindi hands are first-class, not hidden settings.',
              },
              {
                icon: Waves,
                title: 'Spacing is not decoration',
                body: 'Line height, tracking and measure change how far the eye travels. They belong in the reader’s hands, not a fixed stylesheet.',
              },
              {
                icon: Gauge,
                title: 'A score has to explain itself',
                body: 'Every formula is named, every suggestion says what to change, and Hindi text is never scored with English-only formulas.',
              },
            ].map((item) => (
              <article key={item.title} className="card p-5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10 text-brand">
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section border-y border-line bg-surface">
        <div className="container-nf">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="eyebrow">The system</p>
              <h2 className="section-heading mt-2">Two products, one tested core.</h2>
              <p className="mt-3 text-base leading-relaxed text-muted">
                The handwriting engine, readability engine and font registry are separate modules.
                The UI, REST API and extension all reuse them, so a fix lands everywhere.
              </p>
            </div>
            <LinkButton to="/docs#architecture" variant="secondary" size="sm">
              Architecture <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </LinkButton>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <Link
                key={feature.title}
                to={feature.to}
                className="group card flex flex-col p-5 transition-shadow hover:shadow-lift"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-surface-2 text-brand">
                  <feature.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base">{feature.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{feature.body}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                  {feature.cta}{' '}
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-nf grid gap-8 lg:grid-cols-[1fr,0.9fr] lg:items-center">
          <div>
            <p className="eyebrow">Accessibility is the product</p>
            <h2 className="section-heading mt-2">Tested, not claimed.</h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">
              The interface ships a skip link, keyboard-first controls, visible focus rings,
              reduced-motion support, light/dark/high-contrast themes and a global text-size
              control. A unit test reads the design tokens and fails the build if a text pair drops
              below WCAG AA. The handwriting export is a canvas with a labelled text alternative;
              the readable route is never the only route.
            </p>
            <ul className="mt-5 grid gap-2 sm:grid-cols-2">
              {[
                'WCAG 2.2 AA token contrast',
                'Keyboard + visible focus',
                'Reduced motion honoured',
                'AA-checked preset colours',
                'Landmarks and skip link',
                'English-only scoring stated',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-ink">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <LinkButton to="/docs#accessibility" variant="secondary" size="sm">
                Accessibility statement
              </LinkButton>
              <LinkButton to="/analyzer#checks" variant="ghost" size="sm">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Try the checker
              </LinkButton>
            </div>
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
              <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                <BookOpen className="h-4 w-4 text-brand" aria-hidden="true" /> Default reading
                preset
              </p>
              <Badge tone="success">AA</Badge>
            </div>
            <dl className="mt-3 space-y-2 text-sm">
              {[
                ['Contrast', `${DEFAULT_CONTRAST}:1`],
                ['Body size', `${DEFAULT_PRESET.sizePx}px`],
                ['Line height', DEFAULT_PRESET.lineHeight.toFixed(2)],
                ['Measure', `${DEFAULT_PRESET.measureCh}ch`],
                ['Tracking', `${DEFAULT_PRESET.letterSpacingEm.toFixed(3)}em`],
                ['Setup checks', String(checkCount)],
              ].map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between gap-4">
                  <dt className="text-muted">{label}</dt>
                  <dd className="font-mono text-xs font-semibold text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs text-muted">
              The real numbers are computed live in the analyzer — these are the shipped defaults.
            </p>
          </div>
        </div>
      </section>

      <section className="pb-16">
        <div className="container-nf">
          <div className="relative overflow-hidden rounded-2xl border border-brand/30 bg-brand/10 p-8 text-center sm:p-12">
            <PenLine className="mx-auto h-8 w-8 text-brand" aria-hidden="true" />
            <h2 className="mt-3 text-2xl sm:text-3xl">
              Write the page. Then make it easier to read.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-base text-muted">
              Both halves run locally, both export something real, and neither asks for an account.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <LinkButton to="/write" size="lg">
                Write a page
              </LinkButton>
              <LinkButton to="/gallery" variant="secondary" size="lg">
                See the fonts
              </LinkButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
