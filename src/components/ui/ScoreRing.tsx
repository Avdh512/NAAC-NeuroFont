import { cn } from '../../lib/cn';

export function ScoreRing({
  score,
  band,
  caption,
  size = 132,
}: {
  score: number | null;
  band: 'good' | 'fair' | 'hard' | 'muted';
  caption: string;
  size?: number;
}) {
  const clamped = Math.max(0, Math.min(100, score ?? 0));
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const stroke =
    band === 'good'
      ? 'stroke-success'
      : band === 'fair'
        ? 'stroke-warning'
        : band === 'hard'
          ? 'stroke-danger'
          : 'stroke-line';

  return (
    <div className="flex items-center gap-4">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          viewBox="0 0 120 120"
          className="h-full w-full -rotate-90"
          role="img"
          aria-label={`${caption}: ${score ?? 'not scored'} out of 100`}
        >
          <circle cx="60" cy="60" r={radius} className="fill-none stroke-line" strokeWidth="10" />
          <circle
            cx="60"
            cy="60"
            r={radius}
            className={cn('fill-none transition-[stroke-dashoffset] duration-500', stroke)}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={score === null ? circumference : offset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-3xl font-semibold leading-none text-ink">
            {score ?? '–'}
          </span>
          <span className="mt-1 text-[0.65rem] font-bold uppercase tracking-widest text-muted">
            / 100
          </span>
        </div>
      </div>
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-muted">{caption}</p>
        <p className="mt-1 max-w-[16rem] text-sm text-ink">
          {score === null
            ? 'Add text to get a score.'
            : band === 'good'
              ? 'Comfortable for most readers.'
              : band === 'fair'
                ? 'Readable, but some sentences need work.'
                : band === 'hard'
                  ? 'Heavy going for a general audience.'
                  : 'Not scored yet.'}
        </p>
      </div>
    </div>
  );
}
