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
    <div className="container-nf pb-8 pt-10 sm:pt-14">
      <header className="max-w-3xl animate-fade-up">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-2 text-3xl sm:text-4xl">{title}</h1>
        <p className="mt-3 text-base leading-relaxed text-muted sm:text-lg">{description}</p>
        {actions ? <div className="mt-5 flex flex-wrap items-center gap-3">{actions}</div> : null}
      </header>
      <div className="mt-8">{children}</div>
    </div>
  );
}
