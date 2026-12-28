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

export type AuthModalMode = 'signin' | 'register' | 'forgot' | 'recovery'

export interface AuthBanner {
  tone: 'success' | 'error' | 'info'
  message: string
}

interface AuthActionResult {
  error: string | null
  needsVerification?: boolean
}

interface AuthContextValue {
  configured: boolean
  session: Session | null
  user: User | null
  isEmailVerified: boolean
  loading: boolean
  authBanner: AuthBanner | null
  modalOpen: boolean
  modalMode: AuthModalMode
  openAuthModal: (mode?: AuthModalMode) => void
  closeAuthModal: () => void
  clearAuthBanner: () => void
  signIn: (email: string, password: string) => Promise<AuthActionResult>
  signUp: (params: {
    email: string
    password: string
    displayName: string
  }) => Promise<AuthActionResult>
  signOut: () => Promise<void>
  resendVerification: (email: string) => Promise<AuthActionResult>
  sendPasswordReset: (email: string) => Promise<AuthActionResult>
  updatePassword: (newPassword: string) => Promise<AuthActionResult>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function friendlyAuthError(rawMessage: string): string {
  const msg = rawMessage.toLowerCase()
  if (msg.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please double-check and try again.'
  }
  if (msg.includes('email not confirmed')) {
    return 'Please verify your email address first using the link we sent to your inbox.'
  }
  if (msg.includes('rate limit') || msg.includes('too many requests') || msg.includes('over_email_send_rate_limit')) {
    return 'Too many email requests in a short time. Please wait a bit before trying again.'
  }
  if (msg.includes('user already registered')) {
    return 'If an account with that email already exists, try signing in or resetting your password.'
  }
  if (msg.includes('password should be at least')) {
    return 'Password must be at least 8 characters long.'
  }
  if (msg.includes('expired') || msg.includes('invalid')) {
    return 'That verification link is invalid or has expired. Please request a fresh email.'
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
    const urlError = params.get('error_description') ?? hashParams.get('error_description')

    if (urlError) {
      setAuthBanner({
        tone: 'error',
        message: friendlyAuthError(decodeURIComponent(urlError.replace(/\+/g, ' '))),
      })
      window.history.replaceState({}, document.title, window.location.pathname)
    }

    // Listen to auth transitions (including PKCE code exchange & password recovery)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return
      setSession(nextSession)
      setLoading(false)

      if (event === 'SIGNED_IN' && hadAuthCode && nextSession?.user) {
        const verified = Boolean(nextSession.user.email_confirmed_at)
        setAuthBanner({
          tone: 'success',
          message: verified
            ? `Email verified! Welcome to ATeamNest, ${nextSession.user.email}.`
            : `Signed in as ${nextSession.user.email}.`,
        })
        window.history.replaceState({}, document.title, window.location.pathname)
      }

      if (event === 'PASSWORD_RECOVERY') {
        setModalMode('recovery')
        setModalOpen(true)
        if (hadAuthCode) {
          window.history.replaceState({}, document.title, window.location.pathname)
        }
      }
    })

    // Initialize current session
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
        }
        setLoading(false)
        // Clean stray ?code= param once session check completes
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
      const needsVerification = error.message.toLowerCase().includes('email not confirmed')
      return { error: friendlyAuthError(error.message), needsVerification }
    }

    const verified = Boolean(data.user?.email_confirmed_at)
    setAuthBanner({
      tone: verified ? 'success' : 'info',
      message: verified
        ? `Signed in as ${data.user.email}.`
        : 'Signed in, but your email is still unverified. Check your inbox to unlock full member features.',
    })
    return { error: null, needsVerification: !verified }
  }, [])

  const signUp = useCallback(
    async ({
      email,
      password,
      displayName,
    }: {
      email: string
      password: string
      displayName: string
    }): Promise<AuthActionResult> => {
      if (!supabase) return { error: 'Authentication is not configured yet.' }

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: getAuthRedirectUrl(),
          data: {
            display_name: displayName.trim().slice(0, 120),
          },
        },
      })

      if (error) {
        return { error: friendlyAuthError(error.message) }
      }

      // When email confirmation is enabled, session is null until the user clicks the link.
      // When an account already exists, Supabase returns a user with empty identities[] (anti-enumeration).
      const alreadyExistsObfuscated = Boolean(
        data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0,
      )
      const needsVerification = !data.session

      if (alreadyExistsObfuscated) {
        return { error: null, needsVerification: true }
      }

      return { error: null, needsVerification }
    },
    [],
  )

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
      message: 'Your password has been updated.',
    })
    return { error: null }
  }, [])

  const user = session?.user ?? null
  const isEmailVerified = Boolean(user?.email_confirmed_at)

  const value = useMemo<AuthContextValue>(
    () => ({
      configured: isSupabaseConfigured,
      session,
      user,
      isEmailVerified,
      loading,
      authBanner,
      modalOpen,
      modalMode,
      openAuthModal,
      closeAuthModal,
      clearAuthBanner,
      signIn,
      signUp,
      signOut,
      resendVerification,
      sendPasswordReset,
      updatePassword,
    }),
    [
      session,
      user,
      isEmailVerified,
      loading,
      authBanner,
      modalOpen,
      modalMode,
      openAuthModal,
      closeAuthModal,
      clearAuthBanner,
      signIn,
      signUp,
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
