import { useEffect, useRef, useState, type FormEvent } from 'react'
import { CheckCircle2, Eye, EyeOff, MailCheck, ShieldAlert, X } from 'lucide-react'
import { useAuth, type AuthModalMode } from '../context/AuthContext'
import { BrandMark } from './BrandMark'

const RESEND_COOLDOWN_SECONDS = 60

export function AuthModal() {
  const {
    configured,
    modalOpen,
    modalMode,
    openAuthModal,
    closeAuthModal,
    signIn,
    signUp,
    resendVerification,
    sendPasswordReset,
    updatePassword,
  } = useAuth()

  const dialogRef = useRef<HTMLDialogElement>(null)
  const pressedOutsideRef = useRef(false)

  const [mode, setMode] = useState<AuthModalMode>(modalMode)
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [verifyPendingEmail, setVerifyPendingEmail] = useState('')
  const [resendCooldown, setResendCooldown] = useState(0)

  // Keep local mode synced whenever caller opens modal with a specific mode
  useEffect(() => {
    setMode(modalMode)
    setError('')
    setNotice('')
    setShowPassword(false)
  }, [modalMode, modalOpen])

  // Drive native <dialog> open/close via showModal()
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (modalOpen) {
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [modalOpen])

  // Sync React state when closed via Esc, mobile back gesture, or light dismiss
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const handleClose = () => {
      dialog.returnValue = ''
      closeAuthModal()
    }

    dialog.addEventListener('close', handleClose)
    return () => dialog.removeEventListener('close', handleClose)
  }, [closeAuthModal])

  // Fallback light-dismiss for browsers without <dialog closedby="any"> (e.g., Safari)
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect()
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
    }

    const onPointerDown = (e: PointerEvent) => {
      pressedOutsideRef.current = isOutside(e)
    }

    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutsideRef.current && isOutside(e) && dialog.open) {
        dialog.close()
      }
      pressedOutsideRef.current = false
    }

    dialog.addEventListener('pointerdown', onPointerDown)
    dialog.addEventListener('pointerup', onPointerUp)
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown)
      dialog.removeEventListener('pointerup', onPointerUp)
    }
  }, [])

  // Countdown timer for resend verification email
  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = window.setTimeout(() => setResendCooldown((prev) => prev - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [resendCooldown])

  const switchMode = (nextMode: AuthModalMode) => {
    setMode(nextMode)
    setError('')
    setNotice('')
    setVerifyPendingEmail('')
    setPassword('')
    openAuthModal(nextMode)
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setNotice('')

    if (!configured) {
      setError('Supabase environment variables are not configured yet.')
      return
    }

    setSubmitting(true)
    try {
      if (mode === 'signin') {
        const result = await signIn(email, password)
        if (result.error) {
          setError(result.error)
          if (result.needsVerification) {
            setVerifyPendingEmail(email.trim())
          }
          return
        }
        setPassword('')
        closeAuthModal()
        return
      }

      if (mode === 'register') {
        const result = await signUp({ email, password, displayName })
        if (result.error) {
          setError(result.error)
          return
        }
        setPassword('')
        if (result.needsVerification) {
          setVerifyPendingEmail(email.trim())
          setResendCooldown(RESEND_COOLDOWN_SECONDS)
          setNotice(
            'Account created! Check your inbox for a verification link before signing in. (If you already have an account, check your inbox or use Sign In.)',
          )
        } else {
          closeAuthModal()
        }
        return
      }

      if (mode === 'forgot') {
        const result = await sendPasswordReset(email)
        if (result.error) {
          setError(result.error)
          return
        }
        setNotice(
          'If an account exists for that email, we’ve sent a password reset link. Check your inbox and spam folder.',
        )
        return
      }

      if (mode === 'recovery') {
        const result = await updatePassword(password)
        if (result.error) {
          setError(result.error)
          return
        }
        setPassword('')
        closeAuthModal()
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleResend = async () => {
    const targetEmail = (verifyPendingEmail || email).trim()
    if (!targetEmail || resendCooldown > 0) return

    setSubmitting(true)
    setError('')
    try {
      const result = await resendVerification(targetEmail)
      if (result.error) {
        setError(result.error)
      } else {
        setResendCooldown(RESEND_COOLDOWN_SECONDS)
        setNotice(`Verification email re-sent to ${targetEmail}. Please check your inbox and spam folder.`)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const headingText =
    verifyPendingEmail && mode === 'register'
      ? 'Verify your email'
      : mode === 'register'
        ? 'Create your ATeamNest account'
        : mode === 'forgot'
          ? 'Reset your password'
          : mode === 'recovery'
            ? 'Set a new password'
            : 'Sign in to ATeamNest'

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="auth-dialog-title"
      {...({ closedby: 'any' } as Record<string, string>)}
      className="auth-dialog m-auto w-[min(calc(100vw-2rem),460px)] rounded-3xl border border-line bg-surface p-0 text-ink shadow-2xl"
    >
      <div className="p-6 sm:p-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <BrandMark className="h-9 w-9" />
            <h1 id="auth-dialog-title" className="mt-4 font-display text-2xl font-bold text-ink">
              {headingText}
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              {verifyPendingEmail && mode === 'register'
                ? 'One quick step to activate your community account.'
                : mode === 'register'
                  ? 'Email-only access with verification — no passwords shared anywhere else.'
                  : mode === 'forgot'
                    ? 'Enter your email and we’ll send you a secure reset link.'
                    : mode === 'recovery'
                      ? 'Choose a strong new password (minimum 8 characters).'
                      : 'Sign in with your verified email to manage your squad profile.'}
            </p>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close authentication dialog"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-surface-muted/60 text-ink-muted transition-colors hover:border-line-strong hover:text-ink cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Mode switcher for Sign In / Register */}
        {(mode === 'signin' || mode === 'register') && !(verifyPendingEmail && mode === 'register') && (
          <div
            className="mt-6 grid grid-cols-2 gap-1 rounded-2xl border border-line bg-surface-muted/70 p-1"
            role="group"
            aria-label="Authentication mode"
          >
            <button
              type="button"
              aria-pressed={mode === 'signin'}
              onClick={() => switchMode('signin')}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'signin'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              aria-pressed={mode === 'register'}
              onClick={() => switchMode('register')}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Register
            </button>
          </div>
        )}

        {/* Verification confirmation state */}
        {verifyPendingEmail && mode === 'register' ? (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl border border-brand/35 bg-brand-soft p-5 space-y-3">
              <div className="flex items-center gap-2.5 text-brand">
                <MailCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="font-semibold text-sm text-ink">Verification link sent</span>
              </div>
              <p className="text-sm text-ink-muted leading-relaxed">
                We sent a confirmation link to{' '}
                <strong className="text-ink break-all">{verifyPendingEmail}</strong>. Click it to
                verify your email and sign in automatically.
              </p>
            </div>

            {error && (
              <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-amber-border bg-amber-soft px-4 py-3 text-xs font-medium text-amber">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {notice && !error && (
              <div role="status" className="flex items-start gap-2.5 rounded-xl border border-brand/30 bg-brand-soft px-4 py-3 text-xs font-medium text-ink">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-brand" aria-hidden="true" />
                <span>{notice}</span>
              </div>
            )}

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleResend}
                disabled={submitting || resendCooldown > 0}
                className="w-full rounded-full border border-line-strong bg-surface px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {resendCooldown > 0
                  ? `Resend verification email in ${resendCooldown}s`
                  : submitting
                    ? 'Sending…'
                    : 'Resend verification email'}
              </button>
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="w-full rounded-full bg-brand px-5 py-3 text-sm font-bold text-brand-ink transition-colors hover:bg-brand-hover cursor-pointer"
              >
                Back to Sign In
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle mb-1.5"
                >
                  Full Name or Team Name
                </label>
                <input
                  id="auth-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  enterKeyHint="next"
                  maxLength={120}
                  required
                  autoFocus
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Krishna Nanduri"
                  className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-3 text-sm text-ink placeholder:text-ink-subtle focus:border-brand"
                />
              </div>
            )}

            {mode !== 'recovery' && (
              <div>
                <label
                  htmlFor="auth-email"
                  className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  spellCheck={false}
                  enterKeyHint={mode === 'forgot' ? 'done' : 'next'}
                  required
                  autoFocus={mode !== 'register'}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (verifyPendingEmail) setVerifyPendingEmail('')
                  }}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-3 text-sm text-ink placeholder:text-ink-subtle focus:border-brand"
                />
              </div>
            )}

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="auth-password"
                    className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle"
                  >
                    {mode === 'recovery' ? 'New Password' : 'Password'}
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-xs font-medium text-brand hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="auth-password"
                    name={mode === 'signin' ? 'password' : 'new-password'}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                    enterKeyHint="done"
                    minLength={mode === 'signin' ? undefined : 8}
                    required
                    autoFocus={mode === 'recovery'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'signin' ? 'Enter your password' : 'At least 8 characters'}
                    className="w-full rounded-xl border border-line-strong bg-canvas pl-4 pr-11 py-3 text-sm text-ink placeholder:text-ink-subtle focus:border-brand"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-subtle hover:bg-surface-muted hover:text-ink cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div role="alert" className="space-y-2.5 rounded-xl border border-amber-border bg-amber-soft px-4 py-3 text-xs font-medium text-amber">
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{error}</span>
                </div>
                {verifyPendingEmail && mode === 'signin' && (
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={submitting || resendCooldown > 0}
                    className="inline-flex items-center rounded-full border border-amber-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-muted disabled:opacity-60 cursor-pointer"
                  >
                    {resendCooldown > 0
                      ? `Resend in ${resendCooldown}s`
                      : 'Resend verification email'}
                  </button>
                )}
              </div>
            )}

            {notice && !error && (
              <div role="status" className="flex items-start gap-2.5 rounded-xl border border-brand/30 bg-brand-soft px-4 py-3 text-xs font-medium text-ink">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-brand" aria-hidden="true" />
                <span>{notice}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-brand px-6 py-3.5 text-sm font-bold text-brand-ink transition-colors hover:bg-brand-hover disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {submitting
                ? 'Please wait…'
                : mode === 'register'
                  ? 'Create Account'
                  : mode === 'forgot'
                    ? 'Send Reset Link'
                    : mode === 'recovery'
                      ? 'Update Password'
                      : 'Sign In'}
            </button>

            {mode === 'forgot' && (
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="w-full text-center text-xs font-semibold text-ink-muted hover:text-ink pt-1 cursor-pointer"
              >
                Back to Sign In
              </button>
            )}
          </form>
        )}
      </div>
    </dialog>
  )
}
