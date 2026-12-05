import { useId } from 'react';
import { Palette, RotateCcw } from 'lucide-react';
import { useReading } from '../context/reading-context';
import {
  COLOR_SCHEMES,
  PRESET_LIMITS,
  READING_FONTS,
  getFont,
  nearestSupportedWeight,
} from '../core/typography';
import { contrastRatio } from '../core/contrast';
import { Slider } from './ui/Slider';
import { Segmented } from './ui/Switch';
import { Field, Select } from './ui/Field';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import type { ReadingPreset } from '../core/typography';

export function PresetEditor() {
  const { preset, updatePreset, resetPreset } = useReading();
  const font = getFont(preset.fontId);
  const ratio = contrastRatio(preset.inkColor, preset.paperColor);
  const schemeId = COLOR_SCHEMES.find(
    (scheme) =>
      scheme.inkColor.toLowerCase() === preset.inkColor.toLowerCase() &&
      scheme.paperColor.toLowerCase() === preset.paperColor.toLowerCase() &&
      scheme.tintColor.toLowerCase() === preset.tintColor.toLowerCase(),
  )?.id;
  const ids = {
    font: useId(),
    size: useId(),
    line: useId(),
    letter: useId(),
    word: useId(),
    measure: useId(),
    ink: useId(),
    paper: useId(),
  };

  return (
    <div className="space-y-5">
      <Field id={ids.font} label="Typeface">
        <Select
          id={ids.font}
          value={preset.fontId}
          onChange={(event) => {
            const fontId = event.target.value;
            updatePreset({ fontId, weight: nearestSupportedWeight(fontId, preset.weight) });
          }}
          hint={`${font.designedFor} · ${font.license}`}
        >
          {READING_FONTS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
              {item.isBaseline ? ' (baseline)' : ''}
            </option>
          ))}
        </Select>
      </Field>

      <Slider
        id={ids.size}
        label="Text size"
        value={preset.sizePx}
        min={PRESET_LIMITS.sizePx.min}
        max={PRESET_LIMITS.sizePx.max}
        step={PRESET_LIMITS.sizePx.step}
        onChange={(value) => updatePreset({ sizePx: value })}
        format={(value) => `${value}px`}
        hint="18–20px is a comfortable starting point for body text."
      />

      <Slider
        id={ids.line}
        label="Line height"
        value={preset.lineHeight}
        min={PRESET_LIMITS.lineHeight.min}
        max={PRESET_LIMITS.lineHeight.max}
        step={PRESET_LIMITS.lineHeight.step}
        onChange={(value) => updatePreset({ lineHeight: value })}
        format={(value) => value.toFixed(2)}
        hint="WCAG 1.4.12 expects at least 1.5."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <Slider
          id={ids.letter}
          label="Letter spacing"
          value={preset.letterSpacingEm}
          min={PRESET_LIMITS.letterSpacingEm.min}
          max={PRESET_LIMITS.letterSpacingEm.max}
          step={PRESET_LIMITS.letterSpacingEm.step}
          onChange={(value) => updatePreset({ letterSpacingEm: value })}
          format={(value) => `${value.toFixed(3)}em`}
        />
        <Slider
          id={ids.word}
          label="Word spacing"
          value={preset.wordSpacingEm}
          min={PRESET_LIMITS.wordSpacingEm.min}
          max={PRESET_LIMITS.wordSpacingEm.max}
          step={PRESET_LIMITS.wordSpacingEm.step}
          onChange={(value) => updatePreset({ wordSpacingEm: value })}
          format={(value) => `${value.toFixed(2)}em`}
        />
        <Slider
          id={ids.measure}
          label="Line length"
          value={preset.measureCh}
          min={PRESET_LIMITS.measureCh.min}
          max={PRESET_LIMITS.measureCh.max}
          step={PRESET_LIMITS.measureCh.step}
          onChange={(value) => updatePreset({ measureCh: value })}
          format={(value) => `${value}ch`}
          hint="45–80 characters per line keeps the return sweep short."
        />
      </div>

      <Segmented
        label="Weight"
        value={String(preset.weight)}
        onChange={(value) => updatePreset({ weight: Number(value) as ReadingPreset['weight'] })}
        options={font.weights.map((weight) => ({
          value: String(weight),
          label:
            weight === 400
              ? 'Regular'
              : weight === 500
                ? 'Medium'
                : weight === 600
                  ? 'Semibold'
                  : 'Bold',
        }))}
      />

      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="label mb-0 flex items-center gap-1.5">
            <Palette className="h-4 w-4 text-muted" aria-hidden="true" /> Paper &amp; ink
          </span>
          <Badge tone={ratio >= 4.5 ? 'success' : 'danger'}>
            {ratio.toFixed(2)}:1 {ratio >= 4.5 ? 'AA' : 'below AA'}
          </Badge>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {COLOR_SCHEMES.map((scheme) => {
            const active = scheme.id === schemeId;
            return (
              <button
                key={scheme.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  updatePreset({
                    inkColor: scheme.inkColor,
                    paperColor: scheme.paperColor,
                    tintColor: scheme.tintColor,
                  })
                }
                className={`border p-2 text-left font-mono text-[0.6rem] font-bold uppercase tracking-[0.06em] transition-colors ${
                  active
                    ? 'border-ink bg-surface-2 text-ink'
                    : 'border-line text-muted hover:border-ink'
                }`}
              >
                <span
                  className="mb-1.5 flex h-7 items-center justify-center border border-line font-display text-base"
                  style={{ backgroundColor: scheme.paperColor, color: scheme.inkColor }}
                  aria-hidden="true"
                >
                  Aa
                </span>
                {scheme.name}
              </button>
            );
          })}
        </div>
        <details className="mt-3 border border-line p-3">
          <summary className="cursor-pointer font-mono text-[0.6rem] font-bold uppercase tracking-[0.1em] text-ink">
            Custom colours
          </summary>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <label htmlFor={ids.ink} className="label text-xs">
                Ink
              </label>
              <input
                id={ids.ink}
                type="color"
                value={preset.inkColor}
                onChange={(event) => updatePreset({ inkColor: event.target.value })}
              />
              <code className="mt-1 block font-mono text-[0.62rem] text-muted">
                {preset.inkColor}
              </code>
            </div>
            <div>
              <label htmlFor={ids.paper} className="label text-xs">
                Paper
              </label>
              <input
                id={ids.paper}
                type="color"
                value={preset.paperColor}
                onChange={(event) => updatePreset({ paperColor: event.target.value })}
              />
              <code className="mt-1 block font-mono text-[0.62rem] text-muted">
                {preset.paperColor}
              </code>
            </div>
          </div>
        </details>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
        <p className="font-mono text-[0.56rem] uppercase tracking-[0.1em] text-muted">
          Saved in this browser
        </p>
        <Button variant="secondary" size="sm" onClick={resetPreset}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset
        </Button>
      </div>
    </div>
  );
}
