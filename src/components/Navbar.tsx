import { LayoutGrid, LogOut, PanelLeft, ShieldCheck, Users } from 'lucide-react'
import { BrandMark } from './BrandMark'
import { ThemeToggle } from './ThemeToggle'
import { useAuth } from '../context/AuthContext'

export type WorkspaceView = 'boards' | 'admin'

interface NavbarProps {
  onToggleSidebar: () => void
  sidebarOpen: boolean
  activeView: WorkspaceView
  onSelectView: (view: WorkspaceView) => void
}

export function Navbar({
  onToggleSidebar,
  sidebarOpen,
  activeView,
  onSelectView,
}: NavbarProps) {
  const { user, isEmailVerified, isAdmin, signOut } = useAuth()
  const initial = (user?.email?.charAt(0) ?? 'A').toUpperCase()

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-line bg-surface-glass px-4 sm:px-6 backdrop-blur-md">
      <div className="flex items-center gap-3 min-w-0">
        {activeView === 'boards' && (
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-expanded={sidebarOpen}
            aria-label={sidebarOpen ? 'Hide boards sidebar' : 'Show boards sidebar'}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink-muted transition-colors hover:border-line-strong hover:bg-surface-muted hover:text-ink cursor-pointer"
          >
            <PanelLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        <BrandMark className="h-8 w-8 shrink-0" showWordmark />

        {isAdmin && (
          <nav
            aria-label="Workspace views"
            className="ml-2 inline-flex items-center gap-1 rounded-full border border-line bg-surface-muted/70 p-1"
          >
            <button
              type="button"
              aria-pressed={activeView === 'boards'}
              onClick={() => onSelectView('boards')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                activeView === 'boards'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Boards</span>
            </button>
            <button
              type="button"
              aria-pressed={activeView === 'admin'}
              onClick={() => onSelectView('admin')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                activeView === 'admin'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Admin Users</span>
            </button>
          </nav>
        )}
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle />

        {user && (
          <>
            <div
              className="hidden sm:inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink"
              title={user.email ?? 'Member account'}
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-brand-ink">
                {initial}
              </span>
              <span className="max-w-[140px] truncate">{user.email?.split('@')[0]}</span>
              {isEmailVerified && (
                <ShieldCheck className="h-3.5 w-3.5 text-brand shrink-0" aria-label="Email verified" />
              )}
            </div>
            <button
              type="button"
              onClick={signOut}
              aria-label="Sign out"
              title="Sign out"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-semibold text-ink-muted transition-colors hover:border-line-strong hover:bg-surface-muted hover:text-ink cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </>
        )}
      </div>
    </header>
  )
}
