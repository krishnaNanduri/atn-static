import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey)

/**
 * Shared Supabase client using the public publishable key + PKCE auth flow.
 * All data access is enforced server-side by Postgres Row Level Security (RLS).
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabasePublishableKey!, {
      auth: {
        flowType: 'pkce',
        detectSessionInUrl: true,
        autoRefreshToken: true,
        persistSession: true,
      },
    })
  : null

/**
 * Returns the exact base URL of the current deployment so email verification
 * and password reset links work across localhost, github.io/atn-static/, and ateamnest.com.
 */
export function getAuthRedirectUrl(): string {
  if (typeof window === 'undefined') return 'https://ateamnest.com/'
  const path = window.location.pathname.endsWith('/')
    ? window.location.pathname
    : `${window.location.pathname.replace(/[^/]*$/, '')}`
  return `${window.location.origin}${path}`
}

export const SQUAD_INTEREST_OPTIONS = [
  'Building software & systems',
  'Applied AI & research',
  'Product & interface design',
  'Operations & leadership',
  'Open playbooks & storytelling',
] as const

export type SquadInterest = (typeof SQUAD_INTEREST_OPTIONS)[number]

export interface MemberProfile {
  id: string
  display_name: string
  squad_interest: SquadInterest
  goal: string
  created_at: string
  updated_at: string
}
