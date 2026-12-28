export function StudioParallaxBanner() {
  return (
    <section
      aria-label="Community mission interlude"
      className="relative py-8 sm:py-12 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <div className="parallax-media-wrapper reveal-scale relative overflow-hidden rounded-[2rem] border border-line min-h-[420px] sm:min-h-[480px] flex items-center justify-center">
          <img
            src="./images/nest-studio.jpg"
            alt="Overhead isometric view of an interconnected hexagonal woven-timber collaborative workshop where teams gather around drafting tables and blueprints"
            className="parallax-media-layer pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
            loading="lazy"
            decoding="async"
          />
          <div className="studio-scrim pointer-events-none absolute inset-0" aria-hidden="true" />

          <div className="relative z-10 max-w-3xl px-6 py-16 sm:px-12 text-center">
            <span className="inline-block rounded-full border border-white/25 bg-black/30 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#f5b041] backdrop-blur-sm">
              Built Twig by Twig
            </span>
            <h2 className="mt-6 font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight text-white">
              “A single twig snaps easily. Woven together, it holds through any storm.”
            </h2>
            <p className="mt-5 text-base sm:text-lg text-[#e1ebe7] max-w-2xl mx-auto leading-relaxed">
              ATeamNest isn’t a passive course catalog or a noisy chat server. It’s a working
              workshop where small squads gather around real goals, master what they need,
              and ship together.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
