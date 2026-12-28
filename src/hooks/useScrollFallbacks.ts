import { useEffect } from 'react'

/**
 * Progressive-enhancement fallback for browsers that do not yet support
 * native CSS Scroll-Driven Animations (animation-timeline: scroll() / view()).
 * Automatically no-ops when native CSS support is present or reduced motion is requested.
 */
export function useScrollFallbacks() {
  useEffect(() => {
    const prefersMotion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches
    if (!prefersMotion) return

    const supportsScroll = CSS.supports('animation-timeline', 'scroll()')
    const supportsView = CSS.supports('(animation-timeline: view()) and (animation-range: entry)')

    const cleanups: Array<() => void> = []

    // 1. Scroll progress bar fallback
    if (!supportsScroll) {
      const bar = document.querySelector<HTMLElement>('.scroll-progress-bar')
      if (bar) {
        let ticking = false
        const updateBar = () => {
          const scrollable = document.documentElement.scrollHeight - window.innerHeight
          const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0
          bar.style.transform = `scaleX(${progress})`
          ticking = false
        }
        const onScroll = () => {
          if (!ticking) {
            window.requestAnimationFrame(updateBar)
            ticking = true
          }
        }
        window.addEventListener('scroll', onScroll, { passive: true })
        updateBar()
        cleanups.push(() => window.removeEventListener('scroll', onScroll))
      }
    }

    // 2. Parallax layers fallback via IntersectionObserver + passive scroll
    if (!supportsView) {
      const wrappers = Array.from(document.querySelectorAll<HTMLElement>('.parallax-media-wrapper, .parallax-section'))
      const active = new Set<HTMLElement>()
      let ticking = false

      const updateParallax = () => {
        const vh = window.innerHeight
        active.forEach((wrapper) => {
          const rect = wrapper.getBoundingClientRect()
          const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)))

          wrapper.querySelectorAll<HTMLElement>('.parallax-media-layer').forEach((layer) => {
            const y = -9 + progress * 18
            layer.style.transform = `translateY(${y}%) scale(1.16)`
          })

          wrapper.querySelectorAll<HTMLElement>('.parallax-drift').forEach((layer) => {
            const from = parseFloat(getComputedStyle(layer).getPropertyValue('--parallax-from')) || 44
            const to = parseFloat(getComputedStyle(layer).getPropertyValue('--parallax-to')) || -44
            const y = from + (to - from) * progress
            layer.style.transform = `translateY(${y}px)`
          })

          wrapper.querySelectorAll<HTMLElement>('.parallax-ring').forEach((layer) => {
            const y = 36 - progress * 78
            const deg = -14 + progress * 30
            layer.style.transform = `translateY(${y}px) rotate(${deg}deg)`
          })
        })
        ticking = false
      }

      const onScroll = () => {
        if (!ticking && active.size > 0) {
          window.requestAnimationFrame(updateParallax)
          ticking = true
        }
      }

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const el = entry.target as HTMLElement
            if (entry.isIntersecting) active.add(el)
            else active.delete(el)
          })
          onScroll()
        },
        { threshold: 0 },
      )

      wrappers.forEach((w) => observer.observe(w))
      window.addEventListener('scroll', onScroll, { passive: true })

      // Reveal fallback for cards/headings
      const reveals = document.querySelectorAll<HTMLElement>('.reveal-on-scroll, .reveal-scale')
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const el = entry.target as HTMLElement
              el.style.transition = 'opacity 0.6s ease, transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)'
              el.style.opacity = '1'
              el.style.transform = 'none'
              revealObserver.unobserve(el)
            }
          })
        },
        { threshold: 0.12 },
      )

      reveals.forEach((el) => {
        el.style.opacity = '0'
        el.style.transform = el.classList.contains('reveal-scale') ? 'scale(0.95)' : 'translateY(24px)'
        revealObserver.observe(el)
      })

      cleanups.push(() => {
        observer.disconnect()
        revealObserver.disconnect()
        window.removeEventListener('scroll', onScroll)
      })
    }

    return () => cleanups.forEach((fn) => fn())
  }, [])
}
