import { useState } from 'react'
import { Calendar, Code2, Compass, FileText, Palette, Sparkles, Users } from 'lucide-react'
import { GUILD_TRACKS, type GuildTrack } from '../data/siteContent'

const FILTERS: Array<'All' | GuildTrack['category']> = ['All', 'Build', 'Knowledge', 'Strategy']

const ICON_MAP: Record<string, typeof Code2> = {
  systems: Code2,
  'ai-research': Sparkles,
  'product-design': Palette,
  strategy: Compass,
  'open-source': FileText,
  storytelling: Users,
}

export function GuildsSection() {
  const [activeFilter, setActiveFilter] = useState<'All' | GuildTrack['category']>('All')

  const visibleTracks =
    activeFilter === 'All'
      ? GUILD_TRACKS
      : GUILD_TRACKS.filter((track) => track.category === activeFilter)

  return (
    <section
      id="guilds"
      className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-surface-muted/55 border-y border-line"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 reveal-on-scroll">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-amber mb-3">
              03 // Learning Squads
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-ink leading-[1.08]">
              Pick a track. Join a small <span className="text-brand">working crew</span>.
            </h2>
            <p className="mt-4 text-base text-ink-muted leading-relaxed">
              Every guild blends structured study with hands-on shipping — so you leave
              with real teammates and proof of work, not just finished videos.
            </p>
          </div>

          {/* Filter pills */}
          <div
            className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-line bg-surface p-1.5"
            role="group"
            aria-label="Filter squads by focus area"
          >
            {FILTERS.map((filter) => {
              const selected = activeFilter === filter
              return (
                <button
                  key={filter}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveFilter(filter)}
                  className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'bg-brand text-brand-ink'
                      : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
                  }`}
                >
                  {filter}
                </button>
              )
            })}
          </div>
        </div>

        {/* Track grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleTracks.map((track) => {
            const Icon = ICON_MAP[track.id] ?? Code2
            return (
              <article
                key={track.id}
                className="flex flex-col justify-between rounded-3xl border border-line bg-surface p-7 shadow-sm transition-all hover:border-line-strong hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
                      {track.code} · {track.category}
                    </span>
                  </div>

                  <h3 className="mt-6 text-xl font-bold text-ink">{track.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">{track.summary}</p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {track.focusAreas.map((area) => (
                      <span
                        key={area}
                        className="rounded-lg border border-line bg-surface-muted px-2.5 py-1 text-xs font-medium text-ink"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-line flex items-center gap-2 text-xs font-mono text-ink-subtle">
                  <Calendar className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                  <span>{track.cadence}</span>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
