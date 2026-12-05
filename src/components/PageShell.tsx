import type { ReactNode } from 'react';

export function PageShell({
  eyebrow,
  title,
  description,
  actions,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="container-nf pb-10 pt-10 sm:pt-14">
      <header className="grid gap-6 border-b border-line pb-8 lg:grid-cols-[1fr,auto] lg:items-end">
        <div className="max-w-4xl animate-fade-up">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-3 text-4xl leading-[0.98] sm:text-5xl lg:text-6xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            {description}
          </p>
        </div>
        {actions ? (
          <div className="flex flex-wrap items-center gap-2 lg:max-w-[22rem] lg:justify-end">
            {actions}
          </div>
        ) : null}
      </header>
      <div className="mt-8">{children}</div>
    </div>
  );
}
