import { describe, expect, it } from 'vitest';
import {
  DEFAULT_HANDWRITING_SETTINGS,
  HANDWRITING_STORAGE_KEY,
  layoutHandwriting,
  loadHandwritingSettings,
  normalizeHandwritingSettings,
  pageGeometry,
  paginate,
  saveHandwritingSettings,
  totalLines,
  wrapParagraph,
  handwritingFontStack,
  type HandwritingSettings,
} from '../../src/core/handwriting';
import type { StorageLike } from '../../src/core/profiles';

const measure = (text: string) => text.length * 10;

function memoryStorage(): StorageLike {
  const values = new Map<string, string>();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => void values.set(key, value),
    removeItem: (key) => void values.delete(key),
  };
}

describe('wrapParagraph', () => {
  it('wraps on word boundaries without exceeding the measure', () => {
    expect(wrapParagraph('the quick brown fox', 110, measure)).toEqual(['the quick', 'brown fox']);
  });

  it('breaks a token that is wider than the line', () => {
    expect(wrapParagraph('abcdefghijkl', 40, measure)).toEqual(['abcd', 'efgh', 'ijkl']);
  });

  it('keeps a single short word and collapses extra spaces', () => {
    expect(wrapParagraph('   hello   world  ', 60, measure)).toEqual(['hello', 'world']);
    expect(wrapParagraph('', 60, measure)).toEqual(['']);
  });
});

describe('pagination', () => {
  it('splits lines into pages and keeps order', () => {
    expect(paginate(['a', 'b', 'c', 'd', 'e'], 2)).toEqual([['a', 'b'], ['c', 'd'], ['e']]);
  });

  it('always returns one page for empty input', () => {
    expect(paginate([], 5)).toEqual([[]]);
  });

  it('counts at least one line per page', () => {
    expect(totalLines([[], []])).toBe(2);
    expect(totalLines([['a', 'b'], ['c']])).toBe(3);
  });
});

describe('layoutHandwriting', () => {
  const layout = (text: string, linesPerPage = 10) =>
    layoutHandwriting({ text, maxWidth: 100, linesPerPage, measure });

  it('wraps paragraphs and keeps intentional blank lines', () => {
    expect(layout('alpha\n\nbeta gamma')).toEqual([['alpha', '', 'beta gamma']]);
  });

  it('normalises tabs/whitespace and trims trailing blank lines', () => {
    expect(layout('a\tb\n\n')).toEqual([['a b']]);
  });

  it('returns one empty page for whitespace', () => {
    expect(layout('   \n  ')).toEqual([[]]);
  });

  it('paginates across paragraph boundaries', () => {
    const pages = layoutHandwriting({
      text: 'one two three four',
      maxWidth: 50,
      linesPerPage: 2,
      measure,
    });
    expect(pages).toEqual([
      ['one', 'two'],
      ['three', 'four'],
    ]);
  });
});

describe('page geometry', () => {
  it('uses A4 dimensions and the expected margins', () => {
    const geometry = pageGeometry(DEFAULT_HANDWRITING_SETTINGS);
    expect(geometry.width).toBe(1240);
    expect(geometry.height).toBe(1754);
    expect(geometry.left).toBe(150);
    expect(geometry.contentWidth).toBe(1010);
    expect(geometry.lineHeightPx).toBe(57);
    expect(geometry.linesPerPage).toBe(26);
  });

  it('trades the margin rule for a wider page', () => {
    const geometry = pageGeometry({ ...DEFAULT_HANDWRITING_SETTINGS, margin: false });
    expect(geometry.left).toBe(100);
    expect(geometry.marginLineX).toBe(74);
  });

  it('switches to Letter', () => {
    const geometry = pageGeometry({ ...DEFAULT_HANDWRITING_SETTINGS, pageSize: 'letter' });
    expect(geometry.width).toBe(1275);
    expect(geometry.height).toBe(1650);
  });
});

describe('normalizeHandwritingSettings', () => {
  it('returns defaults for junk', () => {
    expect(normalizeHandwritingSettings(null)).toEqual(DEFAULT_HANDWRITING_SETTINGS);
  });

  it('clamps the sliders and repairs colours', () => {
    const settings = normalizeHandwritingSettings({
      fontSizePx: 900,
      lineHeight: 0.2,
      topOffset: -20,
      wordSpacing: 80,
      inkColor: 'nope',
      paperColor: '#abc',
      pageSize: 'legal',
    });
    expect(settings.fontSizePx).toBe(46);
    expect(settings.lineHeight).toBe(1.4);
    expect(settings.topOffset).toBe(0);
    expect(settings.wordSpacing).toBe(10);
    expect(settings.inkColor).toBe(DEFAULT_HANDWRITING_SETTINGS.inkColor);
    expect(settings.paperColor).toBe('#abc');
    expect(settings.pageSize).toBe('a4');
  });

  it('never accepts a reading face as handwriting', () => {
    expect(normalizeHandwritingSettings({ fontId: 'neurofont-reading' }).fontId).toBe(
      DEFAULT_HANDWRITING_SETTINGS.fontId,
    );
  });

  it('requires a family for a custom font', () => {
    expect(normalizeHandwritingSettings({ fontId: 'custom' }).fontId).toBe(
      DEFAULT_HANDWRITING_SETTINGS.fontId,
    );
    const custom = normalizeHandwritingSettings({ fontId: 'custom', customFamily: 'My Hand' });
    expect(custom.fontId).toBe('custom');
    expect(handwritingFontStack(custom)).toContain('My Hand');
  });

  it('keeps boolean toggles and a bounded date', () => {
    const settings = normalizeHandwritingSettings({
      ruled: false,
      margin: false,
      showDate: false,
      scanned: false,
      dateText: 'x'.repeat(100),
      pageSize: 'letter',
    });
    expect(settings.ruled).toBe(false);
    expect(settings.margin).toBe(false);
    expect(settings.showDate).toBe(false);
    expect(settings.scanned).toBe(false);
    expect(settings.dateText).toHaveLength(40);
    expect(settings.pageSize).toBe('letter');
  });
});

describe('settings storage', () => {
  it('does not persist the session-only custom font', () => {
    const storage = memoryStorage();
    const custom: HandwritingSettings = {
      ...DEFAULT_HANDWRITING_SETTINGS,
      fontId: 'custom',
      customFamily: 'My Hand',
    };
    saveHandwritingSettings(storage, custom);
    const stored = JSON.parse(storage.getItem(HANDWRITING_STORAGE_KEY) ?? '{}');
    expect(stored.fontId).toBe(DEFAULT_HANDWRITING_SETTINGS.fontId);
    expect(stored.customFamily).toBeNull();
  });

  it('loads a valid value and falls back on corrupt JSON', () => {
    const storage = memoryStorage();
    saveHandwritingSettings(storage, { ...DEFAULT_HANDWRITING_SETTINGS, fontSizePx: 36 });
    expect(loadHandwritingSettings(storage).fontSizePx).toBe(36);

    storage.setItem(HANDWRITING_STORAGE_KEY, '%%%');
    expect(loadHandwritingSettings(storage).fontId).toBe(DEFAULT_HANDWRITING_SETTINGS.fontId);
  });
});
