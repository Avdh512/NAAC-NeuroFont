import { describe, expect, it } from 'vitest';
import {
  analyzeReadability,
  bandFromFlesch,
  countSyllables,
  detectScript,
  formatDuration,
  quickMetrics,
  splitSentences,
  splitWords,
} from '../../src/core/readability';

describe('countSyllables', () => {
  it.each([
    ['cat', 1],
    ['the', 1],
    ['reading', 2],
    ['accessibility', 6],
    ['make', 1],
    ['simple', 2],
    ['rhythm', 1],
  ])('%s → %i', (word, expected) => {
    expect(countSyllables(word)).toBe(expected);
  });

  it('returns 0 for non-words', () => {
    expect(countSyllables('—')).toBe(0);
    expect(countSyllables('')).toBe(0);
  });
});

describe('splitWords / splitSentences', () => {
  it('keeps apostrophes and hyphenated words together', () => {
    expect(splitWords("Don't stop well-being now")).toEqual(["Don't", 'stop', 'well-being', 'now']);
  });

  it('does not split abbreviations, initials or decimals', () => {
    expect(splitSentences('Dr. Rao arrived at 3.14 p.m. He was late.')).toHaveLength(2);
    expect(splitSentences('J. R. R. Tolkien wrote it. It sold well.')).toHaveLength(2);
  });

  it('splits Devanagari on the danda', () => {
    expect(splitSentences('यह पहला वाक्य है। यह दूसरा है।')).toHaveLength(2);
  });

  it('returns an empty array for empty text', () => {
    expect(splitSentences('   ')).toEqual([]);
    expect(splitWords('')).toEqual([]);
  });
});

describe('detectScript', () => {
  it('classifies Latin, Devanagari and mixed text', () => {
    expect(detectScript('plain english')).toBe('latin');
    expect(detectScript('यह हिंदी है')).toBe('devanagari');
    expect(detectScript('hello दुनिया')).toBe('mixed');
    expect(detectScript('123 456')).toBe('other');
  });
});

describe('analyzeReadability', () => {
  it('returns zeroed, unscored output for empty text', () => {
    const report = analyzeReadability('');
    expect(report.stats.words).toBe(0);
    expect(report.scores).toBeNull();
    expect(report.band).toBe('unknown');
    expect(report.suggestions).toEqual([]);
  });

  it('scores a simple English sample as easy', () => {
    const text = 'The cat sat on the mat. The dog ran. The sun was warm.';
    const report = analyzeReadability(text);
    expect(report.applicable).toBe(true);
    expect(report.stats.words).toBe(13);
    expect(report.stats.sentences).toBe(3);
    expect(report.scores).not.toBeNull();
    expect(report.scores!.fleschReadingEase).toBeGreaterThan(80);
    expect(report.band).toBe('very-easy');
    expect(report.hardestSentences.length).toBe(3);
  });

  it('flags long sentences and heavy vocabulary', () => {
    const text = Array.from(
      { length: 2 },
      () =>
        'The interdisciplinary institutional administration implemented an extraordinarily complicated methodological framework while the departmental committee considered several additional procedural recommendations for the upcoming accreditation review and the subsequent institutional planning cycle.',
    ).join(' ');
    const report = analyzeReadability(text);
    expect(
      report.suggestions.some(
        (item) => item.id === 'long-sentences' || item.id === 'sentence-length',
      ),
    ).toBe(true);
    expect(report.suggestions.some((item) => item.id === 'complex-words')).toBe(true);
  });

  it('does not apply English formulas to Devanagari', () => {
    const report = analyzeReadability(
      'स्क्रीन पर पढ़ना कागज़ पर पढ़ने जैसा नहीं होता। छोटे बदलाव मदद करते हैं।',
    );
    expect(report.script).toBe('devanagari');
    expect(report.applicable).toBe(false);
    expect(report.scores).toBeNull();
    expect(report.suggestions[0]?.id).toBe('language');
  });

  it('estimates reading time at 200 words per minute', () => {
    const text = Array.from({ length: 200 }, (_, index) => `word${index}`).join(' ');
    const report = analyzeReadability(text);
    expect(report.stats.words).toBe(200);
    expect(report.stats.readingTimeSeconds).toBe(60);
    expect(formatDuration(60)).toBe('1 min');
    expect(formatDuration(75)).toBe('1 min 15 sec');
  });

  it('quickMetrics mirrors the full report', () => {
    const metrics = quickMetrics('One short sentence here.');
    expect(metrics.words).toBe(4);
    expect(metrics.sentences).toBe(1);
    expect(typeof metrics.grade).toBe('number');
  });
});

describe('bandFromFlesch', () => {
  it('maps the standard bands', () => {
    expect(bandFromFlesch(95)).toBe('very-easy');
    expect(bandFromFlesch(75)).toBe('fairly-easy');
    expect(bandFromFlesch(65)).toBe('standard');
    expect(bandFromFlesch(40)).toBe('difficult');
    expect(bandFromFlesch(10)).toBe('very-difficult');
    expect(bandFromFlesch(Number.NaN)).toBe('unknown');
  });
});
