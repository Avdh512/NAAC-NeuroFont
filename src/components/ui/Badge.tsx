import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger';

const TONES: Record<BadgeTone, string> = {
  neutral: 'bg-surface-2 text-ink border-line',
  brand: 'border-brand/40 bg-brand/10 text-ink',
  success: 'border-success/40 bg-success/10 text-ink',
  warning: 'border-warning/40 bg-warning/10 text-ink',
  danger: 'border-danger/40 bg-danger/10 text-ink',
};

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return <span className={cn('badge', TONES[tone], className)}>{children}</span>;
}
