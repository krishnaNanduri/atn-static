import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

type Scheme = 'light' | 'dark' | 'light dark'

const STORAGE_KEY = 'color-scheme'

function readMetaScheme(): Scheme {
  if (typeof document === 'undefined') return 'light dark'
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')
  const value = meta?.content
  if (value === 'light' || value === 'dark') return value
  return 'light dark'
}

function writeMetaScheme(scheme: Scheme) {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')
  if (meta) meta.content = scheme
}

function getSystemScheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeToggle() {
  const [rendered, setRendered] = useState<'light' | 'dark'>(() => {
    const meta = readMetaScheme()
    return meta === 'light dark' ? getSystemScheme() : meta
  })

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

    const syncFromState = () => {
      const meta = readMetaScheme()
      setRendered(meta === 'light dark' ? (mediaQuery.matches ? 'dark' : 'light') : meta)
    }

    const handleSystemChange = () => {
      // Do NOT retroactively remove stored value when system matches it;
      // only update rendered label/state when following system.
      syncFromState()
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return
      const stored = event.newValue
      writeMetaScheme(stored === 'light' || stored === 'dark' ? stored : 'light dark')
      syncFromState()
    }

    mediaQuery.addEventListener('change', handleSystemChange)
    window.addEventListener('storage', handleStorage)
    syncFromState()

    return () => {
      mediaQuery.removeEventListener('change', handleSystemChange)
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  const toggleScheme = () => {
    const system = getSystemScheme()
    const currentMeta = readMetaScheme()
    const currentlyRendered: 'light' | 'dark' =
      currentMeta === 'light dark' ? system : currentMeta
    const target: 'light' | 'dark' = currentlyRendered === 'dark' ? 'light' : 'dark'

    // If target matches current system preference, remove stored value so site
    // returns to following system preference automatically.
    try {
      if (target === system) {
        localStorage.removeItem(STORAGE_KEY)
        writeMetaScheme('light dark')
      } else {
        localStorage.setItem(STORAGE_KEY, target)
        writeMetaScheme(target)
      }
    } catch {
      writeMetaScheme(target === system ? 'light dark' : target)
    }

    setRendered(target)
  }

  const nextLabel = rendered === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'

  return (
    <button
      type="button"
      onClick={toggleScheme}
      className="theme-toggle inline-flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-line-strong hover:bg-surface-muted cursor-pointer"
      aria-label={nextLabel}
      title={nextLabel}
    >
      <span className="icon-sun items-center justify-center" aria-hidden="true">
        <Sun className="h-4 w-4 text-amber" />
      </span>
      <span className="icon-moon items-center justify-center" aria-hidden="true">
        <Moon className="h-4 w-4 text-brand" />
      </span>
      <span className="hidden sm:inline font-mono tracking-wider uppercase text-[11px]">
        <span className="icon-sun">Light</span>
        <span className="icon-moon">Dark</span>
      </span>
    </button>
  )
}
