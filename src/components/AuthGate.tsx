import { useEffect, useState } from 'react'
import { ArrowRight, CheckCircle2, LogOut, Mail, MailCheck, ShieldAlert, ShieldCheck } from 'lucide-react'
import { DISABLED_ACCOUNT_MESSAGE, useAuth } from '../context/AuthContext'
import { BrandMark } from './BrandMark'
import { ThemeToggle } from './ThemeToggle'

const RESEND_COOLDOWN_SECONDS = 60

export function AuthGate() {
  const { user, isEmailVerified, isDisabled, openAuthModal, resendVerification, signOut } = useAuth()
  const [resendCooldown, setResendCooldown] = useState(0)
  const [statusMessage, setStatusMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = window.setTimeout(() => setResendCooldown((prev) => prev - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [resendCooldown])

  const handleResend = async () => {
    if (!user?.email || resendCooldown > 0) return
    setErrorMessage('')
    setStatusMessage('')
    const result = await resendVerification(user.email)
    if (result.error) {
      setErrorMessage(result.error)
    } else {
      setResendCooldown(RESEND_COOLDOWN_SECONDS)
      setStatusMessage(`Verification email sent to ${user.email}.`)
    }
  }

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <header className="flex items-center justify-between px-5 sm:px-8 py-4 border-b border-line bg-surface-glass backdrop-blur-md">
        <BrandMark className="h-9 w-9" showWordmark />
        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          {user && (
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-surface-muted transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </button>
          )}
        </div>
      </header>

      <main id="main-content" className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-[2rem] border border-line bg-surface shadow-2xl">
          {/* Left visual panel */}
          <div className="hero-stage relative lg:col-span-6 p-8 sm:p-10 lg:p-12 flex flex-col justify-between min-h-[300px] lg:min-h-[480px] overflow-hidden">
            <img
              src="./images/nest-hero.jpg"
              alt=""
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[70%_center] select-none"
              fetchPriority="high"
            />
            <div className="hero-scrim pointer-events-none absolute inset-0" aria-hidden="true" />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#eef2ef] backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4fd1be]" aria-hidden="true" />
                Invite-Only Workspace
              </span>
            </div>

            <div className="relative z-10 mt-10">
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-white leading-[1.08]">
                Organize your squad inside{' '}
                <span className="text-[#4fd1be]">ATeamNest</span>.
              </h1>
              <p className="mt-4 text-sm sm:text-base text-[#dce7e3] leading-relaxed">
                Any team (A Team) can be A Team (number one team, as per defense terminology)
                to achieve anything (building a nest).
              </p>
            </div>
          </div>

          {/* Right action panel */}
          <div className="lg:col-span-6 p-8 sm:p-10 lg:p-12 flex flex-col justify-center">
            {user && isDisabled ? (
              <div className="space-y-5">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-soft text-amber border border-amber-border">
                  <ShieldAlert className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold text-ink">
                    Account disabled
                  </h2>
                  <p role="alert" className="mt-2.5 text-sm text-ink-muted leading-relaxed">
                    {DISABLED_ACCOUNT_MESSAGE}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={`mailto:hello@ateamnest.com?subject=${encodeURIComponent('Request to re-enable ATeamNest account')}&body=${encodeURIComponent(`Hi Admin,\n\nMy account (${user.email ?? ''}) is currently disabled. Please help re-enable it.\n`)}`}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-bold text-brand-ink hover:bg-brand-hover transition-colors"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    Contact Admin
                  </a>
                  <button
                    type="button"
                    onClick={signOut}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-line-strong bg-surface px-5 py-3 text-sm font-semibold text-ink hover:bg-surface-muted cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Sign Out
                  </button>
                </div>
              </div>
            ) : user && !isEmailVerified ? (
              <div className="space-y-5">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-soft text-amber border border-amber-border">
                  <MailCheck className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold text-ink">
                    Verify your email to enter
                  </h2>
                  <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                    You’re signed in as <strong className="text-ink break-all">{user.email}</strong>.
                    Click the verification link we sent to your inbox to unlock your private boards.
                  </p>
                </div>

                {errorMessage && (
                  <p role="alert" className="rounded-xl border border-amber-border bg-amber-soft px-4 py-3 text-xs font-medium text-amber">
                    {errorMessage}
                  </p>
                )}
                {statusMessage && (
                  <p role="status" className="flex items-center gap-2 rounded-xl border border-brand/30 bg-brand-soft px-4 py-3 text-xs font-medium text-ink">
                    <CheckCircle2 className="h-4 w-4 text-brand shrink-0" aria-hidden="true" />
                    {statusMessage}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resendCooldown > 0}
                  className="w-full rounded-full bg-brand px-6 py-3.5 text-sm font-bold text-brand-ink transition-colors hover:bg-brand-hover disabled:opacity-60 cursor-pointer"
                >
                  {resendCooldown > 0
                    ? `Resend verification email in ${resendCooldown}s`
                    : 'Resend Verification Email'}
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-amber">
                    Private Invite-Only Boards
                  </p>
                  <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-ink">
                    Sign in to your boards
                  </h2>
                  <p className="mt-2.5 text-sm text-ink-muted leading-relaxed">
                    Create custom boards, organize workflow sections, and drag cards across
                    your workspace. New users join exclusively via an invite link from an admin.
                  </p>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => openAuthModal('signin')}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-3.5 text-sm font-bold text-brand-ink transition-colors hover:bg-brand-hover cursor-pointer"
                  >
                    Sign In
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <a
                    href="mailto:hello@ateamnest.com?subject=ATeamNest%20Invite%20Request"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-line-strong bg-surface px-6 py-3.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    Request an Invite
                  </a>
                </div>

                <div className="pt-4 border-t border-line flex items-center gap-2 text-xs text-ink-subtle">
                  <ShieldCheck className="h-4 w-4 text-brand shrink-0" aria-hidden="true" />
                  <span>Protected by Supabase Auth invites, email verification &amp; Postgres RLS.</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
