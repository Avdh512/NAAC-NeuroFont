import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Columns2, Download, FileJson, Save, ScanText, Type } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { PresetEditor } from '../components/PresetEditor';
import { ReadingPane } from '../components/ReadingPane';
import { SamplePicker } from '../components/SamplePicker';
import { SuggestionList } from '../components/SuggestionList';
import { Badge } from '../components/ui/Badge';
import { Button, LinkButton } from '../components/ui/Button';
import { CopyButton } from '../components/CopyButton';
import { EmptyState } from '../components/ui/EmptyState';
import { Input } from '../components/ui/Field';
import { useReading } from '../context/reading-context';
import { useToast } from '../context/toast-context';
import { analyzeReadability, formatDuration } from '../core/readability';
import { auditReadingEnvironment } from '../core/accessibility';
import { contrastRatio } from '../core/contrast';
import { presetToCss } from '../core/typography';
import { SAMPLE_TEXTS } from '../core/sample-texts';
import { loadDraft, saveDraft } from '../lib/draft';
import { downloadJson } from '../lib/download';
import { cn } from '../lib/cn';

const DEFAULT_TEXT = SAMPLE_TEXTS[0]!.text;
type ViewMode = 'both' | 'neuro' | 'baseline';

export function PlaygroundPage() {
  const { preset, saveAsProfile } = useReading();
  const { notify } = useToast();
  const [text, setText] = useState(() => loadDraft(DEFAULT_TEXT));
  const [sampleId, setSampleId] = useState<string | undefined>(SAMPLE_TEXTS[0]!.id);
  const [view, setView] = useState<ViewMode>('both');
  const [profileName, setProfileName] = useState('');
  const [nameError, setNameError] = useState<string | undefined>();

  const report = useMemo(() => analyzeReadability(text), [text]);
  const audit = useMemo(() => auditReadingEnvironment({ preset, text }), [preset, text]);
  const baseline = useMemo(() => ({ ...preset, fontId: 'baseline-sans' }), [preset]);
  const lang = report.script === 'devanagari' || report.script === 'mixed' ? 'hi' : 'en';
  const contrast = contrastRatio(preset.inkColor, preset.paperColor);

  const updateText = (value: string) => {
    setText(value);
    saveDraft(value);
    setSampleId(undefined);
  };

  const onSubmitProfile = (event: React.FormEvent) => {
    event.preventDefault();
    if (!profileName.trim()) {
      setNameError('Give the profile a name so you can find it later.');
      return;
    }
    try {
      saveAsProfile(profileName);
      notify(
        `Saved “${profileName.trim()}” with ${preset.sizePx}px ${preset.measureCh}ch settings.`,
        'success',
      );
      setProfileName('');
      setNameError(undefined);
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Could not save that profile.', 'error');
    }
  };

  return (
    <PageShell
      eyebrow="Live playground"
      title="Tune the page until it reads back to you."
      description="The same words, two typefaces. Change size, spacing, measure and colour; compare honestly; save the setup as a profile."
      actions={
        <>
          <LinkButton to="/analyzer" variant="secondary">
            <ScanText className="h-4 w-4" aria-hidden="true" /> Check this text
          </LinkButton>
          <Badge tone={contrast >= 4.5 ? 'success' : 'danger'}>
            {contrast.toFixed(2)}:1 contrast
          </Badge>
          <Badge tone="neutral">Grade {audit.grade} setup</Badge>
        </>
      }
    >
      <div className="grid items-start gap-6 lg:grid-cols-[21rem,minmax(0,1fr)]">
        <aside
          className="card p-5 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto"
          aria-label="Reading controls"
        >
          <div className="mb-4 flex items-center gap-2">
            <Type className="h-5 w-5 text-brand" aria-hidden="true" />
            <h2 className="text-lg">Reading controls</h2>
          </div>
          <PresetEditor />
        </aside>

        <div className="space-y-6">
          <section className="card p-5" aria-labelledby="playground-text-heading">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="playground-text-heading" className="text-lg">
                Your text
              </h2>
              <span className="text-xs text-muted">
                {report.stats.words} words · {formatDuration(report.stats.readingTimeSeconds)} at
                200 wpm
              </span>
            </div>
            <label htmlFor="playground-text" className="hint mt-1 block">
              Paste anything. Text stays in this browser.
            </label>
            <textarea
              id="playground-text"
              value={text}
              onChange={(event) => updateText(event.target.value)}
              className="input mt-3 min-h-[9rem] resize-y font-sans leading-relaxed"
              maxLength={20_000}
              aria-describedby="playground-text-hint"
            />
            <p id="playground-text-hint" className="hint mt-1">
              {text.length.toLocaleString()} / 20,000 characters
              {report.applicable
                ? ''
                : ' · English readability formulas are hidden for this script'}
            </p>
            <SamplePicker
              activeId={sampleId}
              onSelect={(sample) => {
                updateText(sample.text);
                setSampleId(sample.id);
              }}
              className="mt-3"
            />
          </section>

          <section className="card overflow-hidden" aria-labelledby="compare-heading">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
              <div>
                <h2 id="compare-heading" className="flex items-center gap-2 text-lg">
                  <Columns2 className="h-5 w-5 text-brand" aria-hidden="true" /> Compare
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  Same preset, same measure — only the typeface changes for the baseline.
                </p>
              </div>
              <div className="flex flex-wrap gap-1" role="group" aria-label="Comparison layout">
                {(
                  [
                    ['both', 'Side by side'],
                    ['neuro', 'NeuroFont'],
                    ['baseline', 'Baseline'],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={view === value}
                    onClick={() => setView(value)}
                    className={cn('chip text-xs', view === value && 'chip-active')}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4">
              {text.trim() ? (
                <div className={cn('grid gap-4', view === 'both' && 'xl:grid-cols-2')}>
                  {view !== 'baseline' ? (
                    <ReadingPane
                      preset={preset}
                      text={text}
                      label={`NeuroFont · ${preset.sizePx}px`}
                      sublabel={`${preset.measureCh}ch measure · ${preset.lineHeight} line height`}
                      lang={lang}
                    />
                  ) : null}
                  {view !== 'neuro' ? (
                    <ReadingPane
                      preset={baseline}
                      text={text}
                      label={`Baseline Sans · ${preset.sizePx}px`}
                      sublabel={`Same measure and spacing · ${preset.weight} weight`}
                      lang={lang}
                    />
                  ) : null}
                </div>
              ) : (
                <EmptyState
                  title="Nothing to read yet"
                  description="Paste text above or choose a sample. Both panes update as you type."
                  icon={<BookOpen className="h-8 w-8" aria-hidden="true" />}
                  action={
                    <Button variant="secondary" size="sm" onClick={() => updateText(DEFAULT_TEXT)}>
                      Load sample text
                    </Button>
                  }
                />
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface-2/60 px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={audit.failed ? 'danger' : audit.warnings ? 'warning' : 'success'}>
                  {audit.failed
                    ? `${audit.failed} blocker${audit.failed === 1 ? '' : 's'}`
                    : 'No blockers'}
                </Badge>
                <span className="text-xs text-muted">
                  {audit.passed}/{audit.checks.length} checks pass
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <CopyButton
                  text={presetToCss(preset)}
                  label="Copy CSS"
                  copiedLabel="CSS copied"
                  filename="CSS"
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    downloadJson('neurofont-preset.json', {
                      schemaVersion: 1,
                      kind: 'neurofont-preset',
                      exportedAt: new Date().toISOString(),
                      preset,
                    })
                  }
                >
                  <FileJson className="h-4 w-4" aria-hidden="true" /> Export preset
                </Button>
              </div>
            </div>
          </section>

          <div className="grid gap-6 xl:grid-cols-2">
            <section className="card p-5" aria-labelledby="save-profile-heading">
              <h2 id="save-profile-heading" className="flex items-center gap-2 text-lg">
                <Save className="h-5 w-5 text-brand" aria-hidden="true" /> Save this setup
              </h2>
              <p className="mt-1 text-sm text-muted">
                Profiles keep size, spacing, font and colours together. They live in this browser
                and can be exported from the settings page.
              </p>
              <form
                className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-start"
                onSubmit={onSubmitProfile}
                noValidate
              >
                <div className="flex-1">
                  <label htmlFor="profile-name" className="sr-only">
                    Profile name
                  </label>
                  <Input
                    id="profile-name"
                    placeholder="e.g. Evening reading"
                    value={profileName}
                    error={nameError}
                    maxLength={60}
                    onChange={(event) => {
                      setProfileName(event.target.value);
                      if (nameError) setNameError(undefined);
                    }}
                  />
                </div>
                <Button type="submit">
                  <Save className="h-4 w-4" aria-hidden="true" /> Save profile
                </Button>
              </form>
              {nameError ? (
                <p className="mt-1.5 text-xs font-semibold text-danger" role="alert">
                  {nameError}
                </p>
              ) : null}
              <p className="mt-3 text-xs text-muted">
                Manage or delete profiles on the{' '}
                <Link
                  to="/settings"
                  className="font-semibold text-brand underline underline-offset-2"
                >
                  settings page
                </Link>
                .
              </p>
            </section>

            <section className="card p-5" aria-labelledby="suggestions-heading">
              <h2 id="suggestions-heading" className="flex items-center gap-2 text-lg">
                <Download className="h-5 w-5 text-brand" aria-hidden="true" /> What the writing
                needs
              </h2>
              <p className="mt-1 text-sm text-muted">
                {report.scores
                  ? `Flesch ${report.scores.fleschReadingEase}/100 · ${report.label}`
                  : 'Readability formulas do not apply to this script.'}
              </p>
              <div className="mt-3">
                <SuggestionList suggestions={report.suggestions.slice(0, 2)} />
              </div>
            </section>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
