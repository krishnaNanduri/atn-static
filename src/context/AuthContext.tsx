import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { getAuthRedirectUrl, isSupabaseConfigured, supabase } from '../lib/supabase'

export type AuthModalMode = 'signin' | 'forgot' | 'recovery' | 'invite'

export interface AuthBanner {
  tone: 'success' | 'error' | 'info'
  message: string
}

interface AuthActionResult {
  error: string | null
  needsVerification?: boolean
  isDisabled?: boolean
}

interface AuthContextValue {
  configured: boolean
  session: Session | null
  user: User | null
  isEmailVerified: boolean
  isAdmin: boolean
  isDisabled: boolean
  loading: boolean
  authBanner: AuthBanner | null
  modalOpen: boolean
  modalMode: AuthModalMode
  openAuthModal: (mode?: AuthModalMode) => void
  closeAuthModal: () => void
  clearAuthBanner: () => void
  signIn: (email: string, password: string) => Promise<AuthActionResult>
  signOut: () => Promise<void>
  resendVerification: (email: string) => Promise<AuthActionResult>
  sendPasswordReset: (email: string) => Promise<AuthActionResult>
  updatePassword: (newPassword: string) => Promise<AuthActionResult>
}

export const DISABLED_ACCOUNT_MESSAGE =
  'Your account is disabled. Please contact the admin through email (hello@ateamnest.com) to get re-enabled.'

const AuthContext = createContext<AuthContextValue | null>(null)

function checkUserDisabled(user: User | null): boolean {
  if (!user) return false
  if (user.app_metadata?.disabled === true) return true
  const bannedUntil = (user as User & { banned_until?: string | null }).banned_until
  if (bannedUntil) {
    const ts = Date.parse(bannedUntil)
    if (!Number.isNaN(ts) && ts > Date.now()) return true
  }
  return false
}

function friendlyAuthError(rawMessage: string): string {
  const msg = rawMessage.toLowerCase()
  if (msg.includes('banned') || msg.includes('disabled')) {
    return DISABLED_ACCOUNT_MESSAGE
  }
  if (msg.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please double-check and try again.'
  }
  if (msg.includes('email not confirmed')) {
    return 'Please verify your email address first using the link we sent to your inbox.'
  }
  if (msg.includes('rate limit') || msg.includes('too many requests') || msg.includes('over_email_send_rate_limit')) {
    return 'Too many email requests in a short time. Please wait a bit before trying again.'
  }
  if (msg.includes('password should be at least')) {
    return 'Password must be at least 8 characters long.'
  }
  if (msg.includes('expired') || msg.includes('invalid')) {
    return 'That link is invalid or has expired. Please ask an admin for a fresh invite.'
  }
  return rawMessage
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured)
  const [authBanner, setAuthBanner] = useState<AuthBanner | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState<AuthModalMode>('signin')

  const openAuthModal = useCallback((mode: AuthModalMode = 'signin') => {
    setModalMode(mode)
    setModalOpen(true)
  }, [])

  const closeAuthModal = useCallback(() => {
    setModalOpen(false)
  }, [])

  const clearAuthBanner = useCallback(() => {
    setAuthBanner(null)
  }, [])

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }

    let mounted = true
    const params = new URLSearchParams(window.location.search)
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    const hadAuthCode = params.has('code')
    const urlType = params.get('type') ?? hashParams.get('type')
    const isInviteCallback = urlType === 'invite'
    const urlError = params.get('error_description') ?? hashParams.get('error_description')

    if (urlError) {
      setAuthBanner({
        tone: 'error',
        message: friendlyAuthError(decodeURIComponent(urlError.replace(/\+/g, ' '))),
      })
      window.history.replaceState({}, document.title, window.location.pathname)
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return
      setSession(nextSession)
      setLoading(false)

      if (event === 'PASSWORD_RECOVERY') {
        setModalMode('recovery')
        setModalOpen(true)
        if (hadAuthCode) {
          window.history.replaceState({}, document.title, window.location.pathname)
        }
        return
      }

      if (event === 'SIGNED_IN' && nextSession?.user) {
        if (isInviteCallback) {
          setModalMode('invite')
          setModalOpen(true)
          setAuthBanner({
            tone: 'info',
            message: 'Welcome! Please set a password to finish activating your invited account.',
          })
          window.history.replaceState({}, document.title, window.location.pathname)
        } else if (hadAuthCode) {
          const isNewInvite =
            Boolean(nextSession.user.invited_at) &&
            !nextSession.user.last_sign_in_at
          if (isNewInvite) {
            setModalMode('invite')
            setModalOpen(true)
          }
          setAuthBanner({
            tone: 'success',
            message: `Email verified! Welcome to ATeamNest, ${nextSession.user.email}.`,
          })
          window.history.replaceState({}, document.title, window.location.pathname)
        }
      }
    })

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!mounted) return
        if (error) {
          setAuthBanner({
            tone: 'error',
            message: friendlyAuthError(error.message),
          })
        } else {
          setSession(data.session)
          // Prompt invited user who hasn't set a password yet if returning from invite URL
          if (data.session?.user && isInviteCallback) {
            setModalMode('invite')
            setModalOpen(true)
          }
        }
        setLoading(false)
        if (hadAuthCode) {
          window.history.replaceState({}, document.title, window.location.pathname)
        }
      })
      .catch(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const signIn = useCallback(async (email: string, password: string): Promise<AuthActionResult> => {
    if (!supabase) return { error: 'Authentication is not configured yet.' }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (error) {
      const lower = error.message.toLowerCase()
      const isBanned = lower.includes('banned') || lower.includes('disabled')
      const needsVerification = lower.includes('email not confirmed')
      return {
        error: friendlyAuthError(error.message),
        needsVerification,
        isDisabled: isBanned,
      }
    }

    if (checkUserDisabled(data.user)) {
      await supabase.auth.signOut({ scope: 'local' })
      setSession(null)
      return { error: DISABLED_ACCOUNT_MESSAGE, isDisabled: true }
    }

    const verified = Boolean(data.user?.email_confirmed_at)
    setAuthBanner({
      tone: verified ? 'success' : 'info',
      message: verified
        ? `Signed in as ${data.user.email}.`
        : 'Signed in, but your email is still unverified. Check your inbox to activate your account.',
    })
    return { error: null, needsVerification: !verified }
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) return
    await supabase.auth.signOut({ scope: 'local' })
    setSession(null)
    setAuthBanner({
      tone: 'info',
      message: 'You have been signed out from this browser.',
    })
  }, [])

  const resendVerification = useCallback(async (email: string): Promise<AuthActionResult> => {
    if (!supabase) return { error: 'Authentication is not configured yet.' }

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: {
        emailRedirectTo: getAuthRedirectUrl(),
      },
    })

    if (error) {
      return { error: friendlyAuthError(error.message) }
    }
    return { error: null }
  }, [])

  const sendPasswordReset = useCallback(async (email: string): Promise<AuthActionResult> => {
    if (!supabase) return { error: 'Authentication is not configured yet.' }

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: getAuthRedirectUrl(),
    })

    if (error) {
      return { error: friendlyAuthError(error.message) }
    }
    return { error: null }
  }, [])

  const updatePassword = useCallback(async (newPassword: string): Promise<AuthActionResult> => {
    if (!supabase) return { error: 'Authentication is not configured yet.' }

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    })

    if (error) {
      return { error: friendlyAuthError(error.message) }
    }
    setAuthBanner({
      tone: 'success',
      message: 'Password saved! Your account is ready to use.',
    })
    return { error: null }
  }, [])

  const user = session?.user ?? null
  const isEmailVerified = Boolean(user?.email_confirmed_at)
  const isAdmin = user?.app_metadata?.is_admin === true
  const isDisabled = checkUserDisabled(user)

  const value = useMemo<AuthContextValue>(
    () => ({
      configured: isSupabaseConfigured,
      session,
      user,
      isEmailVerified,
      isAdmin,
      isDisabled,
      loading,
      authBanner,
      modalOpen,
      modalMode,
      openAuthModal,
      closeAuthModal,
      clearAuthBanner,
      signIn,
      signOut,
      resendVerification,
      sendPasswordReset,
      updatePassword,
    }),
    [
      session,
      user,
      isEmailVerified,
      isAdmin,
      isDisabled,
      loading,
      authBanner,
      modalOpen,
      modalMode,
      openAuthModal,
      closeAuthModal,
      clearAuthBanner,
      signIn,
      signOut,
      resendVerification,
      sendPasswordReset,
      updatePassword,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }
  return context
}
