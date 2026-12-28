import { ArrowDownRight, ArrowRight, Compass, ShieldCheck, Users } from 'lucide-react'

export function HeroSection() {
  return (
    <section
      id="top"
      className="relative pt-24 pb-12 sm:pt-28 sm:pb-16 lg:pt-32 lg:pb-20 px-4 sm:px-6 lg:px-8"
    >
      {/* Background subtle architectural grid */}
      <div
        className="pointer-events-none absolute inset-0 bg-nest-grid opacity-35 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,black,transparent)]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl">
        {/* Framed parallax hero canvas — adapts cleanly inside both light stone & dark obsidian themes */}
        <div
          className="parallax-media-wrapper hero-stage relative overflow-hidden rounded-[2rem] border shadow-2xl min-h-[580px] sm:min-h-[640px] lg:min-h-[700px] flex flex-col justify-between"
        >
          {/* Background artwork layer with native scroll-driven parallax */}
          <img
            src="./images/nest-hero.jpg"
            alt="Architectural woven timber and brushed teal nest lattice rising above misty mountain contour lines at dawn"
            className="parallax-media-layer pointer-events-none absolute inset-0 h-full w-full object-cover object-[72%_center] select-none"
            fetchPriority="high"
            decoding="async"
          />

          {/* Directional scrim for crisp text legibility across all screen widths */}
          <div className="hero-scrim pointer-events-none absolute inset-0" aria-hidden="true" />

          {/* Decorative geometric reticle SVG (drifts independently) */}
          <svg
            viewBox="0 0 360 360"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="hero-float pointer-events-none hidden lg:block absolute -right-12 -top-12 h-[340px] w-[340px] opacity-25 text-[#4fd1be]"
            aria-hidden="true"
          >
            <circle cx="180" cy="180" r="158" stroke="currentColor" strokeWidth="1" strokeDasharray="6 10" />
            <circle cx="180" cy="180" r="118" stroke="currentColor" strokeWidth="1" />
            <path d="M180 12V348M12 180H348" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.45" />
            <polygon
              points="180,76 270,128 270,232 180,284 90,232 90,128"
              stroke="#f5b041"
              strokeWidth="1.2"
              strokeOpacity="0.6"
            />
          </svg>

          {/* Top telemetry strip inside hero */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-6 pt-6 sm:px-10 sm:pt-8 lg:px-14">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#eef2ef] backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-[#4fd1be]" aria-hidden="true" />
              ATeamNest // Open Builder Community
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#c7d6d2]/85">
              ateamnest.com · Est. For Teams Who Learn &amp; Build
            </span>
          </div>

          {/* Core hero copy */}
          <div className="relative z-10 px-6 py-12 sm:px-10 sm:py-16 lg:px-14 max-w-3xl">
            <p className="hero-enter-1 font-mono text-xs sm:text-sm uppercase tracking-[0.2em] text-[#f5b041] mb-4">
              Learn what’s required. Build it together.
            </p>
            <h1 className="hero-enter-2 font-display text-4xl sm:text-5xl lg:text-7xl font-bold leading-[1.03] tracking-tight text-white">
              Any team can become the{' '}
              <span className="text-[#4fd1be]">A-Team</span>.
            </h1>

            {/* Exact founding tagline block */}
            <blockquote className="hero-enter-3 mt-6 border-l-2 border-[#f5b041] pl-5 text-base sm:text-lg lg:text-xl leading-relaxed text-[#e3ece9] max-w-2xl">
              “Any team <span className="text-white font-semibold">(A Team)</span> can be{' '}
              <span className="text-[#4fd1be] font-semibold">A Team</span>{' '}
              <span className="text-[#c7d6d2]">(number one team, as per defense terminology)</span>{' '}
              to achieve anything <span className="text-[#f5b041] font-semibold">(building a nest)</span>.”
            </blockquote>

            {/* CTAs */}
            <div className="hero-enter-4 mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#join"
                className="inline-flex items-center gap-2 rounded-full bg-[#4fd1be] px-6 py-3.5 text-sm font-bold text-[#071917] transition-transform hover:scale-[1.02] hover:bg-[#70e3d2]"
              >
                Start With a Squad
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#manifesto"
                className="inline-flex items-center gap-2 rounded-full border border-white/28 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                Read the Philosophy
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Bottom anchor bar inside hero */}
          <div className="relative z-10 border-t border-white/14 bg-black/28 backdrop-blur-sm px-6 py-4 sm:px-10 lg:px-14">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm text-[#dbe6e2]">
              <div className="flex items-center gap-2.5">
                <Users className="h-4 w-4 text-[#4fd1be] shrink-0" aria-hidden="true" />
                <span>Collaborative peer squads across every discipline</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Compass className="h-4 w-4 text-[#f5b041] shrink-0" aria-hidden="true" />
                <span>Mission-driven learning instead of aimless tutorials</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-[#4fd1be] shrink-0" aria-hidden="true" />
                <span>Shared playbooks that elevate every next team</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
