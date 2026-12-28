interface BrandMarkProps {
  className?: string
  showWordmark?: boolean
}

export function BrandMark({ className = 'w-9 h-9', showWordmark = false }: BrandMarkProps) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="16" fill="var(--brand)" />
        <path
          d="M32 10L51 21V43L32 54L13 43V21L32 10Z"
          stroke="var(--brand-ink)"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeOpacity="0.38"
        />
        <path
          d="M20.5 44.5L32 17.5L43.5 44.5"
          stroke="var(--brand-ink)"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24 36.2C28.8 32.8 35.2 32.8 40 36.2"
          stroke="var(--amber)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M19.5 44.5C27 39.8 37 39.8 44.5 44.5"
          stroke="var(--brand-ink)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeOpacity="0.82"
        />
      </svg>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-lg font-bold tracking-tight text-ink">
            ATeam<span className="text-brand">Nest</span>
          </span>
          <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-ink-subtle mt-0.5">
            ateamnest.com
          </span>
        </span>
      )}
    </span>
  )
}
