import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  CheckCircle2,
  MailPlus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getAuthRedirectUrl, supabase } from '../lib/supabase'

interface ManagedUser {
  id: string
  email: string
  display_name: string
  is_admin: boolean
  is_disabled: boolean
  email_confirmed_at: string | null
  invited_at: string | null
  last_sign_in_at: string | null
  created_at: string
}

async function callAdminApi<T>(payload: Record<string, unknown>): Promise<T> {
  if (!supabase) throw new Error('Supabase client is not configured.')

  const { data, error } = await supabase.functions.invoke<T & { error?: string }>('admin-users', {
    body: payload,
  })

  if (error) {
    // Extract server JSON error message if available
    let detail = error.message
    if ('context' in error && error.context instanceof Response) {
      try {
        const body = (await error.context.json()) as { error?: string }
        if (body.error) detail = body.error
      } catch {
        // fallback to default message
      }
    }
    throw new Error(detail)
  }

  if (data && typeof data === 'object' && 'error' in data && data.error) {
    throw new Error(String(data.error))
  }

  return data as T
}

export function AdminUsersView() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState<ManagedUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')

  // Invite form
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteName, setInviteName] = useState('')
  const [inviting, setInviting] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const loadUsers = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await callAdminApi<{ users: ManagedUser[] }>({ action: 'list' })
      setUsers(data.users ?? [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadUsers()
  }, [loadUsers])

  const handleInvite = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const email = inviteEmail.trim().toLowerCase()
    if (!email) return

    setInviting(true)
    setError('')
    setNotice('')
    try {
      const data = await callAdminApi<{ user: ManagedUser }>({
        action: 'invite',
        email,
        display_name: inviteName.trim(),
        redirect_to: getAuthRedirectUrl(),
      })

      setUsers((prev) => {
        const without = prev.filter((u) => u.id !== data.user.id)
        return [data.user, ...without]
      })
      setInviteEmail('')
      setInviteName('')
      setNotice(`Invite email sent to ${data.user.email}.`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send invite.')
    } finally {
      setInviting(false)
    }
  }

  const handleToggleStatus = async (target: ManagedUser) => {
    const nextDisabled = !target.is_disabled
    setTogglingId(target.id)
    setError('')
    setNotice('')
    try {
      const data = await callAdminApi<{ user: ManagedUser }>({
        action: 'set_status',
        user_id: target.id,
        disabled: nextDisabled,
      })
      setUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)))
      setNotice(
        nextDisabled
          ? `${target.email} has been disabled.`
          : `${target.email} has been re-enabled.`,
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update user status.')
    } finally {
      setTogglingId(null)
    }
  }

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return users
    return users.filter(
      (u) =>
        u.email.toLowerCase().includes(q) ||
        u.display_name.toLowerCase().includes(q),
    )
  }, [users, search])

  const stats = useMemo(() => {
    const disabled = users.filter((u) => u.is_disabled).length
    const active = users.filter((u) => !u.is_disabled && Boolean(u.email_confirmed_at)).length
    const pending = users.filter((u) => !u.is_disabled && !u.email_confirmed_at).length
    return { total: users.length, active, pending, disabled }
  }, [users])

  return (
    <div className="mx-auto max-w-6xl w-full p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-amber">
            Admin Console
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-ink">
            Users &amp; Invitations
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Invite new members by email and enable or disable account access.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadUsers()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-muted disabled:opacity-60 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          Refresh
        </button>
      </div>

      {/* Feedback alerts */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-amber-border bg-amber-soft px-4 py-3 text-sm font-medium text-amber"
        >
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {notice && !error && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-brand/35 bg-brand-soft px-4 py-3 text-sm font-medium text-ink"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-brand" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: 'Total Users', value: stats.total },
          { label: 'Active', value: stats.active },
          { label: 'Pending Invite', value: stats.pending },
          { label: 'Disabled', value: stats.disabled },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-line bg-surface p-4 sm:p-5"
          >
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
              {item.label}
            </p>
            <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-ink">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Invite New User form */}
      <section className="rounded-3xl border border-line bg-surface p-5 sm:p-6 shadow-xs">
        <div className="flex items-center gap-2.5 mb-4">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <MailPlus className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-ink">Invite New User</h2>
            <p className="text-xs text-ink-muted">
              Sends a one-time Supabase invite link so they can set a password and join.
            </p>
          </div>
        </div>

        <form onSubmit={handleInvite} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-5">
            <label
              htmlFor="invite-email"
              className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle mb-1.5"
            >
              Email Address
            </label>
            <input
              id="invite-email"
              type="email"
              required
              spellCheck={false}
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="teammate@example.com"
              className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-brand"
            />
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor="invite-name"
              className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle mb-1.5"
            >
              Name (Optional)
            </label>
            <input
              id="invite-name"
              type="text"
              maxLength={120}
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              placeholder="Display name"
              className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-brand"
            />
          </div>

          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={inviting || !inviteEmail.trim()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-brand-ink hover:bg-brand-hover disabled:opacity-60 cursor-pointer"
            >
              <MailPlus className="h-4 w-4" aria-hidden="true" />
              {inviting ? 'Sending…' : 'Send Invite'}
            </button>
          </div>
        </form>
      </section>

      {/* Users list */}
      <section className="rounded-3xl border border-line bg-surface overflow-hidden shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-5">
          <div className="flex items-center gap-2 text-ink">
            <Users className="h-4 w-4 text-brand" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold">Registered Users</h2>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-subtle"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users…"
              aria-label="Search registered users"
              className="w-full rounded-xl border border-line bg-canvas pl-8 pr-3 py-1.5 text-xs text-ink placeholder:text-ink-subtle focus:border-brand"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-ink-muted">Loading users…</div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-8 text-center text-sm text-ink-muted">No users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-muted/60 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Last Sign-In</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredUsers.map((u) => {
                  const isSelf = u.id === currentUser?.id
                  const busy = togglingId === u.id
                  return (
                    <tr key={u.id} className="hover:bg-surface-muted/35 transition-colors">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-ink">{u.email}</p>
                        {u.display_name && (
                          <p className="text-xs text-ink-muted mt-0.5">{u.display_name}</p>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        {u.is_disabled ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-border bg-amber-soft px-2.5 py-0.5 text-xs font-semibold text-amber">
                            Disabled
                          </span>
                        ) : u.email_confirmed_at ? (
                          <span className="label-done inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold">
                            Active
                          </span>
                        ) : (
                          <span className="label-learning inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold">
                            Pending Invite
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        {u.is_admin ? (
                          <span className="label-build inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold">
                            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                            Admin
                          </span>
                        ) : (
                          <span className="text-xs text-ink-muted">Member</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-ink-subtle whitespace-nowrap">
                        {u.last_sign_in_at
                          ? new Date(u.last_sign_in_at).toLocaleDateString()
                          : 'Never'}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        {isSelf ? (
                          <span className="text-xs font-mono text-ink-subtle">You</span>
                        ) : (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleToggleStatus(u)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer ${
                              u.is_disabled
                                ? 'border-brand/40 bg-brand-soft text-brand hover:bg-brand hover:text-brand-ink'
                                : 'border-line-strong bg-surface text-danger hover:bg-surface-muted'
                            }`}
                          >
                            {u.is_disabled ? (
                              <>
                                <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                {busy ? 'Enabling…' : 'Enable'}
                              </>
                            ) : (
                              <>
                                <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                                {busy ? 'Disabling…' : 'Disable'}
                              </>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
