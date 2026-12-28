import { useState } from 'react'
import { Plus, Search, Settings2 } from 'lucide-react'
import { BOARD_ACCENTS, type Board } from '../types/board'

interface BoardSidebarProps {
  open: boolean
  boards: Board[]
  activeBoardId: string | null
  onSelectBoard: (boardId: string) => void
  onCreateBoard: () => void
  onEditBoard: (board: Board) => void
}

export function BoardSidebar({
  open,
  boards,
  activeBoardId,
  onSelectBoard,
  onCreateBoard,
  onEditBoard,
}: BoardSidebarProps) {
  const [search, setSearch] = useState('')

  if (!open) return null

  const filtered = search.trim()
    ? boards.filter((b) => b.title.toLowerCase().includes(search.trim().toLowerCase()))
    : boards

  return (
    <aside
      aria-label="Your boards"
      className="w-full sm:w-64 lg:w-72 shrink-0 border-b sm:border-b-0 sm:border-r border-line bg-surface/80 flex flex-col max-h-[260px] sm:max-h-[calc(100vh-4rem)]"
    >
      <div className="p-4 border-b border-line space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-subtle">
            Boards ({boards.length})
          </h2>
          <button
            type="button"
            onClick={onCreateBoard}
            className="inline-flex items-center gap-1 rounded-full bg-brand px-3 py-1 text-xs font-bold text-brand-ink hover:bg-brand-hover transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New
          </button>
        </div>

        {boards.length > 2 && (
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-subtle"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter boards…"
              aria-label="Filter boards"
              className="w-full rounded-xl border border-line bg-canvas pl-8 pr-3 py-1.5 text-xs text-ink placeholder:text-ink-subtle focus:border-brand"
            />
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto p-2.5 space-y-1" aria-label="Boards list">
        {filtered.length === 0 ? (
          <p className="px-3 py-4 text-xs text-ink-subtle text-center">
            {boards.length === 0 ? 'No boards yet.' : 'No matching boards.'}
          </p>
        ) : (
          filtered.map((board) => {
            const active = board.id === activeBoardId
            const accent = BOARD_ACCENTS[board.accent] ?? BOARD_ACCENTS.teal
            return (
              <div
                key={board.id}
                className={`group flex items-center gap-1.5 rounded-xl px-2 py-1.5 transition-colors ${
                  active
                    ? 'bg-brand-soft text-ink'
                    : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectBoard(board.id)}
                  className="flex flex-1 items-center gap-2.5 min-w-0 text-left py-1 cursor-pointer"
                >
                  <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${accent.dot}`} aria-hidden="true" />
                  <span className={`text-sm truncate ${active ? 'font-bold text-ink' : 'font-medium'}`}>
                    {board.title}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onEditBoard(board)}
                  aria-label={`Settings for ${board.title}`}
                  title="Board settings"
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink-subtle opacity-70 hover:bg-surface hover:text-ink hover:opacity-100 cursor-pointer"
                >
                  <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )
          })
        )}
      </nav>
    </aside>
  )
}
