import { useState } from 'react';
import { ArrowLeftRight, Check, PaintBucket } from 'lucide-react';
import {
  AA_LARGE,
  AA_NORMAL,
  contrastRatio,
  ensureContrast,
  isLargeText,
  wcagRating,
} from '../core/contrast';
import { type ReadingPreset } from '../core/typography';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { useReading } from '../context/reading-context';

export function ContrastChecker({ preset }: { preset: ReadingPreset }) {
  const { updatePreset } = useReading();
  const [ink, setInk] = useState(preset.inkColor);
  const [paper, setPaper] = useState(preset.paperColor);
  const large = isLargeText(preset.sizePx, preset.weight);
  const min = large ? AA_LARGE : AA_NORMAL;
  const ratio = contrastRatio(ink, paper);
  const rating = wcagRating(ratio, { large });
  const passes = ratio >= min;
  const fixedInk = ensureContrast(ink, paper, min);

  const apply = () => {
    setInk(preset.inkColor);
    setPaper(preset.paperColor);
  };

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="contrast-ink" className="label text-xs">
            Text colour
          </label>
          <input
            id="contrast-ink"
            type="color"
            value={ink}
            onChange={(event) => setInk(event.target.value)}
          />
          <code className="mt-1 block font-mono text-[0.62rem] text-muted">{ink}</code>
        </div>
        <div>
          <label htmlFor="contrast-paper" className="label text-xs">
            Background
          </label>
          <input
            id="contrast-paper"
            type="color"
            value={paper}
            onChange={(event) => setPaper(event.target.value)}
          />
          <code className="mt-1 block font-mono text-[0.62rem] text-muted">{paper}</code>
        </div>
      </div>

      <div className="mt-4 border p-4" style={{ backgroundColor: paper, color: ink }}>
        <p className="text-base leading-relaxed">
          The quick brown fox jumps over the lazy dog. Sample text at {preset.sizePx}px.
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="font-display text-3xl font-semibold tabular-nums text-ink">
          {ratio.toFixed(2)}:1
        </span>
        <Badge tone={passes ? 'success' : 'danger'}>
          {passes ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
          {rating === 'fail' ? 'Fails AA' : `${rating} for ${large ? 'large' : 'body'} text`}
        </Badge>
        <Badge tone="neutral">needs {min}:1</Badge>
      </div>

      <p className="mt-2 text-sm text-muted" role="status">
        {passes
          ? 'This pair meets WCAG 2.2 AA for the current text size.'
          : `Try a darker ink such as ${fixedInk}, or lighten the background.`}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => updatePreset({ inkColor: passes ? ink : fixedInk, paperColor: paper })}
        >
          <PaintBucket className="h-4 w-4" aria-hidden="true" /> Apply to preset
        </Button>
        <Button variant="ghost" size="sm" onClick={apply}>
          <ArrowLeftRight className="h-4 w-4" aria-hidden="true" /> Reset to preset
        </Button>
      </div>
    </div>
  );
}
