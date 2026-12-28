import { BookOpen, Compass, Layers, Rocket } from 'lucide-react'
import { OPERATING_LOOP } from '../data/siteContent'

const STAGE_ICONS = [Compass, BookOpen, Rocket, Layers]

export function ProcessSection() {
  return (
    <section
      id="process"
      className="parallax-section relative py-20 sm:py-28 lg:py-32 px-4 sm:px-6 lg:px-8 overflow-x-clip"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left sticky intro column */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 reveal-on-scroll">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-amber mb-3">
              02 // The Operating Loop
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-ink leading-[1.08]">
              How an ordinary squad levels up into an{' '}
              <span className="text-brand">A-Team</span>.
            </h2>
            <p className="mt-5 text-base sm:text-lg text-ink-muted leading-relaxed">
              Inspired by high-reliability team loops, every ATeamNest cohort repeats four
              disciplined steps — keeping learning anchored to action and action anchored to
              reflection.
            </p>

            {/* Compact visual loop diagram */}
            <div className="mt-8 rounded-2xl border border-line bg-surface-muted/70 p-5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-semibold">
                {OPERATING_LOOP.map((s, idx) => (
                  <span key={s.step} className="inline-flex items-center gap-2">
                    <span className="rounded-md bg-surface px-2.5 py-1 border border-line text-ink">
                      {s.step} {s.phase}
                    </span>
                    {idx < OPERATING_LOOP.length - 1 && (
                      <span className="text-brand" aria-hidden="true">→</span>
                    )}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-xs text-ink-muted">
                Every completed cycle feeds playbooks directly back into Stage 01 for the next team.
              </p>
            </div>
          </div>

          {/* Right stacked stage cards */}
          <div className="lg:col-span-7 space-y-6">
            {OPERATING_LOOP.map((stage, idx) => {
              const Icon = STAGE_ICONS[idx]
              return (
                <article
                  key={stage.step}
                  className="reveal-on-scroll rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-sm transition-colors hover:border-line-strong"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand shrink-0">
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <div>
                        <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-amber">
                          Phase {stage.step} · {stage.phase}
                        </span>
                        <h3 className="mt-1 text-xl sm:text-2xl font-bold text-ink">
                          {stage.title}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <p className="mt-5 text-sm sm:text-base text-ink-muted leading-relaxed">
                    {stage.summary}
                  </p>

                  <div className="mt-5 pt-4 border-t border-line flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <span className="font-mono uppercase tracking-[0.14em] text-ink-subtle">
                      Artifact Produced
                    </span>
                    <span className="font-semibold text-ink">
                      {stage.deliverable}
                    </span>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
