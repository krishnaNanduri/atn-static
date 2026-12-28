import { useEffect, useState, type FormEvent } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  LogOut,
  MailCheck,
  Save,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import {
  SQUAD_INTEREST_OPTIONS,
  supabase,
  type MemberProfile,
  type SquadInterest,
} from '../lib/supabase'

const RESEND_COOLDOWN_SECONDS = 60

export function JoinSection() {
  const { user, isEmailVerified, loading, openAuthModal, signOut, resendVerification } = useAuth()

  const [displayName, setDisplayName] = useState('')
  const [squadInterest, setSquadInterest] = useState<SquadInterest>('Building software & systems')
  const [goal, setGoal] = useState('')
  const [profileLoading, setProfileLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null)
  const [resendCooldown, setResendCooldown] = useState(0)

  // Countdown for resend verification button
  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = window.setTimeout(() => setResendCooldown((prev) => prev - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [resendCooldown])

  // Load authenticated user's profile from Supabase (enforced by RLS: own row only)
  useEffect(() => {
    if (!supabase || !user || !isEmailVerified) {
      setLastSavedAt(null)
      return
    }

    let cancelled = false
    const loadProfile = async () => {
      setProfileLoading(true)
      setErrorMessage('')

      try {
        const { data, error } = await supabase!
          .from('profiles')
          .select('id, display_name, squad_interest, goal, created_at, updated_at')
          .eq('id', user.id)
          .maybeSingle<MemberProfile>()

        if (cancelled) return
        if (error) {
          setErrorMessage('Could not load your saved profile right now.')
          return
        }
        if (data) {
          setDisplayName(data.display_name)
          setSquadInterest(data.squad_interest)
          setGoal(data.goal)
          setLastSavedAt(data.updated_at)
        } else {
          const initialName =
            typeof user.user_metadata?.display_name === 'string'
              ? user.user_metadata.display_name
              : ''
          setDisplayName(initialName)
        }
      } finally {
        if (!cancelled) setProfileLoading(false)
      }
    }

    void loadProfile()

    return () => {
      cancelled = true
    }
  }, [user, isEmailVerified])

  const handleSaveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabase || !user || !isEmailVerified) return

    const trimmedName = displayName.trim()
    if (!trimmedName) {
      setErrorMessage('Please enter your name or team name.')
      return
    }

    setSaving(true)
    setErrorMessage('')
    setStatusMessage('')

    try {
      const { data, error } = await supabase
        .from('profiles')
        .upsert(
          {
            id: user.id,
            display_name: trimmedName.slice(0, 120),
            squad_interest: squadInterest,
            goal: goal.trim().slice(0, 1000),
          },
          { onConflict: 'id' },
        )
        .select('updated_at')
        .single<{ updated_at: string }>()

      if (error) {
        setErrorMessage(error.message)
        return
      }

      setLastSavedAt(data.updated_at)
      setStatusMessage('Your ATeamNest profile has been securely saved.')
    } finally {
      setSaving(false)
    }
  }

  const handleResendVerification = async () => {
    if (!user?.email || resendCooldown > 0) return
    setErrorMessage('')
    setStatusMessage('')
    const result = await resendVerification(user.email)
    if (result.error) {
      setErrorMessage(result.error)
    } else {
      setResendCooldown(RESEND_COOLDOWN_SECONDS)
      setStatusMessage(`Fresh verification email sent to ${user.email}.`)
    }
  }

  return (
    <section
      id="join"
      className="relative py-20 sm:py-28 lg:py-32 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-5xl">
        <div className="reveal-on-scroll relative overflow-hidden rounded-[2rem] border border-line bg-surface p-8 sm:p-12 lg:p-14 shadow-xl">
          <div
            className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-brand-soft blur-3xl"
            aria-hidden="true"
          />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left narrative column */}
            <div className="lg:col-span-5">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-amber mb-3">
                06 // Member Nest
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-ink leading-[1.1]">
                {user ? (
                  <>
                    Welcome back to the <span className="text-brand">nest</span>.
                  </>
                ) : (
                  <>
                    Ready to build your <span className="text-brand">nest</span> with us?
                  </>
                )}
              </h2>
              <p className="mt-4 text-base text-ink-muted leading-relaxed">
                {user
                  ? 'Your account is protected by Supabase email verification and strict Postgres Row Level Security — only you can read or update your profile.'
                  : 'Create an email-verified account to save your squad interests and learning goals securely in our Supabase database. No third-party trackers or serverless APIs to maintain.'}
              </p>

              <div className="mt-6 space-y-2.5 text-xs sm:text-sm text-ink-muted">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-brand shrink-0" aria-hidden="true" />
                  <span>Email-only registration with link verification</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-brand shrink-0" aria-hidden="true" />
                  <span>Owner-only Row Level Security (RLS) on Postgres</span>
                </div>
              </div>
            </div>

            {/* Right interactive panel */}
            <div className="lg:col-span-7">
              {loading ? (
                <div className="rounded-2xl border border-line bg-surface-muted/60 p-8 text-center text-sm text-ink-muted">
                  Checking session…
                </div>
              ) : !user ? (
                <div className="rounded-2xl border border-line bg-canvas p-6 sm:p-8 space-y-5">
                  <div>
                    <h3 className="text-xl font-bold text-ink">
                      Sign in or register with email
                    </h3>
                    <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                      We’ll send a one-click verification link to confirm your email before
                      unlocking your private squad profile.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={() => openAuthModal('register')}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-3.5 text-sm font-bold text-brand-ink transition-colors hover:bg-brand-hover cursor-pointer"
                    >
                      <UserPlus className="h-4 w-4" aria-hidden="true" />
                      Create Account
                    </button>
                    <button
                      type="button"
                      onClick={() => openAuthModal('signin')}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-line-strong bg-surface px-6 py-3.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted cursor-pointer"
                    >
                      Sign In
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <p className="text-xs text-ink-subtle">
                    Prefer to say hello directly? Email{' '}
                    <a
                      href="mailto:hello@ateamnest.com"
                      className="font-semibold text-brand underline underline-offset-4 hover:text-brand-hover"
                    >
                      hello@ateamnest.com
                    </a>
                    .
                  </p>
                </div>
              ) : !isEmailVerified ? (
                <div className="rounded-2xl border border-amber-border bg-amber-soft p-6 sm:p-8 space-y-4">
                  <div className="flex items-center gap-2.5 text-amber">
                    <MailCheck className="h-6 w-6 shrink-0" aria-hidden="true" />
                    <h3 className="text-lg font-bold text-ink">Email verification required</h3>
                  </div>
                  <p className="text-sm text-ink-muted leading-relaxed">
                    You’re signed in as <strong className="text-ink">{user.email}</strong>,
                    but your email hasn’t been verified yet. Click the link in your inbox to
                    activate your member profile.
                  </p>

                  {errorMessage && (
                    <p role="alert" className="text-xs font-medium text-amber">
                      {errorMessage}
                    </p>
                  )}
                  {statusMessage && (
                    <p role="status" className="text-xs font-medium text-ink">
                      {statusMessage}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleResendVerification}
                      disabled={resendCooldown > 0}
                      className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-brand-ink hover:bg-brand-hover disabled:opacity-60 cursor-pointer"
                    >
                      {resendCooldown > 0
                        ? `Resend in ${resendCooldown}s`
                        : 'Resend Verification Email'}
                    </button>
                    <button
                      type="button"
                      onClick={signOut}
                      className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:bg-surface-muted cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSaveProfile}
                  className="rounded-2xl border border-line bg-canvas p-6 sm:p-8 space-y-4"
                  noValidate
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
                    <div className="flex items-center gap-2 text-xs font-mono text-ink-muted">
                      <ShieldCheck className="h-4 w-4 text-brand shrink-0" aria-hidden="true" />
                      <span className="truncate max-w-[240px]">{user.email}</span>
                      <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-semibold uppercase text-brand">
                        Verified
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={signOut}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      Sign Out
                    </button>
                  </div>

                  <div>
                    <label
                      htmlFor="profile-name"
                      className="block text-xs font-mono font-semibold uppercase tracking-[0.14em] text-ink-subtle mb-1.5"
                    >
                      Name or Team Name
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      required
                      maxLength={120}
                      disabled={profileLoading}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="e.g. Krishna / Weekend Builders"
                      className="w-full rounded-xl border border-line-strong bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-subtle focus:border-brand disabled:opacity-60"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="profile-squad"
                      className="block text-xs font-mono font-semibold uppercase tracking-[0.14em] text-ink-subtle mb-1.5"
                    >
                      Primary Squad Interest
                    </label>
                    <select
                      id="profile-squad"
                      disabled={profileLoading}
                      value={squadInterest}
                      onChange={(e) => setSquadInterest(e.target.value as SquadInterest)}
                      className="w-full rounded-xl border border-line-strong bg-surface px-4 py-3 text-sm text-ink focus:border-brand disabled:opacity-60"
                    >
                      {SQUAD_INTEREST_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="profile-goal"
                      className="block text-xs font-mono font-semibold uppercase tracking-[0.14em] text-ink-subtle mb-1.5"
                    >
                      What do you want to achieve?
                    </label>
                    <textarea
                      id="profile-goal"
                      rows={3}
                      maxLength={1000}
                      disabled={profileLoading}
                      value={goal}
                      onChange={(e) => setGoal(e.target.value)}
                      placeholder="Share the skill you want to learn or the project you want to ship..."
                      className="w-full rounded-xl border border-line-strong bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-subtle focus:border-brand resize-y disabled:opacity-60"
                    />
                  </div>

                  {errorMessage && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-xl border border-amber-border bg-amber-soft px-4 py-3 text-xs font-medium text-amber"
                    >
                      <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {statusMessage && !errorMessage && (
                    <div
                      role="status"
                      className="flex items-start gap-2 rounded-xl border border-brand/30 bg-brand-soft px-4 py-3 text-xs font-medium text-ink"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-brand" aria-hidden="true" />
                      <span>{statusMessage}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={saving || profileLoading}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-bold text-brand-ink transition-colors hover:bg-brand-hover disabled:opacity-60 cursor-pointer"
                    >
                      <Save className="h-4 w-4" aria-hidden="true" />
                      {saving ? 'Saving…' : 'Save Profile'}
                    </button>
                    {lastSavedAt && (
                      <span className="font-mono text-[11px] text-ink-subtle">
                        Saved {new Date(lastSavedAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
