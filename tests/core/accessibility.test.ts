import { describe, expect, it } from 'vitest';
import { auditReadingEnvironment, auditSummary } from '../../src/core/accessibility';
import { DEFAULT_PRESET } from '../../src/core/typography';

const GOOD_TEXT =
  'Short sentences are easier to read. This paragraph keeps one idea per line. The words are common and the point is clear.';

describe('auditReadingEnvironment', () => {
  it('returns one result per rule and a grade', () => {
    const result = auditReadingEnvironment({ preset: DEFAULT_PRESET, text: GOOD_TEXT });
    expect(result.checks).toHaveLength(10);
    expect(result.passed + result.warnings + result.failed).toBeLessThanOrEqual(10);
    expect(['A', 'B', 'C', 'D']).toContain(result.grade);
    expect(result.score).toBeGreaterThan(0);
    expect(auditSummary(result)).toContain('checks pass');
  });

  it('fails low-contrast ink and suggests a replacement', () => {
    const result = auditReadingEnvironment({
      preset: { ...DEFAULT_PRESET, inkColor: '#bbbbbb', paperColor: '#ffffff' },
      text: GOOD_TEXT,
    });
    const contrast = result.checks.find((check) => check.id === 'contrast');
    expect(contrast?.status).not.toBe('pass');
    expect(contrast?.fix).toMatch(/#[0-9a-f]{6}/i);
  });

  it('flags cramped line height and short measure', () => {
    const result = auditReadingEnvironment({
      preset: { ...DEFAULT_PRESET, lineHeight: 1.25, measureCh: 40, letterSpacingEm: -0.01 },
      text: GOOD_TEXT,
    });
    expect(result.checks.find((check) => check.id === 'line-height')?.status).toBe('fail');
    expect(result.checks.find((check) => check.id === 'letter-spacing')?.status).toBe('fail');
    expect(result.checks.find((check) => check.id === 'measure')?.status).toBe('warn');
    expect(result.failed).toBeGreaterThan(0);
    expect(result.verdict).toMatch(/blocking/);
  });

  it('warns when the baseline font is used for reading', () => {
    const result = auditReadingEnvironment({
      preset: { ...DEFAULT_PRESET, fontId: 'baseline-sans' },
      text: GOOD_TEXT,
    });
    expect(result.checks.find((check) => check.id === 'letterforms')?.status).toBe('warn');
  });

  it('reports empty text as information, not a failure', () => {
    const result = auditReadingEnvironment({ preset: DEFAULT_PRESET, text: '' });
    const caps = result.checks.find((check) => check.id === 'caps');
    const paragraph = result.checks.find((check) => check.id === 'paragraph');
    expect(caps?.status).toBe('info');
    expect(paragraph?.status).toBe('info');
    expect(result.checks.find((check) => check.id === 'contrast')?.status).toBe('pass');
  });

  it('flags all-caps and extremely long tokens', () => {
    const result = auditReadingEnvironment({
      preset: DEFAULT_PRESET,
      text: 'THIS IS A VERY LOUD SENTENCE WITH PNEUMONOULTRAMICROSCOPICSILICOVOLCANOCONIOSIS.',
    });
    expect(result.checks.find((check) => check.id === 'caps')?.status).toBe('warn');
    expect(result.checks.find((check) => check.id === 'long-words')?.status).not.toBe('pass');
  });
});
