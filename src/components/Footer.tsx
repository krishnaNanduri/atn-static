import { ArrowUpRight } from 'lucide-react'
import { BrandMark } from './BrandMark'

const FOOTER_LINKS = [
  { href: '#manifesto', label: 'Philosophy' },
  { href: '#process', label: 'How It Works' },
  { href: '#guilds', label: 'Squads' },
  { href: '#doctrine', label: 'Field Manual' },
  { href: '#blueprint', label: 'Blueprint' },
  { href: '#join', label: 'Join' },
]

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface-muted/45 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="max-w-md">
            <a href="#top" aria-label="Back to top">
              <BrandMark className="h-9 w-9" showWordmark />
            </a>
            <p className="mt-4 text-sm text-ink-muted leading-relaxed">
              Any team (A Team) can be A-Team (number one team, in defense terminology)
              to achieve anything (building a nest).
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-ink-muted">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-ink"
              >
                {link.label}
              </a>
            ))}
            <a
              href="https://github.com/krishnaNanduri/atn-static"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-brand font-semibold hover:text-brand-hover transition-colors"
            >
              GitHub
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </nav>
        </div>

        <div className="mt-10 pt-6 border-t border-line flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-ink-subtle">
          <p>© {new Date().getFullYear()} ATeamNest · ateamnest.com. All rights reserved.</p>
          <p className="font-mono uppercase tracking-[0.14em]">
            Static build · Hosted on GitHub Pages
          </p>
        </div>
      </div>
    </footer>
  )
}
