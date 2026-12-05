/**
 * Accessibility checker for a reading environment (preset + text).
 *
 * Everything here is deterministic and runs in the browser or on the server.
 * Each failed check carries a concrete fix, and the WCAG criterion it maps to.
 * This audits *reading settings*, not the whole DOM; `auditLivePage` (browser
 * only) checks computed styles of the page itself.
 */
import { AA_LARGE, AA_NORMAL, contrastRatio, ensureContrast, isLargeText } from './contrast';
import type { ReadingPreset } from './typography';
import { getFont } from './typography';
import { splitParagraphs, splitWords } from './readability';

export type CheckStatus = 'pass' | 'warn' | 'fail' | 'info';
export type AuditGrade = 'A' | 'B' | 'C' | 'D';

export interface AuditCheck {
  id: string;
  label: string;
  status: CheckStatus;
  measured: string;
  target: string;
  fix?: string;
  wcag?: string;
}

export interface AuditResult {
  checks: AuditCheck[];
  passed: number;
  warnings: number;
  failed: number;
  score: number;
  grade: AuditGrade;
  verdict: string;
}

export interface AuditInput {
  preset: ReadingPreset;
  text: string;
}

export function auditReadingEnvironment({ preset, text }: AuditInput): AuditResult {
  const checks: AuditCheck[] = [];
  const large = isLargeText(preset.sizePx, preset.weight);
  const ratio = contrastRatio(preset.inkColor, preset.paperColor);
  const minContrast = large ? AA_LARGE : AA_NORMAL;
  const font = getFont(preset.fontId);

  checks.push({
    id: 'contrast',
    label: 'Text contrast',
    status: ratio >= minContrast ? 'pass' : ratio >= minContrast - 0.75 ? 'warn' : 'fail',
    measured: `${ratio.toFixed(2)}:1${large ? ' (large text)' : ''}`,
    target: `≥ ${minContrast}:1 for ${large ? 'large' : 'body'} text`,
    fix:
      ratio >= minContrast
        ? undefined
        : `Darken the ink to about ${ensureContrast(preset.inkColor, preset.paperColor, minContrast)} or lighten the paper, then re-check.`,
    wcag: '1.4.3 Contrast (Minimum)',
  });

  const sizeStatus: CheckStatus =
    preset.sizePx >= 18 ? 'pass' : preset.sizePx >= 16 ? 'warn' : 'fail';
  checks.push({
    id: 'size',
    label: 'Base font size',
    status: sizeStatus,
    measured: `${preset.sizePx}px`,
    target: '≥ 18px for sustained reading (16px minimum)',
    fix:
      sizeStatus === 'pass'
        ? undefined
        : 'Raise the size to 18–20px. Body text below 16px is hard to track.',
    wcag: '1.4.4 Resize Text (supporting)',
  });

  const lineStatus: CheckStatus =
    preset.lineHeight >= 1.5 ? 'pass' : preset.lineHeight >= 1.35 ? 'warn' : 'fail';
  checks.push({
    id: 'line-height',
    label: 'Line height',
    status: lineStatus,
    measured: preset.lineHeight.toFixed(2),
    target: '≥ 1.5 (1.7–1.8 is comfortable)',
    fix:
      lineStatus === 'pass'
        ? undefined
        : 'Increase line height to at least 1.5 so the eye can find the next line.',
    wcag: '1.4.12 Text Spacing',
  });

  const letterStatus: CheckStatus =
    preset.letterSpacingEm >= 0.01 ? 'pass' : preset.letterSpacingEm >= 0 ? 'warn' : 'fail';
  checks.push({
    id: 'letter-spacing',
    label: 'Letter spacing',
    status: letterStatus,
    measured: `${preset.letterSpacingEm.toFixed(3)}em`,
    target: '≥ 0.01em (controls support up to 0.16em)',
    fix:
      letterStatus === 'pass'
        ? undefined
        : 'Add a little tracking (0.01–0.04em) to separate crowded letterforms.',
    wcag: '1.4.12 Text Spacing',
  });

  const wordStatus: CheckStatus =
    preset.wordSpacingEm >= 0.05 ? 'pass' : preset.wordSpacingEm > 0 ? 'warn' : 'fail';
  checks.push({
    id: 'word-spacing',
    label: 'Word spacing',
    status: wordStatus,
    measured: `${preset.wordSpacingEm.toFixed(2)}em`,
    target: '≥ 0.05em',
    fix:
      wordStatus === 'pass'
        ? undefined
        : 'Increase word spacing slightly; cramped words blur into each other.',
    wcag: '1.4.12 Text Spacing',
  });

  const measure = preset.measureCh;
  const measureStatus: CheckStatus =
    measure >= 45 && measure <= 80 ? 'pass' : measure >= 35 && measure <= 95 ? 'warn' : 'fail';
  checks.push({
    id: 'measure',
    label: 'Line length',
    status: measureStatus,
    measured: `${measure}ch`,
    target: '45–80 characters per line',
    fix:
      measureStatus === 'pass'
        ? undefined
        : measure < 45
          ? 'Widen the column a little; very short lines fragment the sentence.'
          : 'Narrow the column to 66ch or less; long lines make the return sweep error-prone.',
    wcag: '1.4.8 Visual Presentation (supporting)',
  });

  const words = splitWords(text);
  const caps = words.filter((word) => /^[A-Z]{4,}$/.test(word)).length;
  const capsRatio = words.length ? caps / words.length : 0;
  checks.push({
    id: 'caps',
    label: 'Capital-letter runs',
    status: words.length === 0 ? 'info' : capsRatio > 0.05 ? 'warn' : 'pass',
    measured: `${caps} of ${words.length} words`,
    target: '< 2% of words in all caps',
    fix:
      capsRatio > 0.05
        ? 'Use sentence case and bold or colour for emphasis; caps remove word-shape cues.'
        : undefined,
    wcag: 'Best practice',
  });

  const longWords = words.filter((word) => word.length > 18).length;
  checks.push({
    id: 'long-words',
    label: 'Extremely long words',
    status: longWords === 0 ? 'pass' : longWords <= 2 ? 'warn' : 'fail',
    measured: String(longWords),
    target: '0 words over 18 characters',
    fix:
      longWords > 0
        ? 'Break or hyphenate technical tokens; they force mid-word line breaks.'
        : undefined,
    wcag: '1.4.10 Reflow (supporting)',
  });

  const longestParagraph = splitParagraphs(text).reduce(
    (max, paragraph) => Math.max(max, splitWords(paragraph).length),
    0,
  );
  checks.push({
    id: 'paragraph',
    label: 'Paragraph density',
    status: words.length === 0 ? 'info' : longestParagraph > 150 ? 'warn' : 'pass',
    measured: `${longestParagraph} words (longest)`,
    target: '≤ 150 words per paragraph',
    fix:
      longestParagraph > 150
        ? 'Split the paragraph every 3–5 sentences and add a short lead-in.'
        : undefined,
    wcag: 'Best practice',
  });

  checks.push({
    id: 'letterforms',
    label: 'Letter discrimination',
    status: font.isBaseline ? 'warn' : 'pass',
    measured: font.name,
    target: 'A face with distinct I/l/1 and O/0 shapes',
    fix: font.isBaseline
      ? 'Baseline UI fonts are a fair control, but switch to NeuroFont Reading for ambiguous characters.'
      : undefined,
    wcag: 'Best practice',
  });

  const passed = checks.filter((check) => check.status === 'pass').length;
  const warnings = checks.filter((check) => check.status === 'warn').length;
  const failed = checks.filter((check) => check.status === 'fail').length;
  const scored = checks.filter((check) => check.status !== 'info');
  const score = scored.length ? Math.round(((passed + warnings * 0.5) / scored.length) * 100) : 0;
  const grade: AuditGrade = score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : 'D';
  const verdict =
    failed > 0
      ? `${failed} blocking ${failed === 1 ? 'issue' : 'issues'} and ${warnings} ${warnings === 1 ? 'warning' : 'warnings'}. Fix the red items first.`
      : warnings > 0
        ? `No blockers. ${warnings} ${warnings === 1 ? 'improvement' : 'improvements'} would make reading easier.`
        : 'This reading setup passes every check.';

  return { checks, passed, warnings, failed, score, grade, verdict };
}

/** Compact pass/fail counts for badges. */
export function auditSummary(result: AuditResult): string {
  return `${result.passed}/${result.checks.length} checks pass · grade ${result.grade}`;
}
