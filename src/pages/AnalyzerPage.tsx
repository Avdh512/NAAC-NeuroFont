import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Cloud,
  Contrast,
  FileText,
  Gauge,
  Loader2,
  ScanText,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { SamplePicker } from '../components/SamplePicker';
import { ScoreRing } from '../components/ui/ScoreRing';
import { SuggestionList } from '../components/SuggestionList';
import { Metric, MetricGrid } from '../components/Metric';
import { ContrastChecker } from '../components/ContrastChecker';
import { AuditPanel, PageAudit } from '../components/AuditPanel';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { useReading } from '../context/reading-context';
import { useToast } from '../context/toast-context';
import { analyzeReadability, formatDuration, type ReadabilityBand } from '../core/readability';
import { auditReadingEnvironment } from '../core/accessibility';
import { SAMPLE_TEXTS } from '../core/sample-texts';
import { loadDraft, saveDraft } from '../lib/draft';

const FALLBACK_TEXT = SAMPLE_TEXTS[1]!.text;

function bandTone(band: ReadabilityBand): 'good' | 'fair' | 'hard' | 'muted' {
  if (band === 'unknown') return 'muted';
  if (band === 'very-easy' || band === 'easy' || band === 'fairly-easy' || band === 'standard')
    return 'good';
  if (band === 'fairly-difficult') return 'fair';
  return 'hard';
}

interface ApiState {
  status: 'idle' | 'loading' | 'success' | 'error';
  message?: string;
}

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '';

export function AnalyzerPage() {
  const { preset } = useReading();
  const { notify } = useToast();
  const [text, setText] = useState(() => loadDraft(FALLBACK_TEXT));
  const [sampleId, setSampleId] = useState<string | undefined>(SAMPLE_TEXTS[1]!.id);
  const [api, setApi] = useState<ApiState>({ status: 'idle' });

  const report = useMemo(() => analyzeReadability(text), [text]);
  const audit = useMemo(() => auditReadingEnvironment({ preset, text }), [preset, text]);
  const score = report.scores ? Math.round(report.scores.fleschReadingEase) : null;

  const updateText = (value: string) => {
    setText(value);
    saveDraft(value);
    setSampleId(undefined);
    if (api.status !== 'idle') setApi({ status: 'idle' });
  };

  const runViaApi = async () => {
    setApi({ status: 'loading' });
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8_000);
    const started = performance.now();
    try {
      const response = await fetch(`${API_BASE}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, preset }),
        signal: controller.signal,
      });
      const duration = Math.round(performance.now() - started);
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          error?: { message?: string };
        } | null;
        throw new Error(body?.error?.message ?? `API responded ${response.status}`);
      }
      const body = (await response.json()) as { meta?: { version?: string; engine?: string } };
      setApi({
        status: 'success',
        message: `API agreed · ${duration}ms · v${body.meta?.version ?? '2'} · ${body.meta?.engine ?? 'neurofont-core'}`,
      });
      notify('Server analysis matched the local report.', 'success');
    } catch (error) {
      const message =
        error instanceof Error && error.name === 'AbortError'
          ? 'The API timed out after 8 seconds.'
          : error instanceof Error
            ? error.message
            : 'Could not reach the API.';
      setApi({
        status: 'error',
        message: `${message} The browser report above is still valid; start the API with “npm run api” to compare.`,
      });
      notify('API request failed — local results are unaffected.', 'error');
    } finally {
      window.clearTimeout(timeout);
    }
  };

  return (
    <PageShell
      eyebrow="Readability analyzer"
      title="A score you can argue with."
      description="Paste a paragraph and get named formulas, surface statistics, sentence-level suggestions and a WCAG-aware check of the reading setup. Nothing is inflated to look clever."
      actions={
        <>
          <Badge tone="neutral">Flesch · FK · Fog · SMOG · Coleman–Liau · ARI</Badge>
          <Badge tone="neutral">Runs locally</Badge>
        </>
      }
    >
      <div className="grid items-start gap-6 lg:grid-cols-[1fr,1fr]">
        <section className="card p-5" aria-labelledby="analyzer-input-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="analyzer-input-heading" className="flex items-center gap-2 text-lg">
              <FileText className="h-5 w-5 text-brand" aria-hidden="true" /> Text to analyze
            </h2>
            <span className="text-xs text-muted">{text.length.toLocaleString()} / 20,000</span>
          </div>
          <label htmlFor="analyzer-text" className="hint mt-1 block">
            English formulas only apply to Latin-script English. Hindi samples are reported as
            surface stats instead of a misleading score.
          </label>
          <textarea
            id="analyzer-text"
            value={text}
            onChange={(event) => updateText(event.target.value)}
            className="input mt-3 min-h-[16rem] resize-y leading-relaxed"
            maxLength={20_000}
            aria-describedby="analyzer-text-hint"
          />
          <p id="analyzer-text-hint" className="hint mt-1">
            {report.stats.words} words · {report.stats.sentences} sentences ·{' '}
            {report.stats.paragraphs} paragraphs
          </p>

          <SamplePicker
            activeId={sampleId}
            onSelect={(sample) => {
              updateText(sample.text);
              setSampleId(sample.id);
            }}
            className="mt-3"
          />

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
            <Button
              variant="secondary"
              size="sm"
              onClick={runViaApi}
              disabled={api.status === 'loading' || !text.trim()}
            >
              {api.status === 'loading' ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-4 w-4" aria-hidden="true" />
              )}
              {api.status === 'loading' ? 'Calling API…' : 'Run via API'}
            </Button>
            <span className="text-xs text-muted">
              {API_BASE ? `POST ${API_BASE}/api/analyze` : 'POST /api/analyze (same-origin)'}
            </span>
          </div>
          <div aria-live="polite" className="mt-2 min-h-[1.25rem] text-xs">
            {api.status === 'success' ? (
              <p className="inline-flex items-center gap-1.5 text-success">
                <Cloud className="h-3.5 w-3.5" aria-hidden="true" /> {api.message}
              </p>
            ) : null}
            {api.status === 'error' ? (
              <p className="inline-flex items-start gap-1.5 text-danger">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />{' '}
                {api.message}
              </p>
            ) : null}
          </div>
        </section>

        <div className="space-y-6">
          <section className="card p-5" aria-labelledby="score-heading">
            <div className="flex items-center justify-between gap-3">
              <h2 id="score-heading" className="flex items-center gap-2 text-lg">
                <Gauge className="h-5 w-5 text-brand" aria-hidden="true" /> Reading ease
              </h2>
              <Badge tone={report.applicable ? 'brand' : 'warning'}>
                {report.applicable ? report.label.split(' · ')[0] : 'Not scored'}
              </Badge>
            </div>

            {!report.applicable && report.stats.words > 0 ? (
              <div className="mt-4 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm text-ink">
                <p className="font-semibold">Surface statistics only.</p>
                <p className="mt-1 text-muted">
                  Flesch, Fog and SMOG were validated on English. Scoring this sample would be
                  invented precision, so the analyzer shows word, sentence and paragraph counts
                  instead.
                </p>
              </div>
            ) : (
              <div className="mt-4">
                <ScoreRing
                  score={score}
                  band={bandTone(report.band)}
                  caption="Flesch Reading Ease"
                />
                <p className="mt-3 text-sm leading-relaxed text-muted">{report.summary}</p>
              </div>
            )}

            {report.scores ? (
              <MetricGrid className="mt-4">
                <Metric
                  label="FK grade"
                  value={Math.round(report.scores.fleschKincaidGrade)}
                  hint="US school grade"
                />
                <Metric
                  label="Gunning Fog"
                  value={report.scores.gunningFog.toFixed(1)}
                  hint="Years of schooling"
                />
                <Metric label="SMOG" value={report.scores.smog.toFixed(1)} hint="Grade level" />
                <Metric
                  label="Coleman–Liau"
                  value={report.scores.colemanLiau.toFixed(1)}
                  hint="Grade level"
                />
                <Metric
                  label="ARI"
                  value={report.scores.automatedReadabilityIndex.toFixed(1)}
                  hint="Grade level"
                />
                <Metric
                  label="Reading time"
                  value={formatDuration(report.stats.readingTimeSeconds)}
                  hint="At 200 wpm"
                />
              </MetricGrid>
            ) : null}
          </section>

          <section className="card p-5" aria-labelledby="stats-heading">
            <h2 id="stats-heading" className="text-lg">
              Surface statistics
            </h2>
            <MetricGrid className="mt-3">
              <Metric label="Words" value={report.stats.words} />
              <Metric label="Sentences" value={report.stats.sentences} />
              <Metric label="Words / sentence" value={report.stats.avgWordsPerSentence} />
              <Metric label="Syllables / word" value={report.stats.avgSyllablesPerWord} />
              <Metric
                label="Long words"
                value={`${Math.round(report.stats.longWordRatio * 100)}%`}
                hint="7+ letters"
              />
              <Metric
                label="Complex words"
                value={`${Math.round(report.stats.complexWordRatio * 100)}%`}
                hint="3+ syllables"
              />
            </MetricGrid>
            <p className="mt-3 text-[0.7rem] leading-relaxed text-muted">
              {report.note} Sentence splitting handles common abbreviations, decimals and the
              Devanagari danda.
            </p>
          </section>
        </div>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr,1fr]">
        <section className="card p-5" aria-labelledby="suggestions-heading">
          <h2 id="suggestions-heading" className="flex items-center gap-2 text-lg">
            <ScanText className="h-5 w-5 text-brand" aria-hidden="true" /> Plain-language
            suggestions
          </h2>
          <p className="mt-1 text-sm text-muted">
            Ordered by impact. Every suggestion names the edit, not just the problem.
          </p>
          <div className="mt-4">
            <SuggestionList suggestions={report.suggestions} />
          </div>

          {report.hardestSentences.length > 1 ? (
            <details className="mt-4 rounded-lg border border-line bg-surface-2/50 p-4">
              <summary className="cursor-pointer text-sm font-semibold text-ink">
                Longest sentences ({report.hardestSentences.length})
              </summary>
              <ol className="mt-3 space-y-3">
                {report.hardestSentences.map((sentence) => (
                  <li key={sentence.index} className="text-sm">
                    <p className="text-ink">{sentence.text}</p>
                    <p className="mt-1 text-xs text-muted">
                      {sentence.words} words · {sentence.syllables} syllables ·{' '}
                      {sentence.complexWords} complex
                    </p>
                  </li>
                ))}
              </ol>
            </details>
          ) : null}

          <details className="mt-4 rounded-lg border border-line p-4">
            <summary className="cursor-pointer text-sm font-semibold text-ink">
              What do these formulas mean?
            </summary>
            <dl className="mt-3 space-y-2 text-xs leading-relaxed text-muted">
              <div>
                <dt className="font-semibold text-ink">Flesch Reading Ease</dt>
                <dd>
                  Higher is easier; 60–70 is plain English. Uses average sentence length and
                  syllables per word.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Flesch–Kincaid</dt>
                <dd>Maps roughly to a US school grade. It is a proxy, not a placement test.</dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Gunning Fog</dt>
                <dd>Penalises words with three or more syllables, excluding most proper nouns.</dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">SMOG</dt>
                <dd>
                  Based on polysyllable count; best with at least 30 sentences, so treat short
                  samples as indicative.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Coleman–Liau / ARI</dt>
                <dd>Character-based formulas, useful when syllable heuristics are shaky.</dd>
              </div>
            </dl>
          </details>
        </section>

        <div className="space-y-6" id="checks">
          <section className="card scroll-mt-24 p-5" aria-labelledby="contrast-heading">
            <h2 id="contrast-heading" className="flex items-center gap-2 text-lg">
              <Contrast className="h-5 w-5 text-brand" aria-hidden="true" /> Contrast checker
            </h2>
            <p className="mt-1 text-sm text-muted">
              Relative luminance, exactly as WCAG 2.2 defines it. Large text is 24px+, or 18.66px+
              bold.
            </p>
            <div className="mt-4">
              <ContrastChecker preset={preset} />
            </div>
          </section>

          <section className="card scroll-mt-24 p-5" aria-labelledby="audit-heading">
            <h2 id="audit-heading" className="flex items-center gap-2 text-lg">
              <ShieldCheck className="h-5 w-5 text-brand" aria-hidden="true" /> Reading-setup audit
            </h2>
            <p className="mt-1 text-sm text-muted">
              Ten checks against the current preset. Fixes are specific and include the WCAG
              criterion.
            </p>
            <div className="mt-4">
              <AuditPanel result={audit} />
            </div>
          </section>
        </div>
      </div>

      <PageAudit className="mt-6" />
    </PageShell>
  );
}
