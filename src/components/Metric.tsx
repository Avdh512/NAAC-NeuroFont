import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

export function Metric({
  label,
  value,
  unit,
  hint,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  hint?: string;
}) {
  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <span className="stat-value tabular-nums">
        {value}
        {unit ? <span className="ml-1 text-xs font-normal text-muted">{unit}</span> : null}
      </span>
      {hint ? <span className="mt-0.5 block text-[0.7rem] text-muted">{hint}</span> : null}
    </div>
  );
}

export function MetricGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('grid grid-cols-2 gap-2 sm:grid-cols-3', className)}>{children}</div>;
}
