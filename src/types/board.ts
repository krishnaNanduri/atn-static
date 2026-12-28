export type BoardAccent = 'teal' | 'amber' | 'slate' | 'emerald' | 'rose'

export type CardLabel = '' | 'Urgent' | 'Learning' | 'Build' | 'Review' | 'Done'

export interface Board {
  id: string
  owner_id: string
  title: string
  description: string
  accent: BoardAccent
  position: number
  created_at: string
  updated_at: string
}

export interface BoardSection {
  id: string
  board_id: string
  owner_id: string
  title: string
  position: number
  created_at: string
  updated_at: string
}

export interface BoardCard {
  id: string
  board_id: string
  section_id: string
  owner_id: string
  title: string
  description: string
  label: CardLabel
  due_date: string | null
  position: number
  created_at: string
  updated_at: string
}

export const BOARD_ACCENTS: Record<
  BoardAccent,
  { label: string; dot: string; strip: string }
> = {
  teal: { label: 'Teal', dot: 'bg-[#0f5e56]', strip: 'from-[#0f5e56] to-[#4fd1be]' },
  amber: { label: 'Amber', dot: 'bg-[#b45309]', strip: 'from-[#b45309] to-[#f5b041]' },
  slate: { label: 'Slate', dot: 'bg-[#334155]', strip: 'from-[#334155] to-[#94a3b8]' },
  emerald: { label: 'Emerald', dot: 'bg-[#047857]', strip: 'from-[#047857] to-[#34d399]' },
  rose: { label: 'Rose', dot: 'bg-[#be123c]', strip: 'from-[#be123c] to-[#fb7185]' },
}

export const CARD_LABELS: CardLabel[] = ['', 'Urgent', 'Learning', 'Build', 'Review', 'Done']

export const LABEL_STYLES: Record<Exclude<CardLabel, ''>, string> = {
  Urgent: 'label-urgent',
  Learning: 'label-learning',
  Build: 'label-build',
  Review: 'label-review',
  Done: 'label-done',
}
