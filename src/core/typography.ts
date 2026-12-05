/**
 * Font registry and the typography preset engine.
 *
 * The "engine" is deliberately framework-free: it turns a readable preset into
 * inline React styles or a portable CSS block, and describes the bundled font
 * files (WOFF2 + TTF) that the Font Gallery serves for download.
 *
 * Every bundled face is open licensed (SIL OFL 1.1). NeuroFont does not claim
 * to have designed a new typeface; it is a reading *system* on top of faces
 * that were designed for legibility.
 */

export type FontCategory =
  'legibility' | 'literacy' | 'flow' | 'baseline' | 'multilingual' | 'handwriting';
export type Script = 'latin' | 'devanagari';

export interface FontFile {
  weight: number;
  style: 'normal';
  woff2: string;
  ttf: string;
}

export interface FontDefinition {
  id: string;
  name: string;
  shortName: string;
  family: string;
  stack: string;
  category: FontCategory;
  scripts: Script[];
  weights: number[];
  description: string;
  designedFor: string;
  source: string;
  license: string;
  licenseUrl: string;
  files: FontFile[];
  /** Shown in the gallery when the face is a comparison baseline. */
  isBaseline?: boolean;
}

export const FONTS: FontDefinition[] = [
  {
    id: 'neurofont-reading',
    name: 'NeuroFont Reading',
    shortName: 'Reading',
    family: 'Atkinson Hyperlegible',
    stack: '"Atkinson Hyperlegible", "Segoe UI", system-ui, sans-serif',
    category: 'legibility',
    scripts: ['latin'],
    weights: [400, 700],
    description:
      'Letterforms that are easy to tell apart: open apertures, a serifed capital I, a tailed lowercase l, and distinct 6/9 and O/0 shapes.',
    designedFor: 'Low vision and neurodivergent readers who rely on shape cues.',
    source: 'Braille Institute of America',
    license: 'SIL OFL 1.1',
    licenseUrl: 'https://openfontlicense.org/',
    files: [
      {
        weight: 400,
        style: 'normal',
        woff2: 'fonts/woff2/atkinson-hyperlegible-latin-400-normal.woff2',
        ttf: 'fonts/ttf/atkinson-hyperlegible-latin-400-normal.ttf',
      },
      {
        weight: 700,
        style: 'normal',
        woff2: 'fonts/woff2/atkinson-hyperlegible-latin-700-normal.woff2',
        ttf: 'fonts/ttf/atkinson-hyperlegible-latin-700-normal.ttf',
      },
    ],
  },
  {
    id: 'neurofont-literacy',
    name: 'NeuroFont Literacy',
    shortName: 'Literacy',
    family: 'Andika',
    stack: '"Andika", "Atkinson Hyperlegible", system-ui, sans-serif',
    category: 'literacy',
    scripts: ['latin'],
    weights: [400, 700],
    description:
      'A literacy-first sans with a single-storey a, clear ascenders and generous counters. Designed for beginning and struggling readers.',
    designedFor: 'Early readers, dyslexia, and anyone decoding unfamiliar words.',
    source: 'SIL International',
    license: 'SIL OFL 1.1',
    licenseUrl: 'https://openfontlicense.org/',
    files: [
      {
        weight: 400,
        style: 'normal',
        woff2: 'fonts/woff2/andika-latin-400-normal.woff2',
        ttf: 'fonts/ttf/andika-latin-400-normal.ttf',
      },
      {
        weight: 700,
        style: 'normal',
        woff2: 'fonts/woff2/andika-latin-700-normal.woff2',
        ttf: 'fonts/ttf/andika-latin-700-normal.ttf',
      },
    ],
  },
  {
    id: 'neurofont-flow',
    name: 'NeuroFont Flow',
    shortName: 'Flow',
    family: 'Lexend',
    stack: '"Lexend", "Atkinson Hyperlegible", system-ui, sans-serif',
    category: 'flow',
    scripts: ['latin'],
    weights: [400, 500, 600, 700],
    description:
      'Wide, calm letterforms with short ascenders and a low contrast stroke. Lexend was designed to reduce visual stress while reading.',
    designedFor: 'Sustained reading, visual stress, and attention differences.',
    source: 'Lexend Project (Bonnie Shaver-Troup)',
    license: 'SIL OFL 1.1',
    licenseUrl: 'https://openfontlicense.org/',
    files: [
      {
        weight: 400,
        style: 'normal',
        woff2: 'fonts/woff2/lexend-latin-400-normal.woff2',
        ttf: 'fonts/ttf/lexend-latin-400-normal.ttf',
      },
      {
        weight: 600,
        style: 'normal',
        woff2: 'fonts/woff2/lexend-latin-600-normal.woff2',
        ttf: 'fonts/ttf/lexend-latin-600-normal.ttf',
      },
      {
        weight: 700,
        style: 'normal',
        woff2: 'fonts/woff2/lexend-latin-700-normal.woff2',
        ttf: 'fonts/ttf/lexend-latin-700-normal.ttf',
      },
    ],
  },
  {
    id: 'baseline-sans',
    name: 'Baseline Sans',
    shortName: 'Inter',
    family: 'Inter',
    stack: '"Inter", "Segoe UI", system-ui, sans-serif',
    category: 'baseline',
    scripts: ['latin'],
    weights: [400, 500, 700],
    description:
      'A familiar interface sans used as the comparison baseline. It is excellent on screens, but it is not tuned for low-vision letter discrimination.',
    designedFor: 'Neutral comparison — the kind of type most websites already use.',
    source: 'Inter Project (Rasmus Andersson)',
    license: 'SIL OFL 1.1',
    licenseUrl: 'https://openfontlicense.org/',
    isBaseline: true,
    files: [
      {
        weight: 400,
        style: 'normal',
        woff2: 'fonts/woff2/inter-latin-400-normal.woff2',
        ttf: 'fonts/ttf/inter-latin-400-normal.ttf',
      },
      {
        weight: 700,
        style: 'normal',
        woff2: 'fonts/woff2/inter-latin-700-normal.woff2',
        ttf: 'fonts/ttf/inter-latin-700-normal.ttf',
      },
    ],
  },
  {
    id: 'hand-caveat',
    name: 'Caveat',
    shortName: 'Caveat',
    family: 'Caveat',
    stack: '"Caveat", "Patrick Hand", cursive',
    category: 'handwriting',
    scripts: ['latin'],
    weights: [400, 700],
    description:
      'A fast, informal hand for notes and homework. Narrow strokes, tall ascenders and a natural rightward lean.',
    designedFor: 'Everyday handwriting output — quick assignments and notes.',
    source: 'Impallari Type / Google Fonts',
    license: 'SIL OFL 1.1',
    licenseUrl: 'https://openfontlicense.org/',
    files: [
      {
        weight: 400,
        style: 'normal',
        woff2: 'fonts/woff2/caveat-latin-400-normal.woff2',
        ttf: 'fonts/ttf/caveat-latin-400-normal.ttf',
      },
      {
        weight: 700,
        style: 'normal',
        woff2: 'fonts/woff2/caveat-latin-700-normal.woff2',
        ttf: 'fonts/ttf/caveat-latin-700-normal.ttf',
      },
    ],
  },
  {
    id: 'hand-patrick',
    name: 'Patrick Hand',
    shortName: 'Patrick',
    family: 'Patrick Hand',
    stack: '"Patrick Hand", "Caveat", cursive',
    category: 'handwriting',
    scripts: ['latin'],
    weights: [400],
    description:
      'Neat, upright print with generous spacing. The most legible option when a teacher has to read it.',
    designedFor: 'Homework and forms where clarity beats flourish.',
    source: 'Patrick Wagesreiter / Google Fonts',
    license: 'SIL OFL 1.1',
    licenseUrl: 'https://openfontlicense.org/',
    files: [
      {
        weight: 400,
        style: 'normal',
        woff2: 'fonts/woff2/patrick-hand-latin-400-normal.woff2',
        ttf: 'fonts/ttf/patrick-hand-latin-400-normal.ttf',
      },
    ],
  },
  {
    id: 'hand-shadows',
    name: 'Shadows Into Light',
    shortName: 'Shadows',
    family: 'Shadows Into Light',
    stack: '"Shadows Into Light", "Caveat", cursive',
    category: 'handwriting',
    scripts: ['latin'],
    weights: [400],
    description:
      'A light, tall hand with open counters. Good for long pages that should not look heavy.',
    designedFor: 'Long assignments and airy notes.',
    source: 'Kimberly Geswein / Google Fonts',
    license: 'SIL OFL 1.1',
    licenseUrl: 'https://openfontlicense.org/',
    files: [
      {
        weight: 400,
        style: 'normal',
        woff2: 'fonts/woff2/shadows-into-light-latin-400-normal.woff2',
        ttf: 'fonts/ttf/shadows-into-light-latin-400-normal.ttf',
      },
    ],
  },
  {
    id: 'hand-indie',
    name: 'Indie Flower',
    shortName: 'Indie',
    family: 'Indie Flower',
    stack: '"Indie Flower", "Caveat", cursive',
    category: 'handwriting',
    scripts: ['latin'],
    weights: [400],
    description:
      'A rounded, friendly hand with wide bowls. Reads as careful student handwriting rather than a script.',
    designedFor: 'Younger-looking notes and friendly longhand.',
    source: 'Kimberly Geswein / Google Fonts',
    license: 'SIL OFL 1.1',
    licenseUrl: 'https://openfontlicense.org/',
    files: [
      {
        weight: 400,
        style: 'normal',
        woff2: 'fonts/woff2/indie-flower-latin-400-normal.woff2',
        ttf: 'fonts/ttf/indie-flower-latin-400-normal.ttf',
      },
    ],
  },
  {
    id: 'hand-homemade',
    name: 'Homemade Apple',
    shortName: 'Homemade',
    family: 'Homemade Apple',
    stack: '"Homemade Apple", "Caveat", cursive',
    category: 'handwriting',
    scripts: ['latin'],
    weights: [400],
    description:
      'The original Type-To-Write default: a continuous cursive with looping ascenders and a natural rightward slope. This is the look the project started with.',
    designedFor: 'The classic scanned-homework output, loops and all.',
    source: 'Google Fonts (Apache-2.0)',
    license: 'Apache-2.0',
    licenseUrl: 'https://www.apache.org/licenses/LICENSE-2.0',
    files: [
      {
        weight: 400,
        style: 'normal',
        woff2: 'fonts/woff2/homemade-apple-latin-400-normal.woff2',
        ttf: 'fonts/ttf/homemade-apple-latin-400-normal.ttf',
      },
    ],
  },
  {
    id: 'hand-kalam',
    name: 'Kalam',
    shortName: 'Kalam',
    family: 'Kalam',
    stack: '"Kalam", "Caveat", cursive',
    category: 'handwriting',
    scripts: ['latin', 'devanagari'],
    weights: [400, 700],
    description:
      'A Devanagari handwriting face with matching Latin. One hand for English and Hindi assignments.',
    designedFor: 'Hindi handwriting output; the only bundled bilingual hand.',
    source: 'Indian Type Foundry / Google Fonts',
    license: 'SIL OFL 1.1',
    licenseUrl: 'https://openfontlicense.org/',
    files: [
      {
        weight: 400,
        style: 'normal',
        woff2: 'fonts/woff2/kalam-latin-400-normal.woff2',
        ttf: 'fonts/ttf/kalam-latin-400-normal.ttf',
      },
      {
        weight: 400,
        style: 'normal',
        woff2: 'fonts/woff2/kalam-devanagari-400-normal.woff2',
        ttf: 'fonts/ttf/kalam-devanagari-400-normal.ttf',
      },
      {
        weight: 700,
        style: 'normal',
        woff2: 'fonts/woff2/kalam-latin-700-normal.woff2',
        ttf: 'fonts/ttf/kalam-latin-700-normal.ttf',
      },
      {
        weight: 700,
        style: 'normal',
        woff2: 'fonts/woff2/kalam-devanagari-700-normal.woff2',
        ttf: 'fonts/ttf/kalam-devanagari-700-normal.ttf',
      },
    ],
  },
  {
    id: 'neurofont-hindi',
    name: 'NeuroFont Hindi',
    shortName: 'Devanagari',
    family: 'Noto Sans Devanagari',
    stack: '"Noto Sans Devanagari", "Nirmala UI", "Mangal", system-ui, sans-serif',
    category: 'multilingual',
    scripts: ['devanagari'],
    weights: [400, 600],
    description:
      'A complete Devanagari companion with even stroke weight and clear matras, for reading and spacing experiments in Hindi.',
    designedFor: 'Hindi readers; the same spacing controls apply, but English scores do not.',
    source: 'Google Noto Project',
    license: 'SIL OFL 1.1',
    licenseUrl: 'https://openfontlicense.org/',
    files: [
      {
        weight: 400,
        style: 'normal',
        woff2: 'fonts/woff2/noto-sans-devanagari-devanagari-400-normal.woff2',
        ttf: 'fonts/ttf/noto-sans-devanagari-devanagari-400-normal.ttf',
      },
      {
        weight: 600,
        style: 'normal',
        woff2: 'fonts/woff2/noto-sans-devanagari-devanagari-600-normal.woff2',
        ttf: 'fonts/ttf/noto-sans-devanagari-devanagari-600-normal.ttf',
      },
    ],
  },
];

export const DEFAULT_FONT_ID = 'neurofont-reading';
export const DEFAULT_HANDWRITING_FONT_ID = 'hand-homemade';
export const HANDWRITING_FONTS = FONTS.filter((font) => font.category === 'handwriting');
export const READING_FONTS = FONTS.filter((font) => font.category !== 'handwriting');

export function getFont(id: string): FontDefinition {
  return FONTS.find((font) => font.id === id) ?? FONTS[0]!;
}

export function isKnownFont(id: string): boolean {
  return FONTS.some((font) => font.id === id);
}

/** Pick the closest available weight when switching to a face with fewer cuts. */
export function nearestSupportedWeight(fontId: string, weight: number): ReadingPreset['weight'] {
  const available = getFont(fontId).weights;
  const best = available.reduce((current, candidate) =>
    Math.abs(candidate - weight) < Math.abs(current - weight) ? candidate : current,
  );
  return best as ReadingPreset['weight'];
}

export interface ReadingPreset {
  fontId: string;
  /** Body size in CSS pixels. 12–40 keeps the control useful without breaking layouts. */
  sizePx: number;
  /** Unitless line-height. WCAG 1.4.12 wants at least 1.5. */
  lineHeight: number;
  /** Letter spacing in em. Positive tracking helps crowded letterforms. */
  letterSpacingEm: number;
  wordSpacingEm: number;
  /** Maximum measure, in ch. 45–75 is the comfortable range. */
  measureCh: number;
  weight: 400 | 500 | 600 | 700;
  inkColor: string;
  paperColor: string;
  /** Decorative paper wash; never used for text. */
  tintColor: string;
}

export const PRESET_LIMITS = {
  sizePx: { min: 13, max: 40, step: 1 },
  lineHeight: { min: 1.2, max: 2.6, step: 0.05 },
  letterSpacingEm: { min: -0.02, max: 0.16, step: 0.005 },
  wordSpacingEm: { min: 0, max: 0.5, step: 0.01 },
  measureCh: { min: 35, max: 95, step: 1 },
  weight: { min: 400, max: 700, step: 100 },
} as const;

export const DEFAULT_PRESET: ReadingPreset = {
  fontId: DEFAULT_FONT_ID,
  sizePx: 19,
  lineHeight: 1.7,
  letterSpacingEm: 0.01,
  wordSpacingEm: 0.08,
  measureCh: 66,
  weight: 400,
  inkColor: '#1B1B1B',
  paperColor: '#FBF7EE',
  tintColor: '#E8DCC4',
};

export const COLOR_SCHEMES: Array<{
  id: string;
  name: string;
  inkColor: string;
  paperColor: string;
  tintColor: string;
}> = [
  {
    id: 'warm',
    name: 'Warm paper',
    inkColor: '#1B1B1B',
    paperColor: '#FBF7EE',
    tintColor: '#E8DCC4',
  },
  { id: 'white', name: 'White', inkColor: '#111827', paperColor: '#FFFFFF', tintColor: '#E5E7EB' },
  { id: 'cream', name: 'Cream', inkColor: '#2B2118', paperColor: '#F5EBDD', tintColor: '#E2C9A8' },
  { id: 'mint', name: 'Mint', inkColor: '#10231D', paperColor: '#EEF7F2', tintColor: '#CDE8DA' },
  {
    id: 'lavender',
    name: 'Lavender',
    inkColor: '#22182E',
    paperColor: '#F3EFFA',
    tintColor: '#DCD0F0',
  },
  { id: 'night', name: 'Night', inkColor: '#EAE6DC', paperColor: '#14161B', tintColor: '#2A2E38' },
];

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return clamp(n, min, max);
}

const HEX_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

function safeColor(value: unknown, fallback: string): string {
  return typeof value === 'string' && HEX_RE.test(value.trim()) ? value.trim() : fallback;
}

/**
 * Repair an untrusted preset (from localStorage, a JSON import, or a request
 * body) into a valid one. Never throws, always returns a usable preset.
 */
export function normalizePreset(input: unknown): ReadingPreset {
  if (!input || typeof input !== 'object') return { ...DEFAULT_PRESET };
  const raw = input as Partial<Record<keyof ReadingPreset, unknown>>;
  const fontId =
    typeof raw.fontId === 'string' && isKnownFont(raw.fontId) ? raw.fontId : DEFAULT_FONT_ID;
  const weight = clampNumber(raw.weight, 400, 700, DEFAULT_PRESET.weight);
  return {
    fontId,
    sizePx: Math.round(
      clampNumber(
        raw.sizePx,
        PRESET_LIMITS.sizePx.min,
        PRESET_LIMITS.sizePx.max,
        DEFAULT_PRESET.sizePx,
      ),
    ),
    lineHeight:
      Math.round(
        clampNumber(
          raw.lineHeight,
          PRESET_LIMITS.lineHeight.min,
          PRESET_LIMITS.lineHeight.max,
          DEFAULT_PRESET.lineHeight,
        ) * 100,
      ) / 100,
    letterSpacingEm:
      Math.round(
        clampNumber(
          raw.letterSpacingEm,
          PRESET_LIMITS.letterSpacingEm.min,
          PRESET_LIMITS.letterSpacingEm.max,
          DEFAULT_PRESET.letterSpacingEm,
        ) * 1000,
      ) / 1000,
    wordSpacingEm:
      Math.round(
        clampNumber(
          raw.wordSpacingEm,
          PRESET_LIMITS.wordSpacingEm.min,
          PRESET_LIMITS.wordSpacingEm.max,
          DEFAULT_PRESET.wordSpacingEm,
        ) * 1000,
      ) / 1000,
    measureCh: Math.round(
      clampNumber(
        raw.measureCh,
        PRESET_LIMITS.measureCh.min,
        PRESET_LIMITS.measureCh.max,
        DEFAULT_PRESET.measureCh,
      ),
    ),
    weight: (Math.round(weight / 100) * 100) as ReadingPreset['weight'],
    inkColor: safeColor(raw.inkColor, DEFAULT_PRESET.inkColor),
    paperColor: safeColor(raw.paperColor, DEFAULT_PRESET.paperColor),
    tintColor: safeColor(raw.tintColor, DEFAULT_PRESET.tintColor),
  };
}

export interface PresetCssVars extends Record<`--nf-${string}`, string> {
  '--nf-font-family': string;
  '--nf-size': string;
  '--nf-line-height': string;
  '--nf-letter-spacing': string;
  '--nf-word-spacing': string;
  '--nf-measure': string;
  '--nf-weight': string;
  '--nf-ink': string;
  '--nf-paper': string;
  '--nf-tint': string;
}

export function presetToCssVars(preset: ReadingPreset): PresetCssVars {
  const font = getFont(preset.fontId);
  return {
    '--nf-font-family': font.stack,
    '--nf-size': `${preset.sizePx}px`,
    '--nf-line-height': String(preset.lineHeight),
    '--nf-letter-spacing': `${preset.letterSpacingEm}em`,
    '--nf-word-spacing': `${preset.wordSpacingEm}em`,
    '--nf-measure': `${preset.measureCh}ch`,
    '--nf-weight': String(preset.weight),
    '--nf-ink': preset.inkColor,
    '--nf-paper': preset.paperColor,
    '--nf-tint': preset.tintColor,
  };
}

/** Inline style object for the live preview. */
export function presetToStyle(preset: ReadingPreset): Record<string, string> {
  return { ...presetToCssVars(preset) };
}

/**
 * Portable CSS for the preset. This is what “Copy CSS” and the export dialog
 * hand to the user.
 */
export function presetToCss(preset: ReadingPreset, selector = '.nf-reading'): string {
  const font = getFont(preset.fontId);
  return [
    `/* NeuroFont preset — ${font.name} ${preset.weight} */`,
    `${selector} {`,
    `  font-family: ${font.stack};`,
    `  font-size: ${preset.sizePx}px;`,
    `  line-height: ${preset.lineHeight};`,
    `  letter-spacing: ${preset.letterSpacingEm}em;`,
    `  word-spacing: ${preset.wordSpacingEm}em;`,
    `  font-weight: ${preset.weight};`,
    `  max-width: ${preset.measureCh}ch;`,
    `  color: ${preset.inkColor};`,
    `  background-color: ${preset.paperColor};`,
    `}`,
    '',
    `${selector} ::selection { background: ${preset.tintColor}; color: ${preset.inkColor}; }`,
  ].join('\n');
}

export interface PresetSummary {
  fontName: string;
  size: string;
  lineHeight: string;
  tracking: string;
  measure: string;
  contrast: number;
}

export function summarizePreset(preset: ReadingPreset, contrast: number): PresetSummary {
  const font = getFont(preset.fontId);
  return {
    fontName: font.name,
    size: `${preset.sizePx}px`,
    lineHeight: preset.lineHeight.toFixed(2),
    tracking: `${preset.letterSpacingEm.toFixed(3)}em`,
    measure: `${preset.measureCh}ch`,
    contrast,
  };
}
