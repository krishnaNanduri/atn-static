import { Check } from 'lucide-react'
import { TAGLINE_PILLARS } from '../data/siteContent'

export function ManifestoSection() {
  return (
    <section
      id="manifesto"
      className="parallax-section relative py-20 sm:py-28 lg:py-32 px-4 sm:px-6 lg:px-8 overflow-x-clip"
    >
      {/* Floating geometric parallax ring behind section */}
      <svg
        viewBox="0 0 420 420"
        fill="none"
        className="parallax-ring pointer-events-none absolute -left-32 top-24 h-[400px] w-[400px] opacity-[0.14] text-brand"
        aria-hidden="true"
      >
        <polygon
          points="210,18 376,114 376,306 210,402 44,306 44,114"
          stroke="currentColor"
          strokeWidth="2"
        />
        <polygon
          points="210,68 332,139 332,281 210,352 88,281 88,139"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="6 8"
        />
        <circle cx="210" cy="210" r="88" stroke="var(--amber)" strokeWidth="1.5" />
      </svg>

      <div className="relative mx-auto max-w-7xl">
        {/* Section header */}
        <div className="reveal-on-scroll max-w-3xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-amber mb-3">
            01 // Decoding the Name
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-ink leading-[1.08]">
            Three simple truths behind{' '}
            <span className="text-brand">ATeamNest</span>.
          </h2>
          <p className="mt-5 text-base sm:text-lg text-ink-muted leading-relaxed">
            Great outcomes rarely belong to lone geniuses. They are engineered by ordinary
            teams who commit to learning what matters, operating with clarity, and
            building something sturdy enough to last.
          </p>
        </div>

        {/* Staggered parallax pillar cards */}
        <div className="mt-14 lg:mt-20 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-start">
          {TAGLINE_PILLARS.map((pillar, index) => (
            <article
              key={pillar.code}
              className={`parallax-drift parallax-card-col group relative rounded-3xl border border-line bg-surface p-7 sm:p-8 shadow-sm transition-colors hover:border-line-strong ${
                index === 1 ? 'lg:mt-6' : index === 2 ? 'lg:mt-12' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
                  {pillar.code}
                </span>
                <span className="rounded-full border border-amber-border bg-amber-soft px-3 py-1 font-mono text-[11px] font-semibold text-amber">
                  {pillar.gloss}
                </span>
              </div>

              <h3 className="mt-6 text-3xl sm:text-4xl font-bold text-ink tracking-tight">
                {pillar.term}
              </h3>
              <p className="mt-2 text-base font-semibold text-brand">
                {pillar.headline}
              </p>
              <p className="mt-4 text-sm sm:text-base text-ink-muted leading-relaxed">
                {pillar.description}
              </p>

              <ul className="mt-6 pt-5 border-t border-line space-y-2.5">
                {pillar.principles.map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-ink">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
