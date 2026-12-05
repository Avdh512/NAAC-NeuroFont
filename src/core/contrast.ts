/**
 * WCAG 2.2 colour maths and contrast helpers.
 * Pure functions — no DOM, no dependencies.
 */

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export type WcagLevel = 'AAA' | 'AA' | 'AA-large' | 'fail';

export const AA_NORMAL = 4.5;
export const AA_LARGE = 3;
export const AAA_NORMAL = 7;
export const AAA_LARGE = 4.5;

export function parseColor(input: string): Rgb | null {
  const value = input.trim().toLowerCase();
  if (!value) return null;

  const hex = value.startsWith('#') ? value.slice(1) : null;
  if (hex) {
    if (/^[0-9a-f]{3}$/.test(hex)) {
      const [r, g, b] = hex.split('') as [string, string, string];
      return {
        r: parseInt(r + r, 16),
        g: parseInt(g + g, 16),
        b: parseInt(b + b, 16),
      };
    }
    if (/^[0-9a-f]{6}$/.test(hex)) {
      return {
        r: parseInt(hex.slice(0, 2), 16),
        g: parseInt(hex.slice(2, 4), 16),
        b: parseInt(hex.slice(4, 6), 16),
      };
    }
    return null;
  }

  const rgb = value.match(/^rgba?\(\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})/);
  if (rgb) {
    const r = Number(rgb[1]);
    const g = Number(rgb[2]);
    const b = Number(rgb[3]);
    if ([r, g, b].some((channel) => channel < 0 || channel > 255)) return null;
    return { r, g, b };
  }
  return null;
}

export function toHex({ r, g, b }: Rgb): string {
  const channel = (n: number) =>
    Math.round(Math.max(0, Math.min(255, n)))
      .toString(16)
      .padStart(2, '0');
  return `#${channel(r)}${channel(g)}${channel(b)}`;
}

export function relativeLuminance(color: Rgb): number {
  const channel = (value: number) => {
    const v = value / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b);
}

export function contrastRatio(a: string | Rgb, b: string | Rgb): number {
  const first = typeof a === 'string' ? parseColor(a) : a;
  const second = typeof b === 'string' ? parseColor(b) : b;
  if (!first || !second) return 0;
  const l1 = relativeLuminance(first);
  const l2 = relativeLuminance(second);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export function isLargeText(fontSizePx: number, fontWeight = 400): boolean {
  return fontSizePx >= 24 || (fontSizePx >= 18.66 && fontWeight >= 700);
}

export function wcagRating(ratio: number, options: { large?: boolean } = {}): WcagLevel {
  const large = options.large ?? false;
  if (ratio >= (large ? AAA_LARGE : AAA_NORMAL)) return 'AAA';
  if (ratio >= (large ? AA_LARGE : AA_NORMAL)) return 'AA';
  if (large && ratio >= AA_LARGE) return 'AA';
  return 'fail';
}

export function passesAA(ratio: number, options: { large?: boolean } = {}): boolean {
  return ratio >= (options.large ? AA_LARGE : AA_NORMAL);
}

/** Pick black or white ink, whichever reads better on the background. */
export function readableTextOn(background: string): '#000000' | '#ffffff' {
  const bg = parseColor(background);
  if (!bg) return '#000000';
  const onBlack = contrastRatio(bg, '#000000');
  const onWhite = contrastRatio(bg, '#ffffff');
  return onBlack >= onWhite ? '#000000' : '#ffffff';
}

/**
 * Nudge `foreground` toward black or white until it reaches `minRatio` against
 * `background`. Returns the original colour when it already passes.
 */
export function ensureContrast(
  foreground: string,
  background: string,
  minRatio = AA_NORMAL,
): string {
  const bg = parseColor(background);
  const fg = parseColor(foreground);
  if (!bg || !fg) return foreground;
  if (contrastRatio(fg, bg) >= minRatio) return toHex(fg);

  const target =
    readableTextOn(background) === '#000000' ? { r: 0, g: 0, b: 0 } : { r: 255, g: 255, b: 255 };
  for (let step = 0.05; step <= 1.0001; step += 0.05) {
    const candidate = {
      r: fg.r + (target.r - fg.r) * step,
      g: fg.g + (target.g - fg.g) * step,
      b: fg.b + (target.b - fg.b) * step,
    };
    if (contrastRatio(candidate, bg) >= minRatio) return toHex(candidate);
  }
  return toHex(target);
}

/** Blend two colours; used to derive tints that keep the base contrast intact. */
export function mix(a: string, b: string, amount = 0.5): string {
  const first = parseColor(a);
  const second = parseColor(b);
  if (!first || !second) return a;
  const t = Math.max(0, Math.min(1, amount));
  return toHex({
    r: first.r + (second.r - first.r) * t,
    g: first.g + (second.g - first.g) * t,
    b: first.b + (second.b - first.b) * t,
  });
}
