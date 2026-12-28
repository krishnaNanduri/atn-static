import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  horizontalListSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable'
import { LayoutGrid, Plus, Settings2, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import {
  BOARD_ACCENTS,
  CARD_LABELS,
  type Board,
  type BoardAccent,
  type BoardCard,
  type BoardSection,
  type CardLabel,
} from '../types/board'
import { AdminUsersView } from './AdminUsersView'
import { BoardModal } from './BoardModal'
import { BoardSidebar } from './BoardSidebar'
import { CardModal } from './CardModal'
import { Navbar, type WorkspaceView } from './Navbar'
import { SortableCard } from './SortableCard'
import { SortableSection } from './SortableSection'

export function WorkspaceApp() {
  const { user, isAdmin } = useAuth()

  const [activeView, setActiveView] = useState<WorkspaceView>('boards')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [boards, setBoards] = useState<Board[]>([])
  const [activeBoardId, setActiveBoardId] = useState<string | null>(null)
  const [sections, setSections] = useState<BoardSection[]>([])
  const [cards, setCards] = useState<BoardCard[]>([])
  const [loadingBoards, setLoadingBoards] = useState(true)
  const [loadingBoardData, setLoadingBoardData] = useState(false)
  const [error, setError] = useState('')

  // Label filter
  const [labelFilter, setLabelFilter] = useState<'ALL' | Exclude<CardLabel, ''>>('ALL')

  // Inline add section state
  const [addingSection, setAddingSection] = useState(false)
  const [newSectionTitle, setNewSectionTitle] = useState('')

  // Modals
  const [boardModalOpen, setBoardModalOpen] = useState(false)
  const [editingBoard, setEditingBoard] = useState<Board | null>(null)
  const [editingCard, setEditingCard] = useState<BoardCard | null>(null)

  // Drag overlay state
  const [activeDragCard, setActiveDragCard] = useState<BoardCard | null>(null)
  const [activeDragSection, setActiveDragSection] = useState<BoardSection | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const activeBoard = useMemo(
    () => boards.find((b) => b.id === activeBoardId) ?? null,
    [boards, activeBoardId],
  )

  // Load user's boards
  const fetchBoards = useCallback(async () => {
    if (!supabase || !user) return
    setLoadingBoards(true)
    setError('')
    try {
      const { data, error: fetchError } = await supabase
        .from('boards')
        .select('*')
        .order('position', { ascending: true })
        .order('created_at', { ascending: true })

      if (fetchError) {
        setError(fetchError.message)
        return
      }
      const list = (data ?? []) as Board[]
      setBoards(list)
      setActiveBoardId((prev) =>
        prev && list.some((b) => b.id === prev) ? prev : (list[0]?.id ?? null),
      )
    } finally {
      setLoadingBoards(false)
    }
  }, [user])

  useEffect(() => {
    void fetchBoards()
  }, [fetchBoards])

  // Load sections & cards for the selected board
  const fetchBoardData = useCallback(async (boardId: string) => {
    if (!supabase) return
    setLoadingBoardData(true)
    setError('')
    try {
      const [sectionsRes, cardsRes] = await Promise.all([
        supabase
          .from('board_sections')
          .select('*')
          .eq('board_id', boardId)
          .order('position', { ascending: true })
          .order('created_at', { ascending: true }),
        supabase
          .from('board_cards')
          .select('*')
          .eq('board_id', boardId)
          .order('position', { ascending: true })
          .order('created_at', { ascending: true }),
      ])

      if (sectionsRes.error) {
        setError(sectionsRes.error.message)
        return
      }
      if (cardsRes.error) {
        setError(cardsRes.error.message)
        return
      }
      setSections((sectionsRes.data ?? []) as BoardSection[])
      setCards((cardsRes.data ?? []) as BoardCard[])
    } finally {
      setLoadingBoardData(false)
    }
  }, [])

  useEffect(() => {
    if (!activeBoardId) {
      setSections([])
      setCards([])
      return
    }
    setLabelFilter('ALL')
    void fetchBoardData(activeBoardId)
  }, [activeBoardId, fetchBoardData])

  // Board CRUD
  const handleSaveBoard = async (payload: {
    title: string
    description: string
    accent: BoardAccent
    includeStarterSections: boolean
  }) => {
    if (!supabase || !user) return

    if (editingBoard) {
      const { data, error: updateError } = await supabase
        .from('boards')
        .update({
          title: payload.title,
          description: payload.description,
          accent: payload.accent,
        })
        .eq('id', editingBoard.id)
        .select('*')
        .single<Board>()

      if (updateError) throw new Error(updateError.message)
      setBoards((prev) => prev.map((b) => (b.id === data.id ? data : b)))
      return
    }

    const { data: created, error: insertError } = await supabase
      .from('boards')
      .insert({
        owner_id: user.id,
        title: payload.title,
        description: payload.description,
        accent: payload.accent,
        position: boards.length,
      })
      .select('*')
      .single<Board>()

    if (insertError) throw new Error(insertError.message)

    if (payload.includeStarterSections) {
      const starterTitles = ['To Do', 'In Progress', 'Done']
      await supabase.from('board_sections').insert(
        starterTitles.map((title, idx) => ({
          board_id: created.id,
          owner_id: user.id,
          title,
          position: idx,
        })),
      )
    }

    setBoards((prev) => [...prev, created])
    setActiveBoardId(created.id)
  }

  const handleDeleteBoard = async (boardId: string) => {
    if (!supabase) return
    const { error: deleteError } = await supabase.from('boards').delete().eq('id', boardId)
    if (deleteError) throw new Error(deleteError.message)
    setBoards((prev) => {
      const next = prev.filter((b) => b.id !== boardId)
      if (activeBoardId === boardId) {
        setActiveBoardId(next[0]?.id ?? null)
      }
      return next
    })
  }

  // Section CRUD
  const handleAddSection = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!supabase || !user || !activeBoardId) return
    const trimmed = newSectionTitle.trim()
    if (!trimmed) return

    const { data, error: insertError } = await supabase
      .from('board_sections')
      .insert({
        board_id: activeBoardId,
        owner_id: user.id,
        title: trimmed.slice(0, 100),
        position: sections.length,
      })
      .select('*')
      .single<BoardSection>()

    if (insertError) {
      setError(insertError.message)
      return
    }
    setSections((prev) => [...prev, data])
    setNewSectionTitle('')
    setAddingSection(false)
  }

  const handleRenameSection = async (sectionId: string, title: string) => {
    if (!supabase) return
    const prevSections = sections
    setSections((prev) => prev.map((s) => (s.id === sectionId ? { ...s, title } : s)))
    const { error: updateError } = await supabase
      .from('board_sections')
      .update({ title })
      .eq('id', sectionId)

    if (updateError) {
      setSections(prevSections)
      setError(updateError.message)
    }
  }

  const handleDeleteSection = async (sectionId: string) => {
    if (!supabase) return
    const prevSections = sections
    const prevCards = cards
    setSections((prev) => prev.filter((s) => s.id !== sectionId))
    setCards((prev) => prev.filter((c) => c.section_id !== sectionId))

    const { error: deleteError } = await supabase
      .from('board_sections')
      .delete()
      .eq('id', sectionId)

    if (deleteError) {
      setSections(prevSections)
      setCards(prevCards)
      setError(deleteError.message)
    }
  }

  // Card CRUD
  const handleAddCard = async (sectionId: string, title: string) => {
    if (!supabase || !user || !activeBoardId) return
    const sectionCardCount = cards.filter((c) => c.section_id === sectionId).length
    const { data, error: insertError } = await supabase
      .from('board_cards')
      .insert({
        board_id: activeBoardId,
        section_id: sectionId,
        owner_id: user.id,
        title,
        position: sectionCardCount,
      })
      .select('*')
      .single<BoardCard>()

    if (insertError) {
      setError(insertError.message)
      return
    }
    setCards((prev) => [...prev, data])
  }

  const handleUpdateCard = async (
    cardId: string,
    updates: {
      title: string
      description: string
      label: CardLabel
      due_date: string | null
      section_id: string
    },
  ) => {
    if (!supabase) return
    const targetCard = cards.find((c) => c.id === cardId)
    if (!targetCard) return

    const movingSection = updates.section_id !== targetCard.section_id
    const nextPosition = movingSection
      ? cards.filter((c) => c.section_id === updates.section_id).length
      : targetCard.position

    const { data, error: updateError } = await supabase
      .from('board_cards')
      .update({
        title: updates.title,
        description: updates.description,
        label: updates.label,
        due_date: updates.due_date,
        section_id: updates.section_id,
        position: nextPosition,
      })
      .eq('id', cardId)
      .select('*')
      .single<BoardCard>()

    if (updateError) throw new Error(updateError.message)
    setCards((prev) => prev.map((c) => (c.id === data.id ? data : c)))
  }

  const handleDeleteCard = async (cardId: string) => {
    if (!supabase) return
    const { error: deleteError } = await supabase.from('board_cards').delete().eq('id', cardId)
    if (deleteError) throw new Error(deleteError.message)
    setCards((prev) => prev.filter((c) => c.id !== cardId))
  }

  // Persist section positions after drag
  const persistSectionPositions = async (ordered: BoardSection[]) => {
    if (!supabase) return
    const results = await Promise.all(
      ordered.map((sec, idx) =>
        supabase!.from('board_sections').update({ position: idx }).eq('id', sec.id),
      ),
    )
    const failed = results.find((r) => r.error)
    if (failed?.error) setError(failed.error.message)
  }

  // Persist card positions for affected sections after drag
  const persistCardPositions = async (nextCards: BoardCard[], affectedSectionIds: Set<string>) => {
    if (!supabase) return
    const updates: Array<{ id: string; section_id: string; position: number }> = []
    affectedSectionIds.forEach((secId) => {
      const inSection = nextCards
        .filter((c) => c.section_id === secId)
        .sort((a, b) => a.position - b.position)
      inSection.forEach((card, idx) => {
        updates.push({ id: card.id, section_id: secId, position: idx })
      })
    })
    const results = await Promise.all(
      updates.map((u) =>
        supabase!
          .from('board_cards')
          .update({ section_id: u.section_id, position: u.position })
          .eq('id', u.id),
      ),
    )
    const failed = results.find((r) => r.error)
    if (failed?.error) setError(failed.error.message)
  }

  // DnD handlers
  const handleDragStart = (event: DragStartEvent) => {
    const type = event.active.data.current?.type
    if (type === 'card') {
      const found = cards.find((c) => c.id === event.active.id)
      setActiveDragCard(found ?? null)
    } else if (type === 'section') {
      const found = sections.find((s) => s.id === event.active.id)
      setActiveDragSection(found ?? null)
    }
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    if (active.data.current?.type !== 'card') return

    const activeId = String(active.id)
    const overId = String(over.id)
    const overType = over.data.current?.type

    setCards((prev) => {
      const activeCard = prev.find((c) => c.id === activeId)
      if (!activeCard) return prev

      const targetSectionId =
        overType === 'section'
          ? overId
          : overType === 'card'
            ? prev.find((c) => c.id === overId)?.section_id
            : undefined

      if (!targetSectionId || activeCard.section_id === targetSectionId) return prev

      const targetCards = prev
        .filter((c) => c.section_id === targetSectionId)
        .sort((a, b) => a.position - b.position)
      const overIndex =
        overType === 'card'
          ? targetCards.findIndex((c) => c.id === overId)
          : targetCards.length
      const insertAt = overIndex >= 0 ? overIndex : targetCards.length

      // Move card to target section and re-index positions cleanly
      const updated = prev.map((c) =>
        c.id === activeId ? { ...c, section_id: targetSectionId } : c,
      )

      const sourceId = activeCard.section_id
      const sourceList = updated
        .filter((c) => c.section_id === sourceId)
        .sort((a, b) => a.position - b.position)
      const destWithout = updated
        .filter((c) => c.section_id === targetSectionId && c.id !== activeId)
        .sort((a, b) => a.position - b.position)
      const movedCard = updated.find((c) => c.id === activeId)!
      destWithout.splice(insertAt, 0, movedCard)

      const posMap = new Map<string, { section_id: string; position: number }>()
      sourceList.forEach((c, idx) => posMap.set(c.id, { section_id: sourceId, position: idx }))
      destWithout.forEach((c, idx) => posMap.set(c.id, { section_id: targetSectionId, position: idx }))

      return updated.map((c) => {
        const mapped = posMap.get(c.id)
        return mapped ? { ...c, ...mapped } : c
      })
    })
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    const draggedCard = activeDragCard
    setActiveDragCard(null)
    setActiveDragSection(null)

    if (!over) return

    const activeType = active.data.current?.type
    const activeId = String(active.id)
    const overId = String(over.id)

    if (activeType === 'section') {
      if (activeId === overId) return
      const oldIndex = sections.findIndex((s) => s.id === activeId)
      const newIndex = sections.findIndex((s) => s.id === overId)
      if (oldIndex < 0 || newIndex < 0) return

      const reordered = arrayMove(sections, oldIndex, newIndex).map((s, idx) => ({
        ...s,
        position: idx,
      }))
      setSections(reordered)
      void persistSectionPositions(reordered)
      return
    }

    if (activeType === 'card') {
      const currentCard = cards.find((c) => c.id === activeId)
      if (!currentCard) return

      const affected = new Set<string>([currentCard.section_id])
      if (draggedCard && draggedCard.section_id !== currentCard.section_id) {
        affected.add(draggedCard.section_id)
      }

      const sectionCards = cards
        .filter((c) => c.section_id === currentCard.section_id)
        .sort((a, b) => a.position - b.position)
      const oldIdx = sectionCards.findIndex((c) => c.id === activeId)
      const newIdx = sectionCards.findIndex((c) => c.id === overId)

      let nextCards = cards
      if (oldIdx >= 0 && newIdx >= 0 && oldIdx !== newIdx) {
        const reorderedSection = arrayMove(sectionCards, oldIdx, newIdx)
        const posMap = new Map<string, number>()
        reorderedSection.forEach((c, idx) => posMap.set(c.id, idx))
        nextCards = cards.map((c) =>
          posMap.has(c.id) ? { ...c, position: posMap.get(c.id)! } : c,
        )
        setCards(nextCards)
      }

      void persistCardPositions(nextCards, affected)
    }
  }

  const visibleCardsBySection = useMemo(() => {
    const map = new Map<string, BoardCard[]>()
    sections.forEach((s) => map.set(s.id, []))
    cards.forEach((card) => {
      if (labelFilter !== 'ALL' && card.label !== labelFilter) return
      const bucket = map.get(card.section_id)
      if (bucket) bucket.push(card)
    })
    map.forEach((list) => list.sort((a, b) => a.position - b.position))
    return map
  }, [sections, cards, labelFilter])

  const activeAccent = activeBoard ? BOARD_ACCENTS[activeBoard.accent] : BOARD_ACCENTS.teal
  const showingAdmin = isAdmin && activeView === 'admin'

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <Navbar
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        activeView={showingAdmin ? 'admin' : 'boards'}
        onSelectView={(view) => {
          if (view === 'admin' && !isAdmin) return
          setActiveView(view)
        }}
      />

      {showingAdmin ? (
        <main id="main-content" className="flex-1 overflow-y-auto">
          <AdminUsersView />
        </main>
      ) : (
      <div className="flex-1 flex flex-col sm:flex-row min-h-0">
        <BoardSidebar
          open={sidebarOpen}
          boards={boards}
          activeBoardId={activeBoardId}
          onSelectBoard={(id) => setActiveBoardId(id)}
          onCreateBoard={() => {
            setEditingBoard(null)
            setBoardModalOpen(true)
          }}
          onEditBoard={(board) => {
            setEditingBoard(board)
            setBoardModalOpen(true)
          }}
        />

        <main id="main-content" className="flex-1 min-w-0 flex flex-col">
          {error && (
            <div
              role="alert"
              className="mx-4 mt-4 flex items-center justify-between gap-3 rounded-xl border border-amber-border bg-amber-soft px-4 py-2.5 text-xs font-medium text-amber"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setError('')}
                aria-label="Dismiss error"
                className="cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {loadingBoards ? (
            <div className="flex-1 flex items-center justify-center p-12 text-sm text-ink-muted">
              Loading your workspace…
            </div>
          ) : !activeBoard ? (
            <div className="flex-1 flex items-center justify-center p-6">
              <div className="max-w-md w-full rounded-3xl border border-line bg-surface p-8 text-center shadow-sm space-y-5">
                <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                  <LayoutGrid className="h-7 w-7" aria-hidden="true" />
                </div>
                <div>
                  <h1 className="font-display text-2xl font-bold text-ink">
                    Create your first board
                  </h1>
                  <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                    Your workspace is clean and private. Add a board to organize custom
                    sections and draggable cards for your team.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingBoard(null)
                    setBoardModalOpen(true)
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-bold text-brand-ink hover:bg-brand-hover transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  New Board
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Active board header bar */}
              <div className="relative border-b border-line bg-surface/65 px-4 sm:px-6 py-3.5">
                <div
                  className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${activeAccent.strip}`}
                  aria-hidden="true"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`h-3 w-3 rounded-full shrink-0 ${activeAccent.dot}`}
                        aria-hidden="true"
                      />
                      <h1 className="font-display text-xl sm:text-2xl font-bold text-ink truncate">
                        {activeBoard.title}
                      </h1>
                      <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 font-mono text-[11px] font-semibold text-ink-subtle">
                        {cards.length} {cards.length === 1 ? 'card' : 'cards'}
                      </span>
                    </div>
                    {activeBoard.description && (
                      <p className="mt-1 text-xs sm:text-sm text-ink-muted truncate max-w-2xl">
                        {activeBoard.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Filter cards by label"
                      value={labelFilter}
                      onChange={(e) =>
                        setLabelFilter(e.target.value as 'ALL' | Exclude<CardLabel, ''>)
                      }
                      className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink focus:border-brand"
                    >
                      <option value="ALL">All Labels</option>
                      {CARD_LABELS.filter(Boolean).map((lbl) => (
                        <option key={lbl} value={lbl}>
                          {lbl}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingBoard(activeBoard)
                        setBoardModalOpen(true)
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink-muted hover:border-line-strong hover:text-ink cursor-pointer"
                    >
                      <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Board Settings
                    </button>
                  </div>
                </div>
              </div>

              {/* Horizontal Trello-style canvas */}
              <div className="flex-1 overflow-x-auto overflow-y-hidden p-4 sm:p-6">
                {loadingBoardData ? (
                  <div className="py-12 text-center text-sm text-ink-muted">
                    Loading board…
                  </div>
                ) : (
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCorners}
                    onDragStart={handleDragStart}
                    onDragOver={handleDragOver}
                    onDragEnd={handleDragEnd}
                  >
                    <div className="flex items-start gap-4 pb-4 min-h-full">
                      <SortableContext
                        items={sections.map((s) => s.id)}
                        strategy={horizontalListSortingStrategy}
                      >
                        {sections.map((section) => (
                          <SortableSection
                            key={section.id}
                            section={section}
                            cards={visibleCardsBySection.get(section.id) ?? []}
                            onAddCard={handleAddCard}
                            onEditCard={(card) => setEditingCard(card)}
                            onRenameSection={handleRenameSection}
                            onDeleteSection={handleDeleteSection}
                          />
                        ))}
                      </SortableContext>

                      {/* Add Section column */}
                      <div className="w-[280px] shrink-0">
                        {addingSection ? (
                          <form
                            onSubmit={handleAddSection}
                            className="rounded-3xl border border-line bg-surface p-3.5 shadow-sm space-y-2.5"
                          >
                            <input
                              type="text"
                              autoFocus
                              maxLength={100}
                              value={newSectionTitle}
                              onChange={(e) => setNewSectionTitle(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Escape') {
                                  setAddingSection(false)
                                  setNewSectionTitle('')
                                }
                              }}
                              placeholder="Section title…"
                              className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-brand"
                            />
                            <div className="flex items-center gap-2">
                              <button
                                type="submit"
                                disabled={!newSectionTitle.trim()}
                                className="rounded-full bg-brand px-4 py-1.5 text-xs font-bold text-brand-ink hover:bg-brand-hover disabled:opacity-50 cursor-pointer"
                              >
                                Add Section
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setAddingSection(false)
                                  setNewSectionTitle('')
                                }}
                                aria-label="Cancel adding section"
                                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-ink-subtle hover:bg-surface-muted hover:text-ink cursor-pointer"
                              >
                                <X className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          </form>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setAddingSection(true)}
                            className="flex w-full items-center gap-2 rounded-3xl border border-dashed border-line-strong bg-surface-muted/45 px-4 py-3.5 text-sm font-semibold text-ink-muted transition-colors hover:border-brand hover:bg-brand-soft/40 hover:text-ink cursor-pointer"
                          >
                            <Plus className="h-4 w-4 text-brand" aria-hidden="true" />
                            Add another section
                          </button>
                        )}
                      </div>
                    </div>

                    <DragOverlay>
                      {activeDragCard ? (
                        <SortableCard
                          card={activeDragCard}
                          onEdit={() => {}}
                          overlay
                        />
                      ) : activeDragSection ? (
                        <SortableSection
                          section={activeDragSection}
                          cards={visibleCardsBySection.get(activeDragSection.id) ?? []}
                          onAddCard={async () => {}}
                          onEditCard={() => {}}
                          onRenameSection={async () => {}}
                          onDeleteSection={async () => {}}
                          overlay
                        />
                      ) : null}
                    </DragOverlay>
                  </DndContext>
                )}
              </div>
            </>
          )}
        </main>
      </div>
      )}

      <BoardModal
        open={boardModalOpen}
        board={editingBoard}
        onClose={() => {
          setBoardModalOpen(false)
          setEditingBoard(null)
        }}
        onSave={handleSaveBoard}
        onDelete={handleDeleteBoard}
      />

      <CardModal
        open={Boolean(editingCard)}
        card={editingCard}
        sections={sections}
        onClose={() => setEditingCard(null)}
        onSave={handleUpdateCard}
        onDelete={handleDeleteCard}
      />
    </div>
  )
}
