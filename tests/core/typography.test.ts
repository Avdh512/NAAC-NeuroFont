import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PRESET,
  FONTS,
  getFont,
  isKnownFont,
  nearestSupportedWeight,
  normalizePreset,
  presetToCss,
  presetToCssVars,
  summarizePreset,
} from '../../src/core/typography';

describe('font registry', () => {
  it('has unique ids and a default face', () => {
    const ids = FONTS.map((font) => font.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(isKnownFont(DEFAULT_PRESET.fontId)).toBe(true);
    expect(getFont('missing').id).toBe(FONTS[0]!.id);
  });

  it('ships every declared WOFF2 and TTF file', () => {
    for (const font of FONTS) {
      for (const file of font.files) {
        for (const relative of [file.woff2, file.ttf]) {
          expect(existsSync(path.join(process.cwd(), 'public', relative)), relative).toBe(true);
        }
      }
      expect(['SIL OFL 1.1', 'Apache-2.0']).toContain(font.license);
      expect(font.licenseUrl).toMatch(/openfontlicense\.org|apache\.org/);
    }
  });

  it('picks a supported weight', () => {
    expect(nearestSupportedWeight('neurofont-reading', 500)).toBe(400);
    expect(nearestSupportedWeight('neurofont-reading', 600)).toBe(700);
    expect(nearestSupportedWeight('neurofont-flow', 600)).toBe(600);
  });
});

describe('normalizePreset', () => {
  it('returns defaults for garbage', () => {
    expect(normalizePreset(null)).toEqual(DEFAULT_PRESET);
    expect(normalizePreset('nope')).toEqual(DEFAULT_PRESET);
  });

  it('clamps out-of-range numbers and repairs colours', () => {
    const preset = normalizePreset({
      ...DEFAULT_PRESET,
      sizePx: 999,
      lineHeight: 0.1,
      measureCh: -5,
      letterSpacingEm: 9,
      weight: 523,
      inkColor: 'not-a-colour',
      paperColor: '#abc',
      fontId: 'unknown-face',
    });
    expect(preset.sizePx).toBe(40);
    expect(preset.lineHeight).toBe(1.2);
    expect(preset.measureCh).toBe(35);
    expect(preset.letterSpacingEm).toBe(0.16);
    expect(preset.weight).toBe(500);
    expect(preset.inkColor).toBe(DEFAULT_PRESET.inkColor);
    expect(preset.paperColor).toBe('#abc');
    expect(preset.fontId).toBe(DEFAULT_PRESET.fontId);
  });

  it('keeps a valid preset unchanged', () => {
    expect(normalizePreset(DEFAULT_PRESET)).toEqual(DEFAULT_PRESET);
  });
});

describe('CSS export', () => {
  it('builds variables and a portable block', () => {
    const vars = presetToCssVars(DEFAULT_PRESET);
    expect(vars['--nf-size']).toBe('19px');
    expect(vars['--nf-measure']).toBe('66ch');
    expect(vars['--nf-font-family']).toContain('Atkinson Hyperlegible');

    const css = presetToCss(DEFAULT_PRESET, '.reader');
    expect(css).toContain('.reader {');
    expect(css).toContain('font-size: 19px;');
    expect(css).toContain('max-width: 66ch;');
    expect(css).toContain('background-color: #FBF7EE;');
  });

  it('summarises without losing precision', () => {
    const summary = summarizePreset(DEFAULT_PRESET, 15.3);
    expect(summary.fontName).toBe('NeuroFont Reading');
    expect(summary.tracking).toBe('0.010em');
    expect(summary.contrast).toBe(15.3);
  });
});
