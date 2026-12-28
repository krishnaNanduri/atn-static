import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { BrandMark } from './BrandMark'
import { ThemeToggle } from './ThemeToggle'

const NAV_LINKS = [
  { href: '#manifesto', label: 'Philosophy' },
  { href: '#process', label: 'How It Works' },
  { href: '#guilds', label: 'Squads' },
  { href: '#doctrine', label: 'Field Manual' },
  { href: '#blueprint', label: 'Blueprint' },
]

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`site-header fixed inset-x-0 top-0 z-50 ${
        scrolled
          ? 'py-2.5 bg-surface-glass backdrop-blur-md border-b border-line shadow-sm'
          : 'py-4 bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="rounded-xl focus-visible:outline-offset-4"
          aria-label="ATeamNest home"
          onClick={() => setMobileOpen(false)}
        >
          <BrandMark className="h-9 w-9 sm:h-10 sm:w-10" showWordmark />
        </a>

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center gap-1 rounded-full border border-line bg-surface-glass px-2 py-1.5 backdrop-blur-md" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-1.5 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <a
            href="#join"
            className="hidden sm:inline-flex items-center justify-center rounded-full bg-brand px-4 py-2 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-hover"
          >
            Join the Nest
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:bg-surface-muted cursor-pointer"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="md:hidden mx-4 mt-3 rounded-2xl border border-line bg-surface p-3 shadow-xl"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-4 py-2.5 text-sm font-medium text-ink hover:bg-surface-muted transition-colors"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li className="pt-2 border-t border-line mt-1">
              <a
                href="#join"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-brand-ink hover:bg-brand-hover transition-colors"
              >
                Join the Nest
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  )
}
