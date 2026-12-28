import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { AlignLeft, Calendar, GripVertical } from 'lucide-react'
import { LABEL_STYLES, type BoardCard } from '../types/board'

interface SortableCardProps {
  card: BoardCard
  onEdit: (card: BoardCard) => void
  overlay?: boolean
}

export function SortableCard({ card, onEdit, overlay = false }: SortableCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: {
      type: 'card',
      card,
      sectionId: card.section_id,
    },
    disabled: overlay,
  })

  const style = overlay
    ? undefined
    : {
        transform: CSS.Transform.toString(transform),
        transition,
      }

  const formattedDue = card.due_date
    ? new Date(`${card.due_date}T00:00:00`).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      })
    : null

  return (
    <div
      ref={overlay ? undefined : setNodeRef}
      style={style}
      className={`group rounded-2xl border bg-surface p-3.5 text-left transition-colors ${
        overlay
          ? 'border-brand shadow-2xl rotate-2 cursor-grabbing w-[280px]'
          : isDragging
            ? 'border-dashed border-brand/60 bg-brand-soft/40 opacity-45'
            : 'border-line shadow-xs hover:border-line-strong'
      }`}
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={() => onEdit(card)}
          className="flex-1 text-left min-w-0 cursor-pointer focus-visible:outline-offset-2 rounded-md"
        >
          {card.label && (
            <span
              className={`mb-2 inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide ${LABEL_STYLES[card.label]}`}
            >
              {card.label}
            </span>
          )}
          <p className="text-sm font-semibold leading-snug text-ink break-words">
            {card.title}
          </p>
        </button>

        <button
          type="button"
          {...(overlay ? {} : attributes)}
          {...(overlay ? {} : listeners)}
          aria-label={`Drag card ${card.title}`}
          title="Drag to reorder or move"
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-ink-subtle opacity-65 hover:bg-surface-muted hover:text-ink hover:opacity-100 cursor-grab active:cursor-grabbing touch-none"
        >
          <GripVertical className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {(card.description || formattedDue) && (
        <button
          type="button"
          onClick={() => onEdit(card)}
          className="mt-2.5 flex w-full flex-wrap items-center gap-3 text-[11px] font-mono text-ink-subtle cursor-pointer"
        >
          {formattedDue && (
            <span className="inline-flex items-center gap-1 rounded-md bg-surface-muted px-2 py-0.5">
              <Calendar className="h-3 w-3 text-brand" aria-hidden="true" />
              {formattedDue}
            </span>
          )}
          {card.description && (
            <span className="inline-flex items-center gap-1" title="Has notes">
              <AlignLeft className="h-3 w-3" aria-hidden="true" />
              Notes
            </span>
          )}
        </button>
      )}
    </div>
  )
}
