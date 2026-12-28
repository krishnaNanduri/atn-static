import { useState, type FormEvent } from 'react'
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Check, GripHorizontal, Plus, Trash2, X } from 'lucide-react'
import type { BoardCard, BoardSection } from '../types/board'
import { SortableCard } from './SortableCard'

interface SortableSectionProps {
  section: BoardSection
  cards: BoardCard[]
  onAddCard: (sectionId: string, title: string) => Promise<void>
  onEditCard: (card: BoardCard) => void
  onRenameSection: (sectionId: string, title: string) => Promise<void>
  onDeleteSection: (sectionId: string) => Promise<void>
  overlay?: boolean
}

export function SortableSection({
  section,
  cards,
  onAddCard,
  onEditCard,
  onRenameSection,
  onDeleteSection,
  overlay = false,
}: SortableSectionProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: section.id,
    data: {
      type: 'section',
      section,
    },
    disabled: overlay,
  })

  const [adding, setAdding] = useState(false)
  const [newCardTitle, setNewCardTitle] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [editingTitle, setEditingTitle] = useState(false)
  const [titleDraft, setTitleDraft] = useState(section.title)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const style = overlay
    ? undefined
    : {
        transform: CSS.Transform.toString(transform),
        transition,
      }

  const handleAddSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmed = newCardTitle.trim()
    if (!trimmed) return
    setSubmitting(true)
    try {
      await onAddCard(section.id, trimmed.slice(0, 160))
      setNewCardTitle('')
      setAdding(false)
    } finally {
      setSubmitting(false)
    }
  }

  const handleRenameSubmit = async () => {
    const trimmed = titleDraft.trim()
    setEditingTitle(false)
    if (!trimmed || trimmed === section.title) {
      setTitleDraft(section.title)
      return
    }
    await onRenameSection(section.id, trimmed.slice(0, 100))
  }

  return (
    <section
      ref={overlay ? undefined : setNodeRef}
      style={style}
      aria-label={`Section ${section.title}`}
      className={`flex w-[300px] shrink-0 flex-col rounded-3xl border bg-surface-muted/75 max-h-[calc(100vh-13.5rem)] ${
        overlay
          ? 'border-brand shadow-2xl rotate-1 opacity-95'
          : isDragging
            ? 'border-dashed border-brand/60 opacity-45'
            : 'border-line'
      }`}
    >
      {/* Section header */}
      <div className="flex items-center gap-2 px-3.5 pt-3.5 pb-2.5">
        <button
          type="button"
          {...(overlay ? {} : attributes)}
          {...(overlay ? {} : listeners)}
          aria-label={`Reorder section ${section.title}`}
          title="Drag to reorder section"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink-subtle hover:bg-surface hover:text-ink cursor-grab active:cursor-grabbing touch-none"
        >
          <GripHorizontal className="h-4 w-4" aria-hidden="true" />
        </button>

        {editingTitle ? (
          <div className="flex flex-1 items-center gap-1 min-w-0">
            <input
              type="text"
              autoFocus
              maxLength={100}
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              onBlur={handleRenameSubmit}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  void handleRenameSubmit()
                }
                if (e.key === 'Escape') {
                  setTitleDraft(section.title)
                  setEditingTitle(false)
                }
              }}
              aria-label="Rename section"
              className="w-full rounded-lg border border-brand bg-surface px-2 py-1 text-sm font-bold text-ink"
            />
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleRenameSubmit}
              aria-label="Save section name"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand text-brand-ink cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setTitleDraft(section.title)
              setEditingTitle(true)
            }}
            title="Click to rename section"
            className="flex flex-1 items-center gap-2 min-w-0 text-left rounded-lg px-1.5 py-1 hover:bg-surface/70 cursor-pointer"
          >
            <h2 className="font-display text-sm font-bold text-ink truncate">
              {section.title}
            </h2>
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-surface px-1.5 font-mono text-[10px] font-semibold text-ink-subtle border border-line">
              {cards.length}
            </span>
          </button>
        )}

        {confirmDelete ? (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => void onDeleteSection(section.id)}
              className="rounded-lg bg-[#be123c] px-2 py-1 text-[10px] font-bold text-white cursor-pointer"
              title="Confirm delete section and its cards"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              aria-label="Cancel section delete"
              className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-ink-subtle hover:bg-surface cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            aria-label={`Delete section ${section.title}`}
            title="Delete section"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink-subtle hover:bg-surface hover-text-danger cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Scrollable droppable card stack */}
      <div className="flex-1 overflow-y-auto px-3 pb-2 space-y-2.5 min-h-[72px]">
        <SortableContext
          items={cards.map((c) => c.id)}
          strategy={verticalListSortingStrategy}
        >
          {cards.map((card) => (
            <SortableCard
              key={card.id}
              card={card}
              onEdit={onEditCard}
              overlay={overlay}
            />
          ))}
        </SortableContext>

        {cards.length === 0 && !adding && (
          <div className="rounded-2xl border border-dashed border-line-strong/60 px-3 py-6 text-center text-xs text-ink-subtle">
            Drop cards here
          </div>
        )}
      </div>

      {/* Footer quick-add card */}
      <div className="p-3 pt-1">
        {adding ? (
          <form onSubmit={handleAddSubmit} className="space-y-2 rounded-2xl border border-line bg-surface p-2.5">
            <input
              type="text"
              autoFocus
              maxLength={160}
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setAdding(false)
                  setNewCardTitle('')
                }
              }}
              placeholder="Card title…"
              className="w-full rounded-lg border border-line-strong bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-brand"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={submitting || !newCardTitle.trim()}
                className="rounded-full bg-brand px-4 py-1.5 text-xs font-bold text-brand-ink hover:bg-brand-hover disabled:opacity-50 cursor-pointer"
              >
                {submitting ? 'Adding…' : 'Add Card'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAdding(false)
                  setNewCardTitle('')
                }}
                aria-label="Cancel adding card"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-ink-subtle hover:bg-surface-muted hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-ink-muted transition-colors hover:bg-surface hover:text-ink cursor-pointer"
          >
            <Plus className="h-4 w-4 text-brand" aria-hidden="true" />
            Add a card
          </button>
        )}
      </div>
    </section>
  )
}
