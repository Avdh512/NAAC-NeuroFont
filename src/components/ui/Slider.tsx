import { cn } from '../../lib/cn';

export interface SliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  format?: (value: number) => string;
  hint?: string;
  disabled?: boolean;
  className?: string;
}

export function Slider({
  id,
  label,
  value,
  min,
  max,
  step,
  onChange,
  format = (n) => String(n),
  hint,
  disabled,
  className,
}: SliderProps) {
  return (
    <div className={cn('w-full', className)}>
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          {label}
        </label>
        <output htmlFor={id} className="font-mono text-xs font-semibold text-muted">
          {format(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={format(value)}
        aria-describedby={hint ? `${id}-hint` : undefined}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full"
      />
      {hint ? (
        <p id={`${id}-hint`} className="hint mt-0.5">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
