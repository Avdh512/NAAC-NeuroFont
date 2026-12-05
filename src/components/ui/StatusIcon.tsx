import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import type { CheckStatus } from '../../core/accessibility';
import { cn } from '../../lib/cn';

const CONFIG = {
  pass: { Icon: CheckCircle2, className: 'text-success', label: 'Pass' },
  warn: { Icon: AlertTriangle, className: 'text-warning', label: 'Warning' },
  fail: { Icon: XCircle, className: 'text-danger', label: 'Fail' },
  info: { Icon: Info, className: 'text-muted', label: 'Info' },
} as const;

export function StatusIcon({ status, className }: { status: CheckStatus; className?: string }) {
  const { Icon, className: tone } = CONFIG[status];
  return <Icon className={cn('h-5 w-5 shrink-0', tone, className)} aria-hidden="true" />;
}

export function StatusLabel({ status }: { status: CheckStatus }) {
  return <span className="text-xs font-semibold text-muted">{CONFIG[status].label}</span>;
}
