import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Braces,
  Check,
  FileImage,
  Layers,
  PenLine,
  ScanText,
  ShieldCheck,
  SlidersHorizontal,
  Type,
} from 'lucide-react';
import { LinkButton } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { DEFAULT_PRESET, FONTS, HANDWRITING_FONTS, READING_FONTS } from '../core/typography';
import { contrastRatio } from '../core/contrast';
import { SAMPLE_TEXTS } from '../core/sample-texts';
import { ReadingPane } from '../components/ReadingPane';
import { cn } from '../lib/cn';

const HAND_SAMPLE = `Q1. Explain the water cycle.

The sun heats the oceans and lakes.
Water rises as vapour, cools into
clouds, and returns as rain.`;

const HAND_PRESET = { ...DEFAULT_PRESET, measureCh: 58 };
const DEFAULT_CONTRAST = contrastRatio(DEFAULT_PRESET.inkColor, DEFAULT_PRESET.paperColor).toFixed(
  2,
);

const FEATURES = [
  {
    id: '01',
    icon: PenLine,
    title: 'Handwriting studio',
    body: 'Type your notes, choose an open hand, set the ink and paper, then export a PNG or multi-page PDF on ruled A4.',
    to: '/write',
    cta: 'Write a page',
    tone: 'accent',
    span: true,
  },
  {
    id: '02',
    icon: Type,
    title: 'Reading playground',
    body: 'The same paragraph in a legible face and a familiar baseline. Size, tracking, leading and measure, live.',
    to: '/playground',
    cta: 'Compare fonts',
    tone: 'plain',
    span: false,
  },
  {
    id: '03',
    icon: ScanText,
    title: 'Readability analyzer',
    body: 'Six named formulas, sentence-level fixes and a guard that refuses to score Hindi with English rules.',
    to: '/analyzer',
    cta: 'Score text',
    tone: 'plain',
    span: false,
  },
  {
    id: '04',
    icon: SlidersHorizontal,
    title: 'Personal profiles',
    body: 'Save the size, spacing, colour and face that work for you. Export the preset as versioned JSON.',
    to: '/settings',
    cta: 'Manage profiles',
    tone: 'muted',
    span: false,
  },
  {
    id: '05',
    icon: Layers,
    title: 'Open font engine',
    body: 'Eleven open faces: six hands (including the original Homemade Apple) and five reading faces. WOFF2, TTF, licences and a hash manifest.',
    to: '/gallery',
    cta: 'Browse the fonts',
    tone: 'plain',
    span: true,
  },
  {
    id: '06',
    icon: Braces,
    title: 'API + extension',
    body: 'The same core behind /api/analyze and a Manifest V3 extension that applies a reading preset to any page.',
    to: '/docs#api',
    cta: 'Read the API docs',
    tone: 'ink',
    span: false,
  },
] as const;

export function HomePage() {
  const [mode, setMode] = useState<'handwriting' | 'reading'>('handwriting');
  const sample = SAMPLE_TEXTS[0]!;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line">
        <div className="hero-wash pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="container-nf relative grid gap-12 py-12 lg:grid-cols-12 lg:gap-8 lg:py-20">
          <div className="animate-fade-up lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brand">NAAC · NeuroFont 2.0</Badge>
              <Badge>Local-first</Badge>
              <Badge>MIT</Badge>
            </div>

            <h1 className="mt-6 text-4xl leading-[0.9] min-[420px]:text-5xl sm:text-6xl xl:text-[5.4rem]">
              Type it. <br />
              <span className="marker">Hand it in.</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Turn typed notes into a handwritten page on ruled paper. Pick a hand, set the ink, add
              the date, export PNG or PDF. Then use the same project to tune the type until reading
              feels easier.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <LinkButton to="/write" variant="accent" size="lg">
                Start writing <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </LinkButton>
              <LinkButton to="/playground" variant="secondary" size="lg">
                Tune your reading
              </LinkButton>
            </div>

            <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[0.62rem] font-bold uppercase tracking-[0.12em] text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" /> No sign-up
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" /> PNG + PDF
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" /> Works offline
                after load
              </span>
            </p>

            <dl className="mt-10 grid max-w-lg grid-cols-1 gap-5 border-t border-ink/25 pt-4 min-[420px]:grid-cols-3">
              {[
                ['Output', 'PNG + PDF'],
                ['Hands', `${HANDWRITING_FONTS.length} open`],
                ['Faces', `${FONTS.length} total`],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="font-mono text-[0.6rem] font-bold uppercase tracking-[0.16em] text-muted">
                    {label}
                  </dt>
                  <dd className="mt-1 font-display text-2xl font-semibold text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="animate-fade-up animate-delay-1 lg:col-span-5">
            <div className="relative mx-auto max-w-[30rem] lg:mt-2">
              <div
                className="absolute -top-3 left-10 z-10 h-6 w-24 bg-accent/80"
                aria-hidden="true"
              />
              <div className="paper-frame relative p-3">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5">
                  <span className="font-mono text-[0.6rem] font-bold uppercase tracking-[0.16em] text-muted">
                    Specimen / 01
                  </span>
                  <div className="flex gap-3" role="group" aria-label="Specimen mode">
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
                        className={cn(
                          'border-b-2 pb-0.5 font-mono text-[0.62rem] font-bold uppercase tracking-[0.12em] transition-colors',
                          mode === value
                            ? 'border-accent text-ink'
                            : 'border-transparent text-muted hover:text-ink',
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {mode === 'handwriting' ? (
                  <div
                    className="relative overflow-hidden border border-[#d6d6d0] text-[#000F55]"
                    style={{
                      backgroundColor: '#EDEDEA',
                      backgroundImage:
                        'repeating-linear-gradient(to bottom, transparent 0 33px, rgba(153,153,153,0.55) 33px 34px)',
                      backgroundPosition: '0 18px',
                    }}
                    aria-label="Handwriting output specimen on ruled paper"
                  >
                    <div
                      className="absolute bottom-0 left-[58px] top-0 w-0.5 bg-[#ff8c9f]"
                      aria-hidden="true"
                    />
                    <div
                      className="absolute left-0 right-0 top-[52px] h-0.5 bg-[#ff8c9f]"
                      aria-hidden="true"
                    />
                    <p
                      className="absolute left-2 top-4 text-[13px]"
                      style={{
                        fontFamily: '"Homemade Apple", cursive',
                        color: '#000F55',
                        transform: 'rotate(-5deg)',
                      }}
                    >
                      5/12/2026
                    </p>
                    <div className="pb-5 pl-20 pr-5 pt-16">
                      <p
                        className="whitespace-pre-line"
                        style={{
                          fontFamily: '"Homemade Apple", cursive',
                          fontSize: 20,
                          lineHeight: '34px',
                        }}
                      >
                        {HAND_SAMPLE}
                      </p>
                    </div>
                    <div
                      className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-black/5 to-black/35"
                      aria-hidden="true"
                    />
                    <div
                      className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-black/10"
                      aria-hidden="true"
                    />
                  </div>
                ) : (
                  <ReadingPane
                    preset={HAND_PRESET}
                    text={sample.text.split('\n')[0] ?? sample.text}
                    label="NeuroFont Reading"
                    sublabel={`${HAND_PRESET.sizePx}px · ${HAND_PRESET.lineHeight} · ${HAND_PRESET.measureCh}ch`}
                    lang={sample.language}
                    className="border-0"
                  />
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-muted">
                  <span>
                    {mode === 'handwriting'
                      ? 'Homemade Apple · 30px · blue ink'
                      : 'Atkinson · AA checked'}
                  </span>
                  <Link
                    to={mode === 'handwriting' ? '/write' : '/playground'}
                    className="font-bold text-brand hover:underline"
                  >
                    {mode === 'handwriting' ? 'Make your own →' : 'Tune it →'}
                  </Link>
                </div>
              </div>
            </div>
            <p className="mt-5 text-center font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted">
              Two halves. Same words. One is output, one is a reading test.
            </p>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-surface">
        <div className="container-nf grid grid-cols-2 gap-y-6 py-7 sm:grid-cols-4">
          {[
            { value: `${HANDWRITING_FONTS.length}`, label: 'handwriting hands', icon: PenLine },
            { value: `${FONTS.length}`, label: 'open faces, open licences', icon: Type },
            { value: 'PNG + PDF', label: 'multi-page export', icon: FileImage },
            { value: '0', label: 'accounts required', icon: ShieldCheck },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-start gap-3 border-l border-line pl-4 first:border-l-0 first:pl-0 sm:first:border-l sm:first:pl-4"
            >
              <item.icon className="mt-1 h-4 w-4 text-brand" aria-hidden="true" />
              <div>
                <p className="font-display text-2xl font-semibold leading-none text-ink">
                  {item.value}
                </p>
                <p className="mt-1.5 font-mono text-[0.58rem] font-bold uppercase tracking-[0.12em] text-muted">
                  {item.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container-nf">
          <div className="section-index">01 / Why this exists</div>
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr,1.1fr] lg:gap-16">
            <h2 className="text-4xl leading-[1.02] sm:text-5xl">
              It started as a way out of hand cramps. It stayed because{' '}
              <span className="marker">reading is a settings problem.</span>
            </h2>
            <div className="max-w-xl space-y-5 text-base leading-relaxed text-muted">
              <p>
                The original NAAC project asked whether a personal, readable typeface could make
                digital work feel less hostile. The first working idea was a text-to-handwriting
                converter.
              </p>
              <p>
                This rebuild does that idea properly — open faces, real pagination, an honest
                scanned look — then adds the accessibility layer the report only proposed: legible
                presets, named formulas, contrast maths and profiles a reader can keep.
              </p>
              <p className="border-l-2 border-accent pl-4 text-ink">
                No reading-speed claim. No “dyslexia font” label. No English score on Hindi text.
              </p>
            </div>
          </div>

          <div className="mt-12 grid gap-px border border-line bg-line md:grid-cols-3">
            {[
              {
                icon: PenLine,
                title: 'The homework came first',
                body: 'Type the answer once, choose a hand, export a page that sits on the lines. Custom fonts and Hindi hands are first-class.',
              },
              {
                icon: SlidersHorizontal,
                title: 'Spacing is not decoration',
                body: 'Line height, tracking and measure change how far the eye travels. They belong in the reader’s hands.',
              },
              {
                icon: ScanText,
                title: 'A score must explain itself',
                body: 'Every formula is named, every suggestion says what to change, and short samples are labelled noisy.',
              },
            ].map((item) => (
              <article key={item.title} className="bg-surface p-6">
                <item.icon className="h-5 w-5 text-brand" aria-hidden="true" />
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
            <div>
              <div className="section-index">02 / The system</div>
              <h2 className="mt-6 max-w-2xl text-4xl leading-[1.02] sm:text-5xl">
                Two products, one tested core.
              </h2>
            </div>
            <LinkButton to="/docs#architecture" variant="secondary" size="sm">
              Architecture <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </LinkButton>
          </div>

          <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <Link
                key={feature.id}
                to={feature.to}
                className={cn(
                  'group flex min-h-[15rem] flex-col p-6 transition-colors',
                  feature.span && 'sm:col-span-2 lg:col-span-2',
                  feature.tone === 'accent' && 'bg-accent text-accent-ink hover:brightness-95',
                  feature.tone === 'plain' && 'bg-surface hover:bg-canvas',
                  feature.tone === 'muted' && 'bg-surface-2 hover:bg-canvas',
                  feature.tone === 'ink' &&
                    'bg-ink text-canvas hover:bg-brand hover:text-brand-ink',
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="font-mono text-[0.62rem] font-bold uppercase tracking-[0.16em]">
                    {feature.id}
                  </span>
                  <feature.icon className="h-5 w-5 opacity-80" aria-hidden="true" />
                </div>
                <h3
                  className={cn(
                    'mt-6 text-xl',
                    feature.tone === 'accent' || feature.tone === 'ink'
                      ? 'text-current'
                      : 'text-ink',
                  )}
                >
                  {feature.title}
                </h3>
                <p
                  className={cn(
                    'mt-2 max-w-md text-sm leading-relaxed',
                    feature.tone === 'accent' || feature.tone === 'ink'
                      ? 'opacity-90'
                      : 'text-muted',
                  )}
                >
                  {feature.body}
                </p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-6 font-mono text-[0.62rem] font-bold uppercase tracking-[0.14em]">
                  {feature.cta}
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ink text-canvas">
        <div className="container-nf grid gap-10 py-16 lg:grid-cols-[1.05fr,0.95fr] lg:gap-16">
          <div>
            <p className="font-mono text-[0.68rem] font-bold uppercase tracking-[0.2em] text-inverse-accent">
              03 / Accessibility is the product
            </p>
            <h2 className="mt-5 text-4xl leading-[1.02] text-canvas sm:text-5xl">
              Tested, not claimed.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-canvas/80">
              A unit test parses the real CSS tokens and fails the build below WCAG AA. The
              interface ships a skip link, keyboard-first controls, visible focus, reduced-motion
              support, high contrast and a global text scale. The handwriting preview has a text
              alternative; the readable route is never the only route.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <LinkButton to="/docs#accessibility" variant="accent" size="sm">
                Accessibility statement
              </LinkButton>
              <LinkButton
                to="/analyzer#checks"
                variant="secondary"
                size="sm"
                className="border-canvas/40 text-canvas hover:bg-canvas/10"
              >
                Run the checker
              </LinkButton>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-px self-start border border-canvas/20 bg-canvas/20">
            {[
              ['10', 'reading-setup checks'],
              ['4.5:1', 'minimum token contrast'],
              [`${DEFAULT_PRESET.sizePx}px`, 'default body size'],
              ['1.70', 'default line height'],
              [`${DEFAULT_CONTRAST}:1`, 'default ink / paper'],
              ['0', 'analytics or accounts'],
            ].map(([value, label]) => (
              <div key={label} className="bg-ink p-5">
                <p className="font-display text-3xl font-semibold text-canvas">{value}</p>
                <p className="mt-1 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-canvas/80">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-nf grid gap-10 lg:grid-cols-[0.9fr,1.1fr] lg:gap-16">
          <div>
            <div className="section-index">04 / Open by default</div>
            <h2 className="mt-6 text-4xl leading-[1.02] sm:text-5xl">
              Eleven faces. Zero licence traps.
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted">
              Six handwriting hands for output, five reading faces for the lab. Every file is openly
              licensed: ten under SIL OFL 1.1, Homemade Apple under Apache-2.0, and every download
              has a licence next to it.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <LinkButton to="/gallery" variant="secondary" size="sm">
                Open the font gallery
              </LinkButton>
              <LinkButton to="/docs#research" variant="ghost" size="sm">
                <BookOpen className="h-4 w-4" aria-hidden="true" /> Research method
              </LinkButton>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-x-8 gap-y-0 border-t border-ink/25 min-[420px]:grid-cols-2">
            <div>
              <p className="border-b border-line py-3 font-mono text-[0.6rem] font-bold uppercase tracking-[0.14em] text-muted">
                Handwriting — {HANDWRITING_FONTS.length}
              </p>
              {HANDWRITING_FONTS.map((font) => (
                <div
                  key={font.id}
                  className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 border-b border-line py-2.5"
                >
                  <span className="font-display text-lg text-ink">{font.name}</span>
                  <span className="font-mono text-[0.55rem] uppercase tracking-[0.1em] text-muted">
                    {font.license}
                  </span>
                </div>
              ))}
            </div>
            <div>
              <p className="border-b border-line py-3 font-mono text-[0.6rem] font-bold uppercase tracking-[0.14em] text-muted">
                Reading — {READING_FONTS.length}
              </p>
              {READING_FONTS.map((font) => (
                <div
                  key={font.id}
                  className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 border-b border-line py-2.5"
                >
                  <span className="font-display text-lg text-ink">{font.family}</span>
                  <span className="font-mono text-[0.55rem] uppercase tracking-[0.1em] text-muted">
                    {font.isBaseline ? 'baseline' : font.shortName.toLowerCase()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-accent text-accent-ink">
        <div className="container-nf py-14 sm:py-20">
          <div className="section-index !border-accent-ink/30 !text-accent-ink">05 / Start</div>
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr,auto] lg:items-end">
            <h2 className="max-w-3xl text-5xl leading-[0.98] text-accent-ink sm:text-6xl">
              Write the page. Then make it easier to read.
            </h2>
            <div className="flex flex-wrap gap-3">
              <LinkButton to="/write" variant="primary" size="lg">
                <PenLine className="h-4 w-4" aria-hidden="true" /> Write a page
              </LinkButton>
              <LinkButton
                to="/gallery"
                variant="secondary"
                size="lg"
                className="border-accent-ink/40 text-accent-ink hover:bg-accent-ink/10"
              >
                See the fonts
              </LinkButton>
            </div>
          </div>
          <p className="mt-8 max-w-xl font-mono text-[0.62rem] font-bold uppercase tracking-[0.14em] text-accent-ink">
            Local-first · MIT · no account · everything exports
          </p>
        </div>
      </section>
    </div>
  );
}
