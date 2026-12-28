import { useState } from 'react'
import { Check, Copy, Layers3 } from 'lucide-react'
import { MISSION_TYPES, SQUAD_SIZES } from '../data/siteContent'

export function BlueprintBuilder() {
  const [missionId, setMissionId] = useState<(typeof MISSION_TYPES)[number]['id']>('product')
  const [sizeId, setSizeId] = useState<(typeof SQUAD_SIZES)[number]['id']>('pod')
  const [copied, setCopied] = useState(false)

  const mission = MISSION_TYPES.find((m) => m.id === missionId) ?? MISSION_TYPES[0]
  const size = SQUAD_SIZES.find((s) => s.id === sizeId) ?? SQUAD_SIZES[1]

  const charterText = [
    `ATeamNest Squad Blueprint`,
    `Mission: ${mission.label}`,
    `Formation: ${size.label}`,
    `Arc: ${mission.focus}`,
    `Core Skills to Learn Together: ${mission.skills.join(', ')}`,
    `Operating Rhythm: ${mission.ritual}`,
    `Coordination Note: ${size.rhythm}`,
    `Motto: Any team (A Team) can be A-Team to build a nest.`,
  ].join('\n')

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(charterText)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section
      id="blueprint"
      className="parallax-section relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-surface-muted/55 border-y border-line overflow-x-clip"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Controls */}
          <div className="lg:col-span-5 reveal-on-scroll">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-amber mb-3">
              05 // Interactive Planner
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-ink leading-[1.1]">
              Draft your first <span className="text-brand">squad charter</span>.
            </h2>
            <p className="mt-4 text-base text-ink-muted leading-relaxed">
              Test how a group turns an idea into an organized A-Team loop. Pick a goal and
              squad size to generate a ready-to-share kickoff blueprint.
            </p>

            <div className="mt-8 space-y-6">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ink-subtle mb-3">
                  1. What are you building?
                </p>
                <div className="flex flex-col gap-2">
                  {MISSION_TYPES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={m.id === missionId}
                      onClick={() => setMissionId(m.id)}
                      className={`rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition-colors cursor-pointer ${
                        m.id === missionId
                          ? 'border-brand bg-brand text-brand-ink'
                          : 'border-line bg-surface text-ink hover:border-line-strong'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ink-subtle mb-3">
                  2. Squad Formation Size
                </p>
                <div className="flex flex-col gap-2">
                  {SQUAD_SIZES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={s.id === sizeId}
                      onClick={() => setSizeId(s.id)}
                      className={`rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition-colors cursor-pointer ${
                        s.id === sizeId
                          ? 'border-brand bg-brand text-brand-ink'
                          : 'border-line bg-surface text-ink hover:border-line-strong'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Generated Blueprint Card */}
          <div className="lg:col-span-7 reveal-on-scroll">
            <div className="rounded-3xl border border-line bg-surface shadow-lg overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface-muted/70 px-6 py-4">
                <div className="flex items-center gap-2.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ink">
                  <Layers3 className="h-4 w-4 text-brand" aria-hidden="true" />
                  Live Mission Blueprint
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-surface-muted cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy Charter
                    </>
                  )}
                </button>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber">
                      {size.label}
                    </p>
                    <h3 className="mt-1 text-2xl sm:text-3xl font-bold text-ink">
                      {mission.label}
                    </h3>
                  </div>
                  <span className="rounded-full border border-brand/30 bg-brand-soft px-3.5 py-1 font-mono text-xs font-semibold text-brand">
                    Status: Ready to Scout
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-line bg-canvas p-4">
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-subtle">
                      Execution Arc
                    </p>
                    <p className="mt-2 text-sm font-semibold text-ink">{mission.focus}</p>
                  </div>
                  <div className="rounded-2xl border border-line bg-canvas p-4">
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-subtle">
                      Recommended Cadence
                    </p>
                    <p className="mt-2 text-sm font-semibold text-ink">{mission.ritual}</p>
                  </div>
                </div>

                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-subtle mb-3">
                    Required Skills to Learn Together
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {mission.skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface-muted px-3.5 py-2 text-sm font-medium text-ink"
                      >
                        <span className="h-2 w-2 rounded-full bg-brand" aria-hidden="true" />
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border-t border-line pt-5">
                  <p className="text-sm text-ink-muted leading-relaxed">
                    <strong className="text-ink">Coordination Note:</strong> {size.rhythm}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
