import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eraser,
  FileImage,
  FileText,
  Loader2,
  Lock,
  PenLine,
  Sigma,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Segmented, Switch } from '../components/ui/Switch';
import { Slider } from '../components/ui/Slider';
import { Field, Select } from '../components/ui/Field';
import { useToast } from '../context/toast-context';
import {
  DEFAULT_HANDWRITING_SETTINGS,
  HANDWRITING_LIMITS,
  INK_COLORS,
  PAGE_SIZES,
  PAPER_COLORS,
  handwritingFontStack,
  isHandwritingFont,
  loadHandwritingSettings,
  normalizeHandwritingSettings,
  pageGeometry,
  saveHandwritingSettings,
  todayLabel,
  totalLines,
  type HandwritingSettings,
  type PageSize,
} from '../core/handwriting';
import { HANDWRITING_FONTS, getFont } from '../core/typography';
import {
  buildHandwritingPages,
  drawHandwritingPage,
  ensureHandwritingFont,
} from '../lib/handwriting-render';
import { downloadHandwritingPdf, downloadHandwritingPng } from '../lib/export-handwriting';
import { downloadText } from '../lib/download';
import { storage } from '../lib/storage';
import { cn } from '../lib/cn';

const TEXT_KEY = 'neurofont.handwriting.text.v1';
const MAX_FONT_BYTES = 8 * 1024 * 1024;

const SAMPLES = [
  {
    id: 'physics',
    label: 'Physics answer',
    text: `Q1. Explain the water cycle in your own words.

Water moves through the environment in a continuous cycle. The sun heats the surface of oceans, rivers and lakes, and water changes into vapour. This process is called evaporation. The vapour rises, cools and condenses into tiny droplets that form clouds. When the droplets grow heavy, they fall as rain, snow or hail. This is precipitation.

Some of the water sinks into the ground and becomes groundwater. The rest flows back to rivers and eventually to the sea. Plants also release water vapour through transpiration. The cycle has no beginning and no end.

Q2. Why is the water cycle important?

It moves fresh water around the planet. It also spreads heat and shapes the weather we experience every day.`,
  },
  {
    id: 'hindi',
    label: 'Hindi note',
    text: `प्रश्न 1. जल चक्र क्या है?

सूर्य की ऊष्मा से समुद्र, नदियों और झीलों का जल वाष्प बनकर हवा में मिल जाता है। इसे वाष्पीकरण कहते हैं। यह वाष्प ऊपर जाकर ठंडी होती है और बादल बनाती है।

भारी होने पर यह वर्षा के रूप में धरती पर लौटती है। इसे वर्षण कहते हैं। कुछ जल भूमि के नीचे चला जाता है और कुछ नदियों से होकर समुद्र तक पहुँचता है। पौधे भी वाष्प छोड़ते हैं। इस प्रकार जल लगातार एक चक्र में चलता रहता है।`,
  },
  {
    id: 'short',
    label: 'Short note',
    text: `Dear Ma'am,

I could not attend the practical class on Monday because I was unwell. I have completed the experiment at home and attached the observations. May I submit the record book tomorrow after school?

Thank you,
Avdhesh`,
  },
];

const SYMBOLS: Array<[string, string]> = [
  ['×', 'multiply'],
  ['÷', 'divide'],
  ['±', 'plus or minus'],
  ['√', 'square root'],
  ['π', 'pi'],
  ['∞', 'infinity'],
  ['∑', 'sum'],
  ['∫', 'integral'],
  ['≈', 'approximately'],
  ['≠', 'not equal'],
  ['≤', 'less than or equal'],
  ['≥', 'greater than or equal'],
  ['°', 'degree'],
  ['µ', 'micro'],
  ['Ω', 'ohm'],
  ['α', 'alpha'],
  ['β', 'beta'],
  ['θ', 'theta'],
  ['Δ', 'delta'],
  ['→', 'right arrow'],
  ['⇌', 'equilibrium'],
  ['↑', 'up arrow'],
  ['↓', 'down arrow'],
  ['²', 'squared'],
  ['³', 'cubed'],
  ['½', 'one half'],
  ['¼', 'one quarter'],
  ['‰', 'per mille'],
];

const PANELS = [
  { id: 'hand', label: 'Hand' },
  { id: 'paper', label: 'Paper' },
  { id: 'layout', label: 'Layout' },
] as const;

type Panel = (typeof PANELS)[number]['id'];

function loadText(): string {
  return storage.getItem(TEXT_KEY) ?? SAMPLES[0]!.text;
}

function inkLabel(value: string): string {
  return (
    INK_COLORS.find((ink) => ink.value.toLowerCase() === value.toLowerCase())?.name ?? 'Custom ink'
  );
}

export function WritePage() {
  const { notify } = useToast();
  const [searchParams] = useSearchParams();
  const [settings, setSettings] = useState<HandwritingSettings>(() => {
    const base = loadHandwritingSettings(storage);
    const requested = searchParams.get('font');
    return requested && isHandwritingFont(requested) ? { ...base, fontId: requested } : base;
  });
  const [text, setText] = useState(loadText);
  const [page, setPage] = useState(0);
  const [panel, setPanel] = useState<Panel>('hand');
  const [fontVersion, setFontVersion] = useState(0);
  const [fontError, setFontError] = useState<string | undefined>();
  const [busy, setBusy] = useState<'png' | 'pdf' | null>(null);
  const [progress, setProgress] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // fontVersion deliberately busts the memo once the webfont has loaded.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const pages = useMemo(() => buildHandwritingPages(settings, text), [settings, text, fontVersion]);
  const safePage = Math.min(page, pages.length - 1);
  const geometry = pageGeometry(settings);
  const hasText = text.trim().length > 0;
  const lineCount = hasText ? totalLines(pages) : 0;
  const wordCount = hasText ? text.trim().split(/\s+/).length : 0;
  const activeFont = settings.fontId === 'custom' ? null : getFont(settings.fontId);
  const previewFont =
    settings.fontId === 'custom' ? (settings.customFamily ?? 'Custom font') : activeFont?.name;
  const isHindi = text.match(/[\u0900-\u097F]/) !== null;

  useEffect(() => {
    saveHandwritingSettings(storage, settings);
  }, [settings]);

  useEffect(() => {
    storage.setItem(TEXT_KEY, text);
  }, [text]);

  useEffect(() => {
    let active = true;
    ensureHandwritingFont(settings).then(() => {
      if (active) setFontVersion((value) => value + 1);
    });
    return () => {
      active = false;
    };
    // Only font identity and size change the metrics.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.fontId, settings.customFamily, settings.fontSizePx]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawHandwritingPage(canvas, pages[safePage] ?? [], settings, safePage, pages.length);
  }, [pages, safePage, settings, fontVersion]);

  const update = (patch: Partial<HandwritingSettings>) => {
    setSettings((current) => normalizeHandwritingSettings({ ...current, ...patch }));
    setFontError(undefined);
  };

  const loadSample = (sample: (typeof SAMPLES)[number]) => {
    setText(sample.text);
    setPage(0);
  };

  const insertSymbol = (symbol: string) => {
    const textarea = textareaRef.current;
    const start = textarea?.selectionStart ?? text.length;
    const end = textarea?.selectionEnd ?? text.length;
    setText(`${text.slice(0, start)}${symbol}${text.slice(end)}`);
    requestAnimationFrame(() => {
      if (!textarea) return;
      textarea.focus();
      textarea.setSelectionRange(start + symbol.length, start + symbol.length);
    });
  };

  const handleFontFile = async (file: File) => {
    setFontError(undefined);
    if (file.size > MAX_FONT_BYTES) {
      setFontError('That font is larger than 8 MB. Try a single-weight TTF or WOFF2.');
      return;
    }
    try {
      const buffer = await file.arrayBuffer();
      const family = `NeuroFont Custom ${Date.now().toString(36)}`;
      const face = new FontFace(family, buffer);
      await face.load();
      document.fonts.add(face);
      setSettings((current) =>
        normalizeHandwritingSettings({ ...current, fontId: 'custom', customFamily: family }),
      );
      notify(`“${file.name}” loaded for this session.`, 'success');
    } catch {
      setFontError('That file is not a font the browser can load. Try TTF, OTF, WOFF or WOFF2.');
      notify('Could not load that font file.', 'error');
    }
  };

  const exportPng = async () => {
    if (!hasText || busy) return;
    setBusy('png');
    try {
      await downloadHandwritingPng(settings, text, safePage);
      notify(`Page ${safePage + 1} exported as PNG.`, 'success');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'PNG export failed.', 'error');
    } finally {
      setBusy(null);
    }
  };

  const exportPdf = async () => {
    if (!hasText || busy) return;
    setBusy('pdf');
    setProgress('Preparing pages…');
    try {
      const count = await downloadHandwritingPdf(settings, text, ({ page: current, total }) =>
        setProgress(`Rendering page ${current} of ${total}…`),
      );
      notify(`PDF exported with ${count} page${count === 1 ? '' : 's'}.`, 'success');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'PDF export failed.', 'error');
    } finally {
      setBusy(null);
      setProgress('');
    }
  };

  return (
    <PageShell
      eyebrow="Handwriting studio"
      title="Type it. Hand it in."
      description="Turn typed notes into a clean handwritten page on ruled paper. Pick a hand, set the ink, add the date, then export a PNG or a multi-page PDF."
      actions={
        <>
          <Badge tone="brand">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> PNG + PDF
          </Badge>
          <Badge>{PAGE_SIZES[settings.pageSize].label}</Badge>
          <Badge>
            <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Text stays local
          </Badge>
        </>
      }
    >
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr),minmax(340px,0.82fr)]">
        <div className="contents lg:block lg:space-y-6">
          <section className="order-1 card" aria-labelledby="write-text-heading">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
              <h2 id="write-text-heading" className="flex items-center gap-2 text-base">
                <PenLine className="h-4 w-4 text-brand" aria-hidden="true" /> 01 / Your text
              </h2>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted">
                  {wordCount} words · {pages.length} page{pages.length === 1 ? '' : 's'}
                </span>
                <Button variant="ghost" size="sm" onClick={() => setText('')} disabled={!hasText}>
                  <Eraser className="h-4 w-4" aria-hidden="true" /> Clear
                </Button>
              </div>
            </div>
            <div className="p-5">
              <label htmlFor="write-text" className="hint block">
                Line breaks and blank lines are preserved.
              </label>
              <textarea
                ref={textareaRef}
                id="write-text"
                value={text}
                onChange={(event) => {
                  setText(event.target.value);
                  setPage(0);
                }}
                className="input mt-2 min-h-[13rem] resize-y bg-canvas leading-relaxed"
                aria-describedby="write-text-count"
                spellCheck
              />
              <p
                id="write-text-count"
                className="hint mt-2 flex flex-wrap items-center justify-between gap-2"
              >
                <span>
                  {wordCount} words · {lineCount} line{lineCount === 1 ? '' : 's'} · {pages.length}{' '}
                  page
                  {pages.length === 1 ? '' : 's'}
                </span>
                <span className="font-mono text-[0.58rem] uppercase tracking-[0.12em]">
                  {isHindi ? 'Devanagari detected' : 'Latin script'}
                </span>
              </p>

              <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Sample text">
                {SAMPLES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    className="chip text-xs"
                    onClick={() => loadSample(sample)}
                  >
                    {sample.label}
                  </button>
                ))}
              </div>

              <details className="mt-4 border-t border-line pt-3">
                <summary className="flex items-center gap-2 font-mono text-[0.62rem] font-bold uppercase tracking-[0.12em] text-ink">
                  <Sigma className="h-4 w-4 text-brand" aria-hidden="true" /> Maths &amp; science
                  symbols
                </summary>
                <div
                  className="mt-3 grid grid-cols-8 gap-1.5"
                  role="group"
                  aria-label="Insert a symbol"
                >
                  {SYMBOLS.map(([symbol, name]) => (
                    <button
                      key={symbol}
                      type="button"
                      onClick={() => insertSymbol(symbol)}
                      aria-label={`Insert ${name}`}
                      title={name}
                      className="flex h-9 items-center justify-center border border-line bg-canvas font-mono text-sm text-ink transition-colors hover:border-ink hover:bg-surface-2"
                    >
                      {symbol}
                    </button>
                  ))}
                </div>
              </details>
            </div>
          </section>

          <section className="order-3 card" aria-label="Settings">
            <div className="flex border-b border-line" role="group" aria-label="Settings group">
              {PANELS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={panel === item.id}
                  onClick={() => setPanel(item.id)}
                  className={cn(
                    'flex-1 border-b-2 px-3 py-3 font-mono text-[0.62rem] font-bold uppercase tracking-[0.14em] transition-colors',
                    panel === item.id
                      ? 'border-accent text-ink'
                      : 'border-transparent text-muted hover:text-ink',
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="p-5">
              {panel === 'hand' ? (
                <div className="space-y-5">
                  <Field id="write-font" label="Handwriting style">
                    <Select
                      id="write-font"
                      value={settings.fontId === 'custom' ? 'custom' : settings.fontId}
                      onChange={(event) => {
                        if (event.target.value === 'custom') {
                          fileRef.current?.click();
                          return;
                        }
                        update({ fontId: event.target.value });
                      }}
                      hint={
                        activeFont
                          ? `${activeFont.source} · ${activeFont.license}`
                          : 'Loaded from your device for this session.'
                      }
                    >
                      {HANDWRITING_FONTS.map((font) => (
                        <option key={font.id} value={font.id}>
                          {font.name}
                          {font.scripts.includes('devanagari') ? ' · हिंदी' : ''}
                        </option>
                      ))}
                      <option value="custom">Your own font…</option>
                    </Select>
                  </Field>

                  <div
                    className="border border-line bg-surface-2 px-4 py-3"
                    style={{
                      fontFamily: handwritingFontStack(settings),
                      color: settings.inkColor,
                      fontSize: 23,
                    }}
                    aria-label={`Alphabet preview in ${previewFont}`}
                  >
                    {isHindi ? 'अ आ क ख ग — पढ़ना और लिखना' : 'Aa Bb Cc 123 — The quick brown fox'}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={fileRef}
                      id="write-font-file"
                      type="file"
                      accept=".ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2"
                      className="peer sr-only"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) void handleFontFile(file);
                        event.target.value = '';
                      }}
                    />
                    <label
                      htmlFor="write-font-file"
                      className="btn btn-secondary btn-sm cursor-pointer peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus"
                    >
                      <Upload className="h-4 w-4" aria-hidden="true" /> Upload a font
                    </label>
                    {settings.fontId === 'custom' && settings.customFamily ? (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() =>
                          update({
                            fontId: DEFAULT_HANDWRITING_SETTINGS.fontId,
                            customFamily: null,
                          })
                        }
                      >
                        <X className="h-4 w-4" aria-hidden="true" /> Remove
                      </button>
                    ) : null}
                    <span className="hint">TTF · OTF · WOFF · WOFF2 · max 8 MB</span>
                  </div>
                  {fontError ? (
                    <p className="text-xs font-semibold text-danger" role="alert">
                      {fontError}
                    </p>
                  ) : null}

                  <div>
                    <span className="label">Ink</span>
                    <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Ink colour">
                      {INK_COLORS.map((ink) => (
                        <button
                          key={ink.id}
                          type="button"
                          aria-pressed={settings.inkColor.toLowerCase() === ink.value.toLowerCase()}
                          onClick={() => update({ inkColor: ink.value })}
                          className={cn(
                            'flex min-h-11 items-center gap-2 border p-2 text-left text-xs font-semibold transition-colors',
                            settings.inkColor.toLowerCase() === ink.value.toLowerCase()
                              ? 'border-ink bg-surface-2'
                              : 'border-line hover:border-ink',
                          )}
                        >
                          <span
                            className="h-4 w-4 shrink-0 rounded-full border border-ink/20"
                            style={{ backgroundColor: ink.value }}
                            aria-hidden="true"
                          />
                          {ink.name}
                        </button>
                      ))}
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <label htmlFor="write-ink" className="text-xs text-muted">
                        Custom ink
                      </label>
                      <input
                        id="write-ink"
                        type="color"
                        value={settings.inkColor}
                        onChange={(event) => update({ inkColor: event.target.value })}
                        style={{ width: '4.5rem', height: '2.1rem' }}
                      />
                      <code className="font-mono text-xs text-muted">{settings.inkColor}</code>
                    </div>
                  </div>
                </div>
              ) : null}

              {panel === 'paper' ? (
                <div className="space-y-5">
                  <div>
                    <span className="label">Paper colour</span>
                    <div
                      className="grid grid-cols-3 gap-1.5"
                      role="group"
                      aria-label="Paper colour"
                    >
                      {PAPER_COLORS.map((paper) => (
                        <button
                          key={paper.id}
                          type="button"
                          aria-pressed={
                            settings.paperColor.toLowerCase() === paper.value.toLowerCase()
                          }
                          onClick={() => update({ paperColor: paper.value })}
                          className={cn(
                            'flex min-h-11 items-center gap-2 border p-2 text-left text-xs font-semibold transition-colors',
                            settings.paperColor.toLowerCase() === paper.value.toLowerCase()
                              ? 'border-ink bg-surface-2'
                              : 'border-line hover:border-ink',
                          )}
                        >
                          <span
                            className="h-4 w-4 shrink-0 rounded-full border border-ink/20"
                            style={{ backgroundColor: paper.value }}
                            aria-hidden="true"
                          />
                          {paper.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Switch
                      id="write-ruled"
                      label="Notebook rules"
                      description="Horizontal lines the writing sits on."
                      checked={settings.ruled}
                      onChange={(checked) => update({ ruled: checked })}
                    />
                    <Switch
                      id="write-margin"
                      label="Margin line"
                      description="Red vertical rule on the left."
                      checked={settings.margin}
                      onChange={(checked) => update({ margin: checked })}
                    />
                    <Switch
                      id="write-date"
                      label="Date"
                      description="Small date in the top-right corner."
                      checked={settings.showDate}
                      onChange={(checked) => update({ showDate: checked })}
                    />
                    {settings.showDate ? (
                      <div>
                        <label htmlFor="write-date-text" className="label text-xs">
                          Date text
                        </label>
                        <input
                          id="write-date-text"
                          value={settings.dateText}
                          maxLength={40}
                          onChange={(event) => update({ dateText: event.target.value })}
                          className="input py-2 text-sm"
                        />
                        <button
                          type="button"
                          className="mt-1 font-mono text-[0.6rem] font-bold uppercase tracking-[0.1em] text-brand underline underline-offset-2"
                          onClick={() => update({ dateText: todayLabel() })}
                        >
                          Use today
                        </button>
                      </div>
                    ) : null}
                    <Switch
                      id="write-scanned"
                      label="Scanned lighting"
                      description="Uneven light, paper grain and a top-to-bottom scan shadow."
                      checked={settings.scanned}
                      onChange={(checked) => update({ scanned: checked })}
                    />
                  </div>

                  <Segmented<PageSize>
                    label="Page size"
                    value={settings.pageSize}
                    onChange={(value) => update({ pageSize: value })}
                    options={[
                      { value: 'a4', label: 'A4' },
                      { value: 'letter', label: 'US Letter' },
                    ]}
                  />
                </div>
              ) : null}

              {panel === 'layout' ? (
                <div className="space-y-5">
                  <Slider
                    id="write-size"
                    label="Writing size"
                    value={settings.fontSizePx}
                    min={HANDWRITING_LIMITS.fontSizePx.min}
                    max={HANDWRITING_LIMITS.fontSizePx.max}
                    step={HANDWRITING_LIMITS.fontSizePx.step}
                    onChange={(value) => update({ fontSizePx: value })}
                    format={(value) => `${value}px`}
                  />
                  <Slider
                    id="write-leading"
                    label="Line spacing"
                    value={settings.lineHeight}
                    min={HANDWRITING_LIMITS.lineHeight.min}
                    max={HANDWRITING_LIMITS.lineHeight.max}
                    step={HANDWRITING_LIMITS.lineHeight.step}
                    onChange={(value) => update({ lineHeight: value })}
                    format={(value) => `${value.toFixed(2)}×`}
                  />
                  <Slider
                    id="write-top"
                    label="Top offset"
                    value={settings.topOffset}
                    min={HANDWRITING_LIMITS.topOffset.min}
                    max={HANDWRITING_LIMITS.topOffset.max}
                    step={HANDWRITING_LIMITS.topOffset.step}
                    onChange={(value) => update({ topOffset: value })}
                    format={(value) => `${value}px`}
                  />
                  <Slider
                    id="write-word"
                    label="Word spacing"
                    value={settings.wordSpacing}
                    min={HANDWRITING_LIMITS.wordSpacing.min}
                    max={HANDWRITING_LIMITS.wordSpacing.max}
                    step={HANDWRITING_LIMITS.wordSpacing.step}
                    onChange={(value) => update({ wordSpacing: value })}
                    format={(value) => `${value.toFixed(1)}px`}
                    hint="Canvas2D word spacing where supported."
                  />
                  <p className="border-t border-line pt-3 font-mono text-[0.58rem] uppercase tracking-[0.1em] text-muted">
                    {geometry.linesPerPage} lines per {PAGE_SIZES[settings.pageSize].label} page ·{' '}
                    {lineCount} used
                  </p>
                </div>
              ) : null}
            </div>
          </section>
        </div>

        <div className="order-2 lg:sticky lg:top-24">
          <section className="card overflow-hidden" aria-labelledby="preview-heading">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
              <div>
                <h2
                  id="preview-heading"
                  className="font-mono text-[0.62rem] font-bold uppercase tracking-[0.16em] text-muted"
                >
                  Preview / 03
                </h2>
                <p className="mt-0.5 font-display text-2xl font-semibold leading-none text-ink">
                  {previewFont} · {settings.fontSizePx}px
                </p>
              </div>
              {pages.length > 1 ? (
                <div className="flex items-center gap-1" role="group" aria-label="Preview page">
                  <button
                    type="button"
                    className="icon-btn h-8 w-8"
                    onClick={() => setPage(Math.max(0, safePage - 1))}
                    disabled={safePage === 0}
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span
                    className="min-w-14 text-center font-mono text-xs font-semibold text-ink"
                    aria-live="polite"
                  >
                    {safePage + 1} / {pages.length}
                  </span>
                  <button
                    type="button"
                    className="icon-btn h-8 w-8"
                    onClick={() => setPage(Math.min(pages.length - 1, safePage + 1))}
                    disabled={safePage >= pages.length - 1}
                    aria-label="Next page"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <Badge>1 page</Badge>
              )}
            </div>

            <div className="desk p-4 sm:p-6">
              <figure className="relative mx-auto w-full max-w-[30rem]">
                <div className="paper-frame-sm relative overflow-hidden p-1.5">
                  <canvas
                    ref={canvasRef}
                    width={geometry.width}
                    height={geometry.height}
                    className="block h-auto w-full"
                    role="img"
                    aria-label={`Preview of page ${safePage + 1} of ${pages.length}. ${lineCount} handwritten line${lineCount === 1 ? '' : 's'} on ${PAGE_SIZES[settings.pageSize].label} paper.`}
                    aria-describedby="preview-caption"
                  />
                  {!hasText ? (
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-canvas/90 p-6 text-center">
                      <PenLine className="h-8 w-8 text-brand" aria-hidden="true" />
                      <p className="font-heading text-sm font-semibold text-ink">
                        Your handwriting appears here
                      </p>
                      <p className="max-w-xs text-xs text-muted">
                        Type or paste text on the left. The page updates as you go.
                      </p>
                    </div>
                  ) : null}
                </div>
                <figcaption
                  id="preview-caption"
                  className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[0.56rem] uppercase tracking-[0.1em] text-muted"
                >
                  <span>
                    Page {safePage + 1} / {pages.length} · {PAGE_SIZES[settings.pageSize].label}
                  </span>
                  <span>
                    {settings.ruled ? 'Ruled' : 'Plain'} ·{' '}
                    {settings.scanned ? 'Scanned light' : 'Clean'}
                  </span>
                </figcaption>
              </figure>
            </div>

            <div className="border-t border-line p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="accent"
                  onClick={exportPdf}
                  disabled={!hasText || busy !== null}
                  aria-describedby="export-note"
                >
                  {busy === 'pdf' ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <FileText className="h-4 w-4" aria-hidden="true" />
                  )}
                  {busy === 'pdf'
                    ? 'Building PDF…'
                    : `Download PDF${pages.length > 1 ? ` (${pages.length})` : ''}`}
                </Button>
                <Button
                  variant="secondary"
                  onClick={exportPng}
                  disabled={!hasText || busy !== null}
                >
                  {busy === 'png' ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <FileImage className="h-4 w-4" aria-hidden="true" />
                  )}
                  {busy === 'png' ? 'Rendering…' : 'PNG'}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    const css = `font-family: ${handwritingFontStack(settings)}; font-size: ${settings.fontSizePx}px; line-height: ${settings.lineHeight}; color: ${settings.inkColor};`;
                    downloadText(
                      'neurofont-handwriting.css',
                      `.nf-handwriting { ${css} }\n`,
                      'text/css',
                    );
                    notify('Handwriting CSS downloaded.', 'success');
                  }}
                >
                  <Download className="h-4 w-4" aria-hidden="true" /> CSS
                </Button>
              </div>
              <p id="export-note" className="hint mt-3">
                PDF exports every page. PNG exports the page you are viewing. Files are generated on
                this device.
              </p>
              <div
                aria-live="polite"
                className="mt-1 min-h-[1.25rem] font-mono text-[0.6rem] uppercase tracking-[0.1em] text-brand"
              >
                {progress}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-3 font-mono text-[0.56rem] uppercase tracking-[0.1em] text-muted">
                <span>{inkLabel(settings.inkColor)}</span>
                <span>·</span>
                <span>{PAGE_SIZES[settings.pageSize].label}</span>
                <span>·</span>
                <Link to="/gallery" className="font-bold text-brand underline underline-offset-2">
                  More hands
                </Link>
              </div>
            </div>
          </section>

          <p className="mt-4 border-l-2 border-accent pl-3 text-xs leading-relaxed text-muted">
            A note on use: this is for notes, drafts and practice. Submitting generated handwriting
            as your own work may break your school’s rules — check before you hand it in.
          </p>
        </div>
      </div>
    </PageShell>
  );
}
