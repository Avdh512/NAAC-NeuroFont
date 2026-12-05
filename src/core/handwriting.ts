/**
 * Handwriting engine — layout maths for the text → handwritten-page converter.
 *
 * Pure TypeScript: wrapping and pagination are computed from a `measure`
 * callback, so the same code can be unit-tested with fake metrics and used in
 * the browser with Canvas `measureText`. Rendering lives in
 * `src/lib/handwriting-render.ts`.
 */
import { DEFAULT_HANDWRITING_FONT_ID, HANDWRITING_FONTS, getFont } from './typography';
import type { StorageLike } from './profiles';

export type PageSize = 'a4' | 'letter';

export const HANDWRITING_STORAGE_KEY = 'neurofont.handwriting.v2';

export interface HandwritingSettings {
  fontId: string;
  /** Session-only custom font family; the font bytes are never persisted. */
  customFamily: string | null;
  fontSizePx: number;
  lineHeight: number;
  inkColor: string;
  paperColor: string;
  ruled: boolean;
  margin: boolean;
  showDate: boolean;
  dateText: string;
  /** Natural uneven lighting + paper grain, for the “phone scanned it” look. */
  scanned: boolean;
  pageSize: PageSize;
  /** Extra top margin in page units (0–60). */
  topOffset: number;
  /** Extra space between words in px; supported where Canvas2D exposes it. */
  wordSpacing: number;
}

export const HANDWRITING_LIMITS = {
  fontSizePx: { min: 20, max: 46, step: 1 },
  lineHeight: { min: 1.4, max: 2.4, step: 0.05 },
  topOffset: { min: 0, max: 60, step: 2 },
  wordSpacing: { min: 0, max: 10, step: 0.5 },
} as const;

export const PAGE_SIZES: Record<
  PageSize,
  { label: string; width: number; height: number; pdf: [number, number] }
> = {
  a4: { label: 'A4', width: 1240, height: 1754, pdf: [595.28, 841.89] },
  letter: { label: 'US Letter', width: 1275, height: 1650, pdf: [612, 792] },
};

export const INK_COLORS = [
  { id: 'blue', name: 'Royal blue', value: '#123A8F' },
  { id: 'black', name: 'Black', value: '#22242A' },
  { id: 'pencil', name: 'Pencil', value: '#4A4A4A' },
  { id: 'red', name: 'Teacher red', value: '#A61B1B' },
  { id: 'green', name: 'Green', value: '#1F6B3A' },
  { id: 'violet', name: 'Violet', value: '#5B2A86' },
] as const;

export const PAPER_COLORS = [
  { id: 'white', name: 'White', value: '#FFFFFF' },
  { id: 'cream', name: 'Cream', value: '#FDFBF4' },
  { id: 'ivory', name: 'Ivory', value: '#F7F0DF' },
] as const;

const HEX_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

function today(): string {
  return new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export const DEFAULT_HANDWRITING_SETTINGS: HandwritingSettings = {
  fontId: DEFAULT_HANDWRITING_FONT_ID,
  customFamily: null,
  fontSizePx: 30,
  lineHeight: 1.9,
  inkColor: '#000F55',
  paperColor: '#EDEDED',
  ruled: true,
  margin: true,
  showDate: false,
  dateText: today(),
  scanned: true,
  pageSize: 'a4',
  topOffset: 0,
  wordSpacing: 3,
};

function clamp(value: unknown, min: number, max: number, fallback: number): number {
  const number = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function colour(value: unknown, fallback: string): string {
  return typeof value === 'string' && HEX_RE.test(value.trim()) ? value.trim() : fallback;
}

export function isHandwritingFont(id: string): boolean {
  return HANDWRITING_FONTS.some((font) => font.id === id);
}

export function normalizeHandwritingSettings(input: unknown): HandwritingSettings {
  if (!input || typeof input !== 'object') return { ...DEFAULT_HANDWRITING_SETTINGS };
  const raw = input as Partial<Record<keyof HandwritingSettings, unknown>>;

  const customFamily =
    typeof raw.customFamily === 'string' && raw.customFamily.trim().length > 0
      ? raw.customFamily.trim().slice(0, 80)
      : null;
  let fontId = typeof raw.fontId === 'string' ? raw.fontId : DEFAULT_HANDWRITING_FONT_ID;
  if (fontId !== 'custom' && !isHandwritingFont(fontId)) fontId = DEFAULT_HANDWRITING_FONT_ID;
  if (fontId === 'custom' && !customFamily) fontId = DEFAULT_HANDWRITING_FONT_ID;

  const pageSize: PageSize = raw.pageSize === 'letter' ? 'letter' : 'a4';
  return {
    fontId,
    customFamily,
    fontSizePx: Math.round(
      clamp(
        raw.fontSizePx,
        HANDWRITING_LIMITS.fontSizePx.min,
        HANDWRITING_LIMITS.fontSizePx.max,
        30,
      ),
    ),
    lineHeight:
      Math.round(
        clamp(
          raw.lineHeight,
          HANDWRITING_LIMITS.lineHeight.min,
          HANDWRITING_LIMITS.lineHeight.max,
          1.9,
        ) * 100,
      ) / 100,
    inkColor: colour(raw.inkColor, DEFAULT_HANDWRITING_SETTINGS.inkColor),
    paperColor: colour(raw.paperColor, DEFAULT_HANDWRITING_SETTINGS.paperColor),
    ruled: raw.ruled !== false,
    margin: raw.margin !== false,
    showDate: raw.showDate !== false,
    dateText: typeof raw.dateText === 'string' ? raw.dateText.slice(0, 40) : today(),
    scanned: raw.scanned !== false,
    pageSize,
    topOffset: Math.round(
      clamp(raw.topOffset, HANDWRITING_LIMITS.topOffset.min, HANDWRITING_LIMITS.topOffset.max, 0),
    ),
    wordSpacing:
      Math.round(
        clamp(
          raw.wordSpacing,
          HANDWRITING_LIMITS.wordSpacing.min,
          HANDWRITING_LIMITS.wordSpacing.max,
          2,
        ) * 10,
      ) / 10,
  };
}

export function handwritingFontStack(settings: HandwritingSettings): string {
  if (settings.fontId === 'custom' && settings.customFamily) {
    return `"${settings.customFamily}", ${getFont(DEFAULT_HANDWRITING_FONT_ID).stack}`;
  }
  const font =
    HANDWRITING_FONTS.find((item) => item.id === settings.fontId) ?? HANDWRITING_FONTS[0]!;
  return font.stack;
}

export function handwritingFontFamily(settings: HandwritingSettings): string {
  if (settings.fontId === 'custom' && settings.customFamily) return settings.customFamily;
  const font =
    HANDWRITING_FONTS.find((item) => item.id === settings.fontId) ?? HANDWRITING_FONTS[0]!;
  return font.family;
}

export interface PageGeometry {
  width: number;
  height: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
  contentWidth: number;
  contentHeight: number;
  lineHeightPx: number;
  linesPerPage: number;
  marginLineX: number;
}

export function pageGeometry(settings: HandwritingSettings): PageGeometry {
  const size = PAGE_SIZES[settings.pageSize];
  const left = settings.margin ? 150 : 100;
  const right = 80;
  const top = 120 + settings.topOffset;
  const bottom = 100;
  const lineHeightPx = Math.max(20, Math.round(settings.fontSizePx * settings.lineHeight));
  const contentWidth = size.width - left - right;
  const contentHeight = size.height - top - bottom;
  return {
    width: size.width,
    height: size.height,
    left,
    right,
    top,
    bottom,
    contentWidth,
    contentHeight,
    lineHeightPx,
    linesPerPage: Math.max(1, Math.floor(contentHeight / lineHeightPx)),
    marginLineX: left - 26,
  };
}

/** Wrap one paragraph. Long tokens are broken by character rather than clipped. */
export function wrapParagraph(
  paragraph: string,
  maxWidth: number,
  measure: (text: string) => number,
): string[] {
  const words = paragraph.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (words.length === 0) return [''];

  const lines: string[] = [];
  let current = '';

  const pushLongWord = (word: string) => {
    let chunk = '';
    for (const character of word) {
      if (chunk && measure(chunk + character) > maxWidth) {
        lines.push(chunk);
        chunk = character;
      } else {
        chunk += character;
      }
    }
    current = chunk;
  };

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (measure(candidate) <= maxWidth) {
      current = candidate;
      continue;
    }
    if (current) {
      lines.push(current);
      current = '';
    }
    if (measure(word) > maxWidth) {
      pushLongWord(word);
    } else {
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

export function paginate(lines: string[], linesPerPage: number): string[][] {
  const perPage = Math.max(1, Math.floor(linesPerPage));
  if (lines.length === 0) return [[]];
  const pages: string[][] = [];
  for (let index = 0; index < lines.length; index += perPage) {
    pages.push(lines.slice(index, index + perPage));
  }
  return pages;
}

export interface LayoutInput {
  text: string;
  maxWidth: number;
  linesPerPage: number;
  measure: (text: string) => number;
}

/** Wrap every paragraph and split the result into pages. */
export function layoutHandwriting({
  text,
  maxWidth,
  linesPerPage,
  measure,
}: LayoutInput): string[][] {
  const normalized = text.replace(/\r\n?/g, '\n').replace(/\t/g, '    ');
  if (!normalized.trim()) return [[]];

  const lines: string[] = [];
  const paragraphs = normalized.split('\n');
  for (let index = 0; index < paragraphs.length; index += 1) {
    const paragraph = paragraphs[index] ?? '';
    if (paragraph.trim() === '') {
      lines.push('');
      continue;
    }
    lines.push(...wrapParagraph(paragraph, maxWidth, measure));
  }
  while (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
  return paginate(lines, linesPerPage);
}

export function totalLines(pages: string[][]): number {
  return pages.reduce((sum, page) => sum + Math.max(1, page.length), 0);
}

export function loadHandwritingSettings(storage: StorageLike): HandwritingSettings {
  const raw = storage.getItem(HANDWRITING_STORAGE_KEY);
  if (!raw) return { ...DEFAULT_HANDWRITING_SETTINGS, dateText: today() };
  try {
    return normalizeHandwritingSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_HANDWRITING_SETTINGS, dateText: today() };
  }
}

export function saveHandwritingSettings(storage: StorageLike, settings: HandwritingSettings): void {
  const safe = {
    ...settings,
    customFamily: null,
    fontId: settings.fontId === 'custom' ? DEFAULT_HANDWRITING_FONT_ID : settings.fontId,
  };
  storage.setItem(HANDWRITING_STORAGE_KEY, JSON.stringify(safe));
}

export { today as todayLabel };
