import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { AA_NORMAL, contrastRatio } from '../../src/core/contrast';

const css = readFileSync(path.join(process.cwd(), 'src', 'styles', 'tokens.css'), 'utf8');

function readBlock(selector: string): Record<string, string> {
  const start = css.indexOf(selector);
  if (start === -1) throw new Error(`Missing block ${selector}`);
  const open = css.indexOf('{', start);
  const close = css.indexOf('}', open);
  const body = css.slice(open + 1, close);
  const variables: Record<string, string> = {};
  for (const line of body.split('\n')) {
    const match = line.match(/--c-([a-z-]+):\s*(\d+)\s+(\d+)\s+(\d+);/);
    if (!match) continue;
    const toHex = (value: string) => Number(value).toString(16).padStart(2, '0');
    variables[match[1]!] = `#${toHex(match[2]!)}${toHex(match[3]!)}${toHex(match[4]!)}`;
  }
  return variables;
}

const themes = {
  light: readBlock(':root'),
  dark: readBlock("[data-theme='dark']"),
  'high contrast': readBlock("[data-contrast='high']"),
};

const TEXT_PAIRS = [
  ['ink', 'canvas'],
  ['ink', 'surface'],
  ['muted', 'canvas'],
  ['muted', 'surface'],
  ['brand', 'canvas'],
  ['brand-ink', 'brand'],
  ['accent-ink', 'accent'],
  ['inverse-accent', 'ink'],
  ['danger', 'canvas'],
  ['warning', 'canvas'],
  ['success', 'canvas'],
] as const;

describe('design tokens', () => {
  for (const [themeName, tokens] of Object.entries(themes)) {
    describe(themeName, () => {
      it('defines every token used for copy', () => {
        for (const [foreground] of TEXT_PAIRS) {
          expect(tokens[foreground], `${themeName}.${foreground}`).toBeDefined();
        }
      });

      it.each(TEXT_PAIRS)('%s on %s meets WCAG AA', (foreground, background) => {
        const fg = tokens[foreground]!;
        const bg = tokens[background]!;
        expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(AA_NORMAL);
      });

      it('keeps focus visible at 3:1 against the canvas', () => {
        expect(contrastRatio(tokens.focus!, tokens.canvas!)).toBeGreaterThanOrEqual(3);
      });
    });
  }
});
