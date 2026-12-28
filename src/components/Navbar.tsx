import { useEffect, useState } from 'react'
import { LogOut, Menu, ShieldCheck, X } from 'lucide-react'
import { BrandMark } from './BrandMark'
import { ThemeToggle } from './ThemeToggle'
import { useAuth } from '../context/AuthContext'

const NAV_LINKS = [
  { href: '#manifesto', label: 'Philosophy' },
  { href: '#process', label: 'How It Works' },
  { href: '#guilds', label: 'Squads' },
  { href: '#doctrine', label: 'Field Manual' },
  { href: '#blueprint', label: 'Blueprint' },
]

export function Navbar() {
  const { user, isEmailVerified, loading, openAuthModal, signOut } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const initial = (user?.email?.charAt(0) ?? 'A').toUpperCase()

  return (
    <header
      className={`site-header fixed inset-x-0 top-0 z-50 ${
        scrolled
          ? 'py-2.5 bg-surface-glass backdrop-blur-md border-b border-line shadow-sm'
          : 'py-4 bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="rounded-xl focus-visible:outline-offset-4 shrink-0"
          aria-label="ATeamNest home"
          onClick={() => setMobileOpen(false)}
        >
          <BrandMark className="h-9 w-9 sm:h-10 sm:w-10" showWordmark />
        </a>

        {/* Desktop navigation */}
        <nav
          className="hidden lg:flex items-center gap-1 rounded-full border border-line bg-surface-glass px-2 py-1.5 backdrop-blur-md"
          aria-label="Primary"
        >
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

        <div className="flex items-center gap-2">
          <ThemeToggle />

          {!loading && user ? (
            <div className="hidden sm:flex items-center gap-2">
              <a
                href="#join"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-surface-muted"
                title={user.email ?? 'Member profile'}
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-brand-ink">
                  {initial}
                </span>
                <span className="max-w-[120px] truncate">{user.email?.split('@')[0]}</span>
                {isEmailVerified && (
                  <ShieldCheck className="h-3.5 w-3.5 text-brand shrink-0" aria-label="Email verified" />
                )}
              </a>
              <button
                type="button"
                onClick={signOut}
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink-muted transition-colors hover:border-line-strong hover:bg-surface-muted hover:text-ink cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => openAuthModal('signin')}
                className="rounded-full border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-surface-muted cursor-pointer"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className="inline-flex items-center justify-center rounded-full bg-brand px-4 py-2 text-xs font-bold text-brand-ink transition-colors hover:bg-brand-hover cursor-pointer"
              >
                Register
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:bg-surface-muted cursor-pointer"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="lg:hidden mx-4 mt-3 rounded-2xl border border-line bg-surface p-3 shadow-xl"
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
            <li className="pt-2 border-t border-line mt-1 flex flex-col gap-2">
              {user ? (
                <>
                  <a
                    href="#join"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-xl border border-line bg-surface-muted/60 px-4 py-2.5 text-sm font-medium text-ink"
                  >
                    <span className="truncate">{user.email}</span>
                    {isEmailVerified && (
                      <ShieldCheck className="h-4 w-4 text-brand shrink-0" aria-label="Email verified" />
                    )}
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false)
                      void signOut()
                    }}
                    className="flex items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:bg-surface-muted cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false)
                      openAuthModal('signin')
                    }}
                    className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:bg-surface-muted cursor-pointer"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false)
                      openAuthModal('register')
                    }}
                    className="rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-brand-ink hover:bg-brand-hover cursor-pointer"
                  >
                    Register
                  </button>
                </div>
              )}
            </li>
          </ul>
        </nav>
      )}
    </header>
  )
}
