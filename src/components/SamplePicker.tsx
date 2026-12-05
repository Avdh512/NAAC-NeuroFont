import { SAMPLE_TEXTS, type SampleText } from '../core/sample-texts';
import { cn } from '../lib/cn';

export function SamplePicker({
  activeId,
  onSelect,
  languages,
  className,
}: {
  activeId?: string;
  onSelect: (sample: SampleText) => void;
  languages?: Array<'en' | 'hi'>;
  className?: string;
}) {
  const samples = languages
    ? SAMPLE_TEXTS.filter((sample) => languages.includes(sample.language))
    : SAMPLE_TEXTS;
  return (
    <div className={cn('flex flex-wrap gap-2', className)} role="group" aria-label="Sample texts">
      {samples.map((sample) => (
        <button
          key={sample.id}
          type="button"
          onClick={() => onSelect(sample)}
          aria-pressed={activeId === sample.id}
          className={cn('chip text-xs', activeId === sample.id && 'chip-active')}
        >
          <span className="h-2 w-2 rounded-full bg-brand" aria-hidden="true" />
          {sample.title}
          <span className="text-[0.65rem] font-normal uppercase tracking-wide text-muted">
            {sample.language}
          </span>
        </button>
      ))}
    </div>
  );
}
