/**
 * Browser-side audit of the *current* page's computed styles.
 *
 * This is deliberately conservative: it checks prose and controls, skips
 * decoration, and estimates line length from width and font size. It is a
 * quick smoke test, not a replacement for axe or a manual audit.
 */
import { AA_LARGE, AA_NORMAL, contrastRatio, isLargeText, parseColor } from '../core/contrast';

export type PageIssueSeverity = 'fail' | 'warn';

export interface PageIssue {
  element: string;
  rule: string;
  severity: PageIssueSeverity;
  detail: string;
  fix: string;
}

export interface PageAuditResult {
  checked: number;
  issues: PageIssue[];
  failures: number;
  warnings: number;
}

function alphaOf(color: string): number {
  if (!color.startsWith('rgba')) return 1;
  const match = color.match(/rgba\([^)]*,\s*([\d.]+)\)$/);
  return match ? Number(match[1]) : 1;
}

function effectiveBackground(doc: Document, element: Element): string {
  const view = doc.defaultView;
  if (!view) return '#ffffff';
  let current: Element | null = element;
  while (current) {
    const color = view.getComputedStyle(current).backgroundColor;
    if (color && color !== 'transparent' && alphaOf(color) > 0.5) return color;
    current = current.parentElement;
  }
  return view.getComputedStyle(doc.documentElement).backgroundColor || '#ffffff';
}

function describe(element: Element): string {
  const tag = element.tagName.toLowerCase();
  const text = (element.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 42);
  return text ? `<${tag}> “${text}…”` : `<${tag}>`;
}

const SELECTOR = 'main p, main li, main h1, main h2, main h3, main blockquote, main a, main button';

export function auditPage(doc: Document = document): PageAuditResult {
  const issues: PageIssue[] = [];
  const seen = new Set<string>();
  const view = doc.defaultView;
  if (!view) return { checked: 0, issues, failures: 0, warnings: 0 };
  const elements = [...doc.querySelectorAll(SELECTOR)];
  let checked = 0;

  for (const element of elements) {
    const style = view.getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    const text = (element.textContent ?? '').trim();
    if (text.length < 12 && !['BUTTON', 'A'].includes(element.tagName)) continue;
    const rect = element.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) continue;
    checked += 1;

    const fontSize = Number.parseFloat(style.fontSize) || 16;
    const weight = Number(style.fontWeight) || 400;
    const large = isLargeText(fontSize, weight);
    const fg = parseColor(style.color);
    const bg = parseColor(effectiveBackground(doc, element));
    const key = (rule: string) => `${describe(element)}::${rule}`;

    if (fg && bg) {
      const ratio = contrastRatio(fg, bg);
      const min = large ? AA_LARGE : AA_NORMAL;
      if (ratio < min) {
        const id = key('contrast');
        if (!seen.has(id)) {
          seen.add(id);
          issues.push({
            element: describe(element),
            rule: 'Contrast',
            severity: 'fail',
            detail: `${ratio.toFixed(2)}:1 (needs ${min}:1)`,
            fix: 'Use a darker ink or a lighter background for this element.',
          });
        }
      }
    }

    const lineHeight = Number.parseFloat(style.lineHeight);
    if (Number.isFinite(lineHeight) && ['P', 'LI', 'BLOCKQUOTE'].includes(element.tagName)) {
      const ratio = lineHeight / fontSize;
      if (ratio < 1.35) {
        const id = key('line-height');
        if (!seen.has(id)) {
          seen.add(id);
          issues.push({
            element: describe(element),
            rule: 'Line height',
            severity: 'warn',
            detail: `${ratio.toFixed(2)}× font size`,
            fix: 'Set line-height to at least 1.5 for body copy.',
          });
        }
      }
    }

    if (['P', 'LI'].includes(element.tagName) && rect.width > 0) {
      const estimatedChars = rect.width / (fontSize * 0.52);
      if (estimatedChars > 95) {
        const id = key('measure');
        if (!seen.has(id)) {
          seen.add(id);
          issues.push({
            element: describe(element),
            rule: 'Line length',
            severity: 'warn',
            detail: `~${Math.round(estimatedChars)} characters per line`,
            fix: 'Cap the reading column at 70ch so the eye can find the next line.',
          });
        }
      }
    }
  }

  return {
    checked,
    issues,
    failures: issues.filter((issue) => issue.severity === 'fail').length,
    warnings: issues.filter((issue) => issue.severity === 'warn').length,
  };
}
