import { useState, type FormEvent } from 'react'
import { ArrowRight, CheckCircle2, Mail } from 'lucide-react'

export function JoinSection() {
  const [name, setName] = useState('')
  const [interest, setInterest] = useState('Building software & systems')
  const [goal, setGoal] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!name.trim()) {
      setError('Please enter your name or callsign.')
      return
    }
    setError('')
    setSubmitted(true)
  }

  const mailtoHref = `mailto:hello@ateamnest.com?subject=${encodeURIComponent(
    `Joining ATeamNest — ${interest}`,
  )}&body=${encodeURIComponent(
    `Hi ATeamNest team,\n\nI'm ${name.trim() || '[Your Name]'}.\nFocus area: ${interest}\nWhat I want to learn or build: ${goal.trim() || '[Share your goal]'}\n`,
  )}`

  return (
    <section
      id="join"
      className="relative py-20 sm:py-28 lg:py-32 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-5xl">
        <div className="reveal-on-scroll relative overflow-hidden rounded-[2rem] border border-line bg-surface p-8 sm:p-12 lg:p-14 shadow-xl">
          {/* Decorative glow */}
          <div
            className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-brand-soft blur-3xl"
            aria-hidden="true"
          />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-amber mb-3">
                06 // Open Call
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-ink leading-[1.1]">
                Ready to build your <span className="text-brand">nest</span> with us?
              </h2>
              <p className="mt-4 text-base text-ink-muted leading-relaxed">
                Whether you already have a team or you’re looking for one, start by sharing
                what you want to learn and achieve. Because this site is 100% static on
                GitHub Pages, your note opens straight in your email client — zero tracking,
                zero middlemen.
              </p>
              <p className="mt-5 font-mono text-xs text-ink-subtle">
                Direct channel:{' '}
                <a
                  href="mailto:hello@ateamnest.com"
                  className="text-brand font-semibold underline underline-offset-4 hover:text-brand-hover"
                >
                  hello@ateamnest.com
                </a>
              </p>
            </div>

            <div className="lg:col-span-6">
              {submitted ? (
                <div className="rounded-2xl border border-brand/35 bg-brand-soft p-6 space-y-4">
                  <div className="flex items-center gap-3 text-brand">
                    <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                    <h3 className="text-lg font-bold text-ink">
                      Dispatch ready, {name.trim()}
                    </h3>
                  </div>
                  <p className="text-sm text-ink-muted leading-relaxed">
                    Click below to launch your email app with your pre-filled ATeamNest
                    intro, or edit your note anytime.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-brand-ink hover:bg-brand-hover transition-colors"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      Open Email Draft
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:bg-surface-muted transition-colors cursor-pointer"
                    >
                      Edit Note
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div>
                    <label
                      htmlFor="join-name"
                      className="block text-xs font-mono font-semibold uppercase tracking-[0.14em] text-ink-subtle mb-1.5"
                    >
                      Name or Team Name
                    </label>
                    <input
                      id="join-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value)
                        if (error) setError('')
                      }}
                      placeholder="e.g. Krishna / Weekend Builders"
                      className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-3 text-sm text-ink placeholder:text-ink-subtle focus:border-brand"
                    />
                    {error && (
                      <p role="alert" className="mt-1.5 text-xs font-medium text-amber">
                        {error}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="join-interest"
                      className="block text-xs font-mono font-semibold uppercase tracking-[0.14em] text-ink-subtle mb-1.5"
                    >
                      Primary Squad Interest
                    </label>
                    <select
                      id="join-interest"
                      value={interest}
                      onChange={(e) => setInterest(e.target.value)}
                      className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-3 text-sm text-ink focus:border-brand"
                    >
                      <option>Building software &amp; systems</option>
                      <option>Applied AI &amp; research</option>
                      <option>Product &amp; interface design</option>
                      <option>Operations &amp; leadership</option>
                      <option>Open playbooks &amp; storytelling</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="join-goal"
                      className="block text-xs font-mono font-semibold uppercase tracking-[0.14em] text-ink-subtle mb-1.5"
                    >
                      What do you want to achieve?
                    </label>
                    <textarea
                      id="join-goal"
                      rows={3}
                      value={goal}
                      onChange={(e) => setGoal(e.target.value)}
                      placeholder="Share the skill you want to learn or the project you want to ship..."
                      className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-3 text-sm text-ink placeholder:text-ink-subtle focus:border-brand resize-y"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-3.5 text-sm font-bold text-brand-ink transition-colors hover:bg-brand-hover cursor-pointer"
                  >
                    Prepare Intro Dispatch
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
