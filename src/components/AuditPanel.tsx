import { useState } from 'react';
import { MonitorCheck, ShieldCheck } from 'lucide-react';
import type { AuditResult } from '../core/accessibility';
import { auditPage, type PageAuditResult } from '../lib/pageAudit';
import { StatusIcon } from './ui/StatusIcon';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { cn } from '../lib/cn';

const GRADE_TONE = {
  A: 'success',
  B: 'success',
  C: 'warning',
  D: 'danger',
} as const;

export function AuditPanel({ result }: { result: AuditResult }) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-4">
        <div
          className="flex h-16 w-16 items-center justify-center border border-ink bg-surface-2 font-display text-3xl font-semibold"
          aria-hidden="true"
        >
          {result.grade}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-heading text-sm font-semibold text-ink">{result.verdict}</p>
          <p className="mt-1 font-mono text-[0.58rem] uppercase tracking-[0.1em] text-muted">
            {result.passed} pass · {result.warnings} warning{result.warnings === 1 ? '' : 's'} ·{' '}
            {result.failed} fail
          </p>
        </div>
        <Badge tone={GRADE_TONE[result.grade]}>Score {result.score}/100</Badge>
      </div>

      <ul className="mt-5 divide-y divide-line border-t border-line">
        {result.checks.map((check) => (
          <li key={check.id} className="py-3">
            <div className="flex items-start gap-3">
              <StatusIcon status={check.status} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <p className="min-w-0 text-sm font-semibold text-ink">{check.label}</p>
                  <p className="max-w-full break-words font-mono text-xs text-muted">
                    {check.measured}
                  </p>
                </div>
                <p className="mt-0.5 text-xs text-muted">
                  Target: {check.target}
                  {check.wcag ? ` · WCAG ${check.wcag}` : ''}
                </p>
                {check.fix ? (
                  <p className="mt-1.5 text-xs leading-relaxed text-ink">
                    <span className="font-semibold text-brand">Fix:</span> {check.fix}
                  </p>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PageAudit({ className }: { className?: string }) {
  const [result, setResult] = useState<PageAuditResult | null>(null);

  return (
    <div className={cn('card', className)}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-3">
        <div>
          <h2 className="flex items-center gap-2 text-base">
            <MonitorCheck className="h-4 w-4 text-brand" aria-hidden="true" /> 07 / Audit this page
          </h2>
          <p className="mt-1 text-sm text-muted">
            Reads the computed styles of this page: contrast, line height and line length.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setResult(auditPage(document))}>
          <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Run audit
        </Button>
      </div>

      {result ? (
        <div className="p-5" role="status">
          <p className="text-sm text-ink">
            Checked {result.checked} elements ·{' '}
            <span className={result.failures ? 'text-danger' : 'text-success'}>
              {result.failures} fail
            </span>{' '}
            · {result.warnings} warning{result.warnings === 1 ? '' : 's'}
          </p>
          {result.issues.length > 0 ? (
            <ul className="mt-3 space-y-2">
              {result.issues.slice(0, 6).map((issue, index) => (
                <li
                  key={`${issue.element}-${issue.rule}-${index}`}
                  className="border-l-2 border-warning bg-surface-2 p-3 text-xs"
                >
                  <p className="font-semibold text-ink">
                    {issue.rule} · {issue.detail}
                  </p>
                  <p className="mt-0.5 break-words text-muted">{issue.element}</p>
                  <p className="mt-1 text-ink">{issue.fix}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 border-l-2 border-success bg-success/10 p-3 text-sm text-ink">
              No issues found in the elements audited. This is a smoke test, not a full WCAG audit.
            </p>
          )}
          <p className="mt-2 text-[0.7rem] text-muted">
            Line length is estimated from element width and font size. Automated checks catch
            roughly a third of accessibility problems — pair this with keyboard and screen-reader
            testing.
          </p>
        </div>
      ) : null}
      {!result ? (
        <div className="p-5">
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.1em] text-muted">
            No audit run yet · checks prose and controls on this page
          </p>
        </div>
      ) : null}
    </div>
  );
}
