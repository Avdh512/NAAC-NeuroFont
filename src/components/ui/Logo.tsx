export function Logo({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} role="img" aria-label="NeuroFont">
      <rect x="2" y="2" width="44" height="44" rx="13" className="fill-brand" />
      <path
        d="M15 33.5V14.5L33 33.5V14.5"
        fill="none"
        stroke="rgb(var(--c-brand-ink))"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="37.5" cy="10.5" r="3" fill="rgb(var(--c-brand-ink))" opacity="0.7" />
    </svg>
  );
}
