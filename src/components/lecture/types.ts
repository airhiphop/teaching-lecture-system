export type LecturePageSlot = 'main' | 'left' | 'right' | 'top' | 'bottom' | 'aside'

export interface LecturePageItem {
  blockId: string
  slot?: LecturePageSlot
  order: number
}

export interface LecturePageData {
  id: string
  title?: string
  layout: 'stack' | 'two-column' | 'grid' | 'focus' | 'board'
  align?: 'left' | 'center' | 'right'
  valign?: 'top' | 'center' | 'bottom'
  settings?: {
    gap?: 'compact' | 'normal' | 'loose'
    scroll?: boolean
  }
  items: LecturePageItem[]
}

export type LectureBlockType =
  | 'text'
  | 'definition'
  | 'theorem'
  | 'property'
  | 'corollary'
  | 'example'
  | 'practice'
  | 'tip'
  | 'warning'
  | 'note'
  | 'summary'

export type LectureAttachmentType = 'proof' | 'answer' | 'explanation' | 'reference'

export type LectureRowLayout = 'stack' | 'inline' | 'two-column' | 'grid'

export type LectureContentNodeType =
  | 'text'
  | 'choices'
  | 'table'
  | 'image'
  | 'parts'
  | 'space'
  | 'group'

export type LectureChoicesColumns = 'auto' | 1 | 2 | 4

export interface LectureChoiceItemData {
  label: string
  text: string
}

export type LecturePartsColumns = 1 | 2 | 4
export type LecturePartsLabelStyle = '(1)' | '1.' | 'a.' | 'i.' | 'I.'

export interface LectureTextNodeData {
  type: 'text'
  text: string | string[]
}

export interface LectureChoicesNodeData {
  type: 'choices'
  columns: LectureChoicesColumns
  items: LectureChoiceItemData[]
}

export interface LectureImageNodeData {
  type: 'image'
  src: string
  alt?: string
  width?: string
  scale?: number
  caption?: false | 'auto' | string
}

export interface LectureSpaceNodeData {
  type: 'space'
  height?: 'compact' | 'normal' | 'loose' | string
}

export interface LectureGroupNodeData {
  type: 'group'
  children: LectureBlockRowData[]
}

export interface LectureTableColumnData {
  id: string
  header?: string
  width?: string
  align?: 'left' | 'center' | 'right'
}

export interface LectureTableRowData {
  id: string
  height?: string
  align?: 'left' | 'center' | 'right'
  valign?: 'top' | 'middle' | 'bottom'
  background?: string
  fontStyle?: 'normal' | 'bold'
}

export interface LectureTableCellData {
  id: string
  row: string
  column: string
  rowspan?: number
  colspan?: number
  align?: 'left' | 'center' | 'right'
  valign?: 'top' | 'middle' | 'bottom'
  background?: string
  fontStyle?: 'normal' | 'bold'
  children: LectureBlockRowData[]
}

export interface LectureTableNodeData {
  type: 'table'
  table: {
    title?: string
    columns: LectureTableColumnData[]
    rows: LectureTableRowData[]
    cells: LectureTableCellData[]
  }
}

export interface LecturePartItemData {
  id: string
  label: string
  children: LectureBlockRowData[]
}

export interface LecturePartsNodeData {
  type: 'parts'
  columns: LecturePartsColumns
  labelStyle: LecturePartsLabelStyle
  items: LecturePartItemData[]
}

export type LectureContentNodeData =
  | LectureTextNodeData
  | LectureChoicesNodeData
  | LectureTableNodeData
  | LectureImageNodeData
  | LecturePartsNodeData
  | LectureSpaceNodeData
  | LectureGroupNodeData

export interface LectureBlockRowData {
  type: 'row'
  layout?: LectureRowLayout
  columns?: string[]
  gap?: 'compact' | 'normal' | 'loose'
  items: LectureContentNodeData[]
}

export interface LectureAttachmentData {
  id: string
  type: LectureAttachmentType
  title?: string
  defaultCollapsed?: boolean
  children: LectureBlockRowData[]
}

export interface LectureBlockData {
  id: string
  type: LectureBlockType
  title?: string
  number?: string
  children: LectureBlockRowData[]
  attachments?: LectureAttachmentData[]
}

export interface LectureContentMeta {
  id: string
  title: string
  subtitle: string
  courseId: string
  volumeId: string
  type: string
  version: number
}

export interface LectureContentBody {
  meta: LectureContentMeta
  title?: string
  subtitle?: string
  pages: LecturePageData[]
  unifiedBlocks: LectureBlockData[]
}
