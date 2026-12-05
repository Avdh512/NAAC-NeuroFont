import { ArrowRight, Lightbulb } from 'lucide-react';
import type { ReadabilitySuggestion } from '../core/readability';
import { cn } from '../lib/cn';

const TONE = {
  critical: 'border-danger',
  warn: 'border-warning',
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
      <div className="flex items-start gap-3 border-l-2 border-success py-2 pl-4">
        <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
        <p className="text-sm text-ink">
          Nothing to fix in this sample. Keep the sentences short and the words plain.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-5">
      {suggestions.map((suggestion, index) => (
        <li key={suggestion.id} className={cn('border-l-2 py-0.5 pl-4', TONE[suggestion.severity])}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-heading text-sm font-semibold text-ink">{suggestion.title}</p>
            <span className="font-mono text-[0.6rem] font-bold uppercase tracking-[0.14em] text-muted">
              {String(index + 1).padStart(2, '0')} · {SEVERITY_LABEL[suggestion.severity]}
            </span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">{suggestion.detail}</p>
          <p className="mt-2 flex items-start gap-2 text-sm text-ink">
            <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
            <span>{suggestion.fix}</span>
          </p>
        </li>
      ))}
    </ul>
  );
}
