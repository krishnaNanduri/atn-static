import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { FIELD_MANUAL_TENETS } from '../data/siteContent'

export function FieldManualSection() {
  const [selectedId, setSelectedId] = useState(FIELD_MANUAL_TENETS[0].id)
  const active = FIELD_MANUAL_TENETS.find((t) => t.id === selectedId) ?? FIELD_MANUAL_TENETS[0]

  return (
    <section
      id="doctrine"
      className="relative py-20 sm:py-28 lg:py-32 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl reveal-on-scroll">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-amber mb-3">
            04 // Field Manual
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-ink leading-[1.08]">
            Simple habits that make teams <span className="text-brand">extraordinary</span>.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-ink-muted leading-relaxed">
            In high-stakes environments, teams do not rise to the occasion — they fall back
            on the clarity of their habits. These four tenets guide how every nest operates.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Interactive tenet selector list */}
          <div
            className="lg:col-span-5 flex flex-col gap-3"
            role="tablist"
            aria-label="Field manual tenets"
          >
            {FIELD_MANUAL_TENETS.map((tenet) => {
              const isSelected = tenet.id === active.id
              return (
                <button
                  key={tenet.id}
                  id={`tab-${tenet.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`panel-${tenet.id}`}
                  onClick={() => setSelectedId(tenet.id)}
                  className={`group flex w-full items-center justify-between gap-4 rounded-2xl border p-5 text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-brand bg-brand-soft shadow-sm'
                      : 'border-line bg-surface hover:border-line-strong hover:bg-surface-muted/60'
                  }`}
                >
                  <div>
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-amber">
                      Tenet {tenet.index}
                    </span>
                    <p className="mt-1 font-display text-lg font-bold text-ink">
                      {tenet.title}
                    </p>
                  </div>
                  <ChevronRight
                    className={`h-5 w-5 shrink-0 transition-transform ${
                      isSelected ? 'text-brand translate-x-0.5' : 'text-ink-subtle group-hover:translate-x-0.5'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              )
            })}
          </div>

          {/* Active tenet detail card */}
          <div
            id={`panel-${active.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${active.id}`}
            className="lg:col-span-7 flex flex-col justify-between rounded-3xl border border-line bg-surface p-8 sm:p-10 shadow-sm relative overflow-hidden"
          >
            <div
              className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-brand-soft blur-2xl"
              aria-hidden="true"
            />
            <div className="relative">
              <span className="inline-flex items-center rounded-full border border-amber-border bg-amber-soft px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-amber">
                Doctrine // {active.index}
              </span>
              <h3 className="mt-6 text-2xl sm:text-3xl font-bold text-ink">
                {active.title}
              </h3>
              <p className="mt-3 text-lg font-semibold text-brand">
                “{active.doctrine}”
              </p>
              <p className="mt-5 text-base leading-relaxed text-ink-muted">
                {active.practice}
              </p>
            </div>

            <div className="relative mt-8 rounded-2xl border border-line bg-surface-muted/80 p-5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle mb-2">
                In Practice
              </p>
              <p className="text-sm sm:text-base font-medium text-ink leading-relaxed">
                {active.example}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
