import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Trash2, X } from 'lucide-react'
import {
  CARD_LABELS,
  LABEL_STYLES,
  type BoardCard,
  type BoardSection,
  type CardLabel,
} from '../types/board'

interface CardModalProps {
  open: boolean
  card: BoardCard | null
  sections: BoardSection[]
  onClose: () => void
  onSave: (
    cardId: string,
    updates: {
      title: string
      description: string
      label: CardLabel
      due_date: string | null
      section_id: string
    },
  ) => Promise<void>
  onDelete: (cardId: string) => Promise<void>
}

export function CardModal({ open, card, sections, onClose, onSave, onDelete }: CardModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [label, setLabel] = useState<CardLabel>('')
  const [dueDate, setDueDate] = useState('')
  const [sectionId, setSectionId] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open || !card) return
    setTitle(card.title)
    setDescription(card.description)
    setLabel(card.label)
    setDueDate(card.due_date ?? '')
    setSectionId(card.section_id)
    setConfirmDelete(false)
    setError('')
  }, [open, card])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && card) {
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open, card])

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
    if (!card) return
    const trimmed = title.trim()
    if (!trimmed) {
      setError('Card title is required.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await onSave(card.id, {
        title: trimmed.slice(0, 160),
        description: description.trim().slice(0, 4000),
        label,
        due_date: dueDate || null,
        section_id: sectionId,
      })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update card.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!card) return
    setSaving(true)
    setError('')
    try {
      await onDelete(card.id)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete card.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="card-modal-title"
      {...({ closedby: 'any' } as Record<string, string>)}
      className="m-auto w-[min(calc(100vw-2rem),540px)] rounded-3xl border border-line bg-surface p-0 text-ink shadow-2xl"
    >
      <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <h1 id="card-modal-title" className="font-display text-xl font-bold text-ink">
            Edit Card
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close card dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface-muted/60 text-ink-muted hover:text-ink cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div>
          <label
            htmlFor="card-title-input"
            className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle mb-1.5"
          >
            Title
          </label>
          <input
            id="card-title-input"
            type="text"
            required
            autoFocus
            maxLength={160}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-sm font-medium text-ink focus:border-brand"
          />
        </div>

        <div>
          <label
            htmlFor="card-desc-input"
            className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle mb-1.5"
          >
            Notes / Description
          </label>
          <textarea
            id="card-desc-input"
            rows={4}
            maxLength={4000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add context, links, or checklist details..."
            className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-brand resize-y"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="card-section-select"
              className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle mb-1.5"
            >
              Section
            </label>
            <select
              id="card-section-select"
              value={sectionId}
              onChange={(e) => setSectionId(e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-brand"
            >
              {sections.map((section) => (
                <option key={section.id} value={section.id}>
                  {section.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="card-due-input"
              className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle mb-1.5"
            >
              Due Date
            </label>
            <input
              id="card-due-input"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-brand"
            />
          </div>
        </div>

        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle mb-2">
            Label
          </p>
          <div className="flex flex-wrap gap-2">
            {CARD_LABELS.map((item) => {
              const selected = label === item
              return (
                <button
                  key={item || 'none'}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setLabel(item)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
                    item
                      ? `${LABEL_STYLES[item]} ${selected ? 'ring-2 ring-brand ring-offset-1 ring-offset-surface' : 'opacity-80 hover:opacity-100'}`
                      : selected
                        ? 'border-brand bg-brand-soft text-ink'
                        : 'border-line bg-surface text-ink-muted hover:border-line-strong'
                  }`}
                >
                  {item || 'None'}
                </button>
              )
            })}
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-amber-border bg-amber-soft px-3.5 py-2.5 text-xs font-medium text-amber">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line">
          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDelete}
                disabled={saving}
                className="rounded-full bg-[#be123c] px-4 py-2 text-xs font-bold text-white hover:bg-[#9f1239] disabled:opacity-60 cursor-pointer"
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
              Delete Card
            </button>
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
              {saving ? 'Saving…' : 'Save Card'}
            </button>
          </div>
        </div>
      </form>
    </dialog>
  )
}
