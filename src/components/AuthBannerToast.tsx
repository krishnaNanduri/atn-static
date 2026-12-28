import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export function AuthBannerToast() {
  const { authBanner, clearAuthBanner } = useAuth()
  if (!authBanner) return null

  const Icon =
    authBanner.tone === 'success'
      ? CheckCircle2
      : authBanner.tone === 'error'
        ? AlertTriangle
        : Info

  const styles =
    authBanner.tone === 'success'
      ? 'border-brand/40 bg-surface text-ink'
      : authBanner.tone === 'error'
        ? 'border-amber-border bg-surface text-ink'
        : 'border-line-strong bg-surface text-ink'

  const iconColor =
    authBanner.tone === 'success'
      ? 'text-brand'
      : authBanner.tone === 'error'
        ? 'text-amber'
        : 'text-brand'

  return (
    <div
      role={authBanner.tone === 'error' ? 'alert' : 'status'}
      className={`fixed bottom-5 right-5 z-[65] flex max-w-sm items-start gap-3 rounded-2xl border p-4 shadow-xl ${styles}`}
    >
      <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${iconColor}`} aria-hidden="true" />
      <p className="text-sm leading-snug text-ink">{authBanner.message}</p>
      <button
        type="button"
        onClick={clearAuthBanner}
        aria-label="Dismiss notification"
        className="ml-auto inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-subtle hover:bg-surface-muted hover:text-ink cursor-pointer"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}
