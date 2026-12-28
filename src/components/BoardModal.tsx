import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Trash2, X } from 'lucide-react'
import { BOARD_ACCENTS, type Board, type BoardAccent } from '../types/board'

interface BoardModalProps {
  open: boolean
  board: Board | null
  onClose: () => void
  onSave: (payload: {
    title: string
    description: string
    accent: BoardAccent
    includeStarterSections: boolean
  }) => Promise<void>
  onDelete?: (boardId: string) => Promise<void>
}

const ACCENT_KEYS = Object.keys(BOARD_ACCENTS) as BoardAccent[]

export function BoardModal({ open, board, onClose, onSave, onDelete }: BoardModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [accent, setAccent] = useState<BoardAccent>('teal')
  const [includeStarterSections, setIncludeStarterSections] = useState(true)
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setTitle(board?.title ?? '')
    setDescription(board?.description ?? '')
    setAccent(board?.accent ?? 'teal')
    setIncludeStarterSections(true)
    setConfirmDelete(false)
    setError('')
  }, [open, board])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open) {
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const handleClose = () => {
      dialog.returnValue = ''
      onClose()
    }
    dialog.addEventListener('close', handleClose)
    return () => dialog.removeEventListener('close', handleClose)
  }, [onClose])

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) {
      setError('Board title is required.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await onSave({
        title: trimmed.slice(0, 120),
        description: description.trim().slice(0, 500),
        accent,
        includeStarterSections,
      })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save board.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!board || !onDelete) return
    setSaving(true)
    setError('')
    try {
      await onDelete(board.id)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete board.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="board-modal-title"
      {...({ closedby: 'any' } as Record<string, string>)}
      className="m-auto w-[min(calc(100vw-2rem),480px)] rounded-3xl border border-line bg-surface p-0 text-ink shadow-2xl"
    >
      <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 id="board-modal-title" className="font-display text-xl font-bold text-ink">
              {board ? 'Board Settings' : 'Create New Board'}
            </h1>
            <p className="mt-1 text-xs text-ink-muted">
              {board
                ? 'Rename, customize accent color, or delete this board.'
                : 'Set up a blank workspace tailored to your team.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close board dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface-muted/60 text-ink-muted hover:text-ink cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div>
          <label
            htmlFor="board-title-input"
            className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle mb-1.5"
          >
            Board Title
          </label>
          <input
            id="board-title-input"
            type="text"
            required
            autoFocus
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Launch Roadmap"
            className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-brand"
          />
        </div>

        <div>
          <label
            htmlFor="board-desc-input"
            className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle mb-1.5"
          >
            Description (optional)
          </label>
          <textarea
            id="board-desc-input"
            rows={2}
            maxLength={500}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short summary of this board's objective..."
            className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-brand resize-y"
          />
        </div>

        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle mb-2">
            Accent Color
          </p>
          <div className="flex flex-wrap gap-2">
            {ACCENT_KEYS.map((key) => {
              const item = BOARD_ACCENTS[key]
              const selected = accent === key
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setAccent(key)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'border-brand bg-brand-soft text-ink'
                      : 'border-line bg-surface text-ink-muted hover:border-line-strong'
                  }`}
                >
                  <span className={`h-2.5 w-2.5 rounded-full ${item.dot}`} aria-hidden="true" />
                  {item.label}
                </button>
              )
            })}
          </div>
        </div>

        {!board && (
          <label className="flex items-center gap-2.5 rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={includeStarterSections}
              onChange={(e) => setIncludeStarterSections(e.target.checked)}
              className="h-4 w-4 rounded"
            />
            <span>Start with empty sections (To Do, In Progress, Done)</span>
          </label>
        )}

        {error && (
          <p role="alert" className="rounded-xl border border-amber-border bg-amber-soft px-3.5 py-2.5 text-xs font-medium text-amber">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line">
          {board && onDelete ? (
            confirmDelete ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#be123c] px-4 py-2 text-xs font-bold text-white hover:bg-[#9f1239] disabled:opacity-60 cursor-pointer"
                >
                  Confirm Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-full border border-line px-3 py-2 text-xs font-semibold text-ink-muted hover:text-ink cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-danger hover:underline cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete Board
              </button>
            )
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink-muted hover:text-ink hover:bg-surface-muted cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-brand px-5 py-2 text-xs font-bold text-brand-ink hover:bg-brand-hover disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving…' : board ? 'Save Changes' : 'Create Board'}
            </button>
          </div>
        </div>
      </form>
    </dialog>
  )
}
