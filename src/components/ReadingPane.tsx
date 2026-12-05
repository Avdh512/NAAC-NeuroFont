import { useMemo } from 'react';
import { cn } from '../lib/cn';
import { presetToStyle, type ReadingPreset } from '../core/typography';

export function ReadingPane({
  preset,
  text,
  label,
  sublabel,
  lang = 'en',
  className,
  headingLevel = 'h2',
}: {
  preset: ReadingPreset;
  text: string;
  label: string;
  sublabel?: string;
  lang?: string;
  className?: string;
  headingLevel?: 'h2' | 'h3';
}) {
  const paragraphs = useMemo(
    () =>
      text
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean),
    [text],
  );
  const Heading = headingLevel;

  return (
    <section
      aria-label={label}
      className={cn('overflow-hidden rounded-lg border border-line', className)}
      style={{ ...presetToStyle(preset), backgroundColor: 'var(--nf-paper)' }}
    >
      <div className="nf-tint">
        <div
          className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b px-4 py-2.5"
          style={{ borderColor: 'color-mix(in srgb, var(--nf-ink) 18%, transparent)' }}
        >
          <Heading
            className="text-xs font-bold uppercase tracking-[0.14em]"
            style={{ color: 'var(--nf-ink)', opacity: 0.75 }}
          >
            {label}
          </Heading>
          {sublabel ? (
            <p className="text-[0.7rem]" style={{ color: 'var(--nf-ink)', opacity: 0.7 }}>
              {sublabel}
            </p>
          ) : null}
        </div>
        <div className="min-h-[13rem] p-4 sm:p-6">
          {paragraphs.length > 0 ? (
            <div className="nf-reading" lang={lang}>
              {paragraphs.map((paragraph, index) => (
                <p key={`${index}-${paragraph.slice(0, 12)}`} className="whitespace-pre-line">
                  {paragraph}
                </p>
              ))}
            </div>
          ) : (
            <p className="text-sm" style={{ color: 'var(--nf-ink)', opacity: 0.6 }}>
              Your text will appear here.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
