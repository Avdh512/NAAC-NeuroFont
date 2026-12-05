import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Download, ExternalLink, Info, Sparkles, Type } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { useReading } from '../context/reading-context';
import {
  FONTS,
  nearestSupportedWeight,
  presetToStyle,
  type FontCategory,
  type FontDefinition,
} from '../core/typography';
import { assetUrl } from '../lib/asset';
import { SAMPLE_TEXTS } from '../core/sample-texts';
import { cn } from '../lib/cn';

const CATEGORY_LABEL: Record<FontCategory, string> = {
  handwriting: 'Handwriting',
  legibility: 'Legibility',
  literacy: 'Literacy',
  flow: 'Reading flow',
  baseline: 'Baseline',
  multilingual: 'Multilingual',
};

const FILTERS: Array<{ id: 'all' | FontCategory; label: string }> = [
  { id: 'all', label: 'All faces' },
  { id: 'handwriting', label: 'Handwriting' },
  { id: 'legibility', label: 'Legibility' },
  { id: 'literacy', label: 'Literacy' },
  { id: 'flow', label: 'Reading flow' },
  { id: 'multilingual', label: 'Multilingual' },
  { id: 'baseline', label: 'Baselines' },
];

const EN_SAMPLE =
  'A readable page is not a luxury. It is the difference between finishing the paragraph and giving up halfway.';
const HI_SAMPLE = 'पढ़ने में आसान पन्ना कोई विलासिता नहीं है।';

function FontCard({ font }: { font: FontDefinition }) {
  const { preset, replacePreset } = useReading();
  const navigate = useNavigate();
  const isHindi = font.scripts.includes('devanagari');
  const isHand = font.category === 'handwriting';
  const style = isHand
    ? {
        fontFamily: font.stack,
        fontSize: '27px',
        lineHeight: 1.75,
        color: '#123A8F',
        backgroundColor: '#FDFBF4',
        backgroundImage:
          'repeating-linear-gradient(to bottom, transparent 0 44px, rgba(68,102,140,0.20) 44px 45px)',
        backgroundPosition: '0 16px',
        maxWidth: '100%',
      }
    : {
        ...presetToStyle({
          ...preset,
          fontId: font.id,
          sizePx: 18,
          lineHeight: 1.65,
          letterSpacingEm: 0.01,
          weight: nearestSupportedWeight(font.id, preset.weight),
        }),
        maxWidth: '100%',
      };

  return (
    <article className="card flex flex-col overflow-hidden" aria-labelledby={`font-${font.id}`}>
      <div className="flex flex-wrap items-start justify-between gap-2 px-5 py-4">
        <div>
          <h2 id={`font-${font.id}`} className="font-display text-2xl font-semibold">
            {font.name}
          </h2>
          <p className="mt-1 font-mono text-[0.58rem] uppercase tracking-[0.1em] text-muted">
            {font.family} · {font.weights.join(', ')} · {font.source}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge tone={font.isBaseline ? 'neutral' : 'brand'}>
            {CATEGORY_LABEL[font.category]}
          </Badge>
          {isHindi ? <Badge tone="warning">Devanagari</Badge> : null}
        </div>
      </div>

      <div
        className={
          isHand
            ? 'border-y border-[#e4dccb] px-5 py-5'
            : 'nf-reading nf-tint border-y border-line px-5 py-6'
        }
        style={style}
        lang={isHindi ? 'hi' : 'en'}
      >
        {isHand ? (
          <>
            <p className="text-[1.15em]">Dear Ma&apos;am,</p>
            <p className="mt-1">
              I have finished the water-cycle assignment. The diagram is on the next page.
            </p>
            {isHindi ? (
              <p className="mt-1" lang="hi">
                मैंने अपना गृहकार्य पूरा कर लिया है।
              </p>
            ) : null}
            <p className="mt-1 text-right">Avdhesh</p>
          </>
        ) : (
          <>
            <p className="text-[1.35em] leading-tight">{isHindi ? HI_SAMPLE : 'Aa Bb Cc 0123'}</p>
            <p className="mt-2 opacity-90">{isHindi ? HI_SAMPLE : EN_SAMPLE}</p>
            {!isHindi ? (
              <p className="mt-2 text-[0.8em] opacity-75">I l 1 · O 0 · rn m · vv w</p>
            ) : null}
          </>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm leading-relaxed text-ink">{font.description}</p>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          <span className="font-semibold text-ink">Designed for:</span> {font.designedFor}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          <Button
            size="sm"
            onClick={() => {
              if (font.category === 'handwriting') {
                navigate(`/write?font=${encodeURIComponent(font.id)}`);
                return;
              }
              replacePreset({
                ...preset,
                fontId: font.id,
                weight: nearestSupportedWeight(font.id, preset.weight),
              });
              navigate('/playground');
            }}
          >
            <Type className="h-4 w-4" aria-hidden="true" />{' '}
            {font.category === 'handwriting' ? 'Use this hand' : 'Try it'}
          </Button>
          {font.files[0] ? (
            <a
              className="btn btn-secondary btn-sm"
              href={assetUrl(font.files[0].woff2)}
              download
              aria-label={`Download ${font.name} WOFF2`}
            >
              <Download className="h-4 w-4" aria-hidden="true" /> WOFF2
            </a>
          ) : null}
          {font.files[0]?.ttf ? (
            <a
              className="btn btn-secondary btn-sm"
              href={assetUrl(font.files[0].ttf)}
              download
              aria-label={`Download ${font.name} TTF`}
            >
              <Download className="h-4 w-4" aria-hidden="true" /> TTF
            </a>
          ) : null}
          <a
            className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-brand underline decoration-1 underline-offset-2 hover:decoration-2"
            href={font.licenseUrl}
            target="_blank"
            rel="noreferrer noopener"
          >
            {font.license} <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}

export function GalleryPage() {
  const [filter, setFilter] = useState<'all' | FontCategory>('all');
  const fonts = useMemo(
    () => (filter === 'all' ? FONTS : FONTS.filter((font) => font.category === filter)),
    [filter],
  );
  const { preset, replacePreset } = useReading();
  const navigate = useNavigate();
  const hindi = SAMPLE_TEXTS.find((sample) => sample.language === 'hi');

  return (
    <PageShell
      eyebrow="Font gallery & engine"
      title="Hands for writing. Faces for reading."
      description="Six handwriting hands and five reading faces — ten OFL plus Homemade Apple under Apache-2.0 — all available as WOFF2 and TTF. NeuroFont does not claim to have drawn a new typeface: it is a system built on faces chosen for a job."
      actions={
        <>
          <Badge tone="brand">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> {FONTS.length} faces bundled
          </Badge>
          <Badge tone="neutral">WOFF2 + TTF exports</Badge>
        </>
      }
    >
      <div
        className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-2"
        role="group"
        aria-label="Filter fonts"
      >
        <div className="flex flex-wrap items-center gap-4">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={cn(
                'border-b-2 pb-2 font-mono text-[0.62rem] font-bold uppercase tracking-[0.1em] transition-colors',
                filter === item.id
                  ? 'border-accent text-ink'
                  : 'border-transparent text-muted hover:text-ink',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span
          className="pb-2 font-mono text-[0.58rem] uppercase tracking-[0.1em] text-muted"
          role="status"
        >
          {fonts.length} shown
        </span>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {fonts.map((font) => (
          <FontCard key={font.id} font={font} />
        ))}
      </div>

      <section className="mt-12 grid gap-px border-y border-line bg-line lg:grid-cols-3">
        <div className="bg-canvas p-6">
          <h2 className="flex items-center gap-2 font-mono text-[0.62rem] font-bold uppercase tracking-[0.12em] text-ink">
            <Info className="h-3.5 w-3.5 text-brand" aria-hidden="true" /> Why these faces
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Homemade Apple, Caveat, Patrick Hand, Shadows Into Light, Indie Flower and Kalam cover
            handwriting; Atkinson Hyperlegible, Andika, Lexend, Inter and Noto Sans Devanagari cover
            reading. Each has a job.
          </p>
        </div>
        <div className="bg-canvas p-6">
          <h2 className="flex items-center gap-2 font-mono text-[0.62rem] font-bold uppercase tracking-[0.12em] text-ink">
            <Download className="h-3.5 w-3.5 text-brand" aria-hidden="true" /> The font engine
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            <code className="font-mono text-xs">npm run fonts</code> copies the exact WOFF2 subsets
            the app loads, converts them to TTF with fontTools, writes SHA-256 hashes, and ships the
            licences.
          </p>
        </div>
        <div className="bg-canvas p-6">
          <h2 className="flex items-center gap-2 font-mono text-[0.62rem] font-bold uppercase tracking-[0.12em] text-ink">
            <ArrowUpRight className="h-3.5 w-3.5 text-brand" aria-hidden="true" /> Hindi, without
            fake scores
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Kalam writes Hindi and English by hand; Noto Sans Devanagari covers Hindi reading. The
            analyzer shows surface stats and refuses to apply English formulas.
          </p>
          {hindi ? (
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={() => {
                replacePreset({ ...preset, fontId: 'neurofont-hindi', weight: 400 });
                navigate('/playground');
              }}
            >
              Open the Hindi sample
            </Button>
          ) : null}
        </div>
      </section>

      <p className="mt-6 max-w-3xl border-l-2 border-accent pl-4 text-xs leading-relaxed text-muted">
        Downloads are the subset files used by the interface, not the full upstream families.
        Licence texts are in <code className="font-mono">public/fonts/licenses/</code>; the manifest
        records size and SHA-256 for every file. The gallery never labels a baseline as an
        accessibility font.
      </p>
    </PageShell>
  );
}
