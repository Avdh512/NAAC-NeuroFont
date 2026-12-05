import { ArrowRight, Lightbulb } from 'lucide-react';
import type { ReadabilitySuggestion } from '../core/readability';
import { cn } from '../lib/cn';

const TONE = {
  critical: 'border-danger/40',
  warn: 'border-warning/40',
  info: 'border-line',
} as const;

const SEVERITY_LABEL = {
  critical: 'Fix first',
  warn: 'Worth a look',
  info: 'Optional',
} as const;

export function SuggestionList({ suggestions }: { suggestions: ReadabilitySuggestion[] }) {
  if (suggestions.length === 0) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-success/40 bg-success/10 p-4">
        <Lightbulb className="h-5 w-5 shrink-0 text-success" aria-hidden="true" />
        <p className="text-sm text-ink">
          Nothing to fix in this sample. Keep the sentences short and the words plain.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {suggestions.map((suggestion) => (
        <li
          key={suggestion.id}
          className={cn('rounded-lg border bg-surface p-4', TONE[suggestion.severity])}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-muted">
              {SEVERITY_LABEL[suggestion.severity]}
            </span>
          </div>
          <p className="mt-1 font-display text-sm font-semibold text-ink">{suggestion.title}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">{suggestion.detail}</p>
          <p className="mt-2 flex items-start gap-2 text-sm text-ink">
            <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
            <span>{suggestion.fix}</span>
          </p>
        </li>
      ))}
    </ul>
  );
}
