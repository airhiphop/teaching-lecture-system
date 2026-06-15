import type { LoadedCourseContent } from '../../composables/useCourseContent'
import type {
  LectureAttachmentData,
  LectureBlockRowData,
  LectureBlockData,
  LectureBlockType,
  LectureChoicesColumns,
  LectureContentNodeData,
  LectureContentNodeType,
  LectureContentBody,
  LectureContentMeta,
  LecturePageData,
  LecturePageSlot,
  LecturePartsColumns,
  LecturePartsLabelStyle,
  LectureRowLayout,
} from './types'

const blockTypes = new Set<LectureBlockType>([
  'text',
  'definition',
  'theorem',
  'property',
  'corollary',
  'example',
  'practice',
  'tip',
  'warning',
  'note',
  'summary',
])

const contentNodeTypes = new Set<LectureContentNodeType>([
  'text',
  'choices',
  'table',
  'image',
  'parts',
  'space',
  'group',
])

const rowLayouts = new Set<LectureRowLayout>(['stack', 'inline', 'two-column', 'grid'])
const choicesColumnOptions = new Set<LectureChoicesColumns>(['auto', 1, 2, 4])
const partColumns = new Set<LecturePartsColumns>([1, 2, 4])
const partLabelStyles = new Set<LecturePartsLabelStyle>(['(1)', '1.', 'a.', 'i.', 'I.'])
const numberedBlockTypes = new Set<LectureBlockType>([
  'definition',
  'theorem',
  'corollary',
  'example',
])

function chapterNumberFromContentId(contentId: string) {
  const match = contentId.match(/-(?:ch|sec|subsec|topic|explore|read|modeling)-(\d{2})/)
  if (!match) return ''

  return String(Number(match[1]))
}

function normalizeContentMeta(body: Record<string, unknown>, content: LoadedCourseContent): LectureContentMeta {
  const rawMeta = body.meta && typeof body.meta === 'object'
    ? body.meta as Record<string, unknown>
    : {}

  return {
    id: typeof rawMeta.id === 'string' ? rawMeta.id : content.meta.id,
    title: typeof rawMeta.title === 'string' ? rawMeta.title : content.meta.title,
    subtitle: typeof rawMeta.subtitle === 'string' ? rawMeta.subtitle : '',
    courseId: typeof rawMeta.courseId === 'string' ? rawMeta.courseId : '',
    volumeId: typeof rawMeta.volumeId === 'string' ? rawMeta.volumeId : content.meta.volumeId,
    type: typeof rawMeta.type === 'string' ? rawMeta.type : content.meta.type,
    version: typeof rawMeta.version === 'number' ? rawMeta.version : 1,
  }
}

function normalizeContentNode(node: unknown): LectureContentNodeData | null {
  if (!node || typeof node !== 'object') return null

  const rawNode = node as Record<string, unknown>
  if (typeof rawNode.type !== 'string' || !contentNodeTypes.has(rawNode.type as LectureContentNodeType)) {
    return null
  }

  const type = rawNode.type as LectureContentNodeType

  if (type === 'choices') return normalizeChoicesNode(rawNode)
  if (type === 'parts') return normalizePartsNode(rawNode)
  if (type === 'table') return normalizeTableNode(rawNode)
  if (type === 'image') return normalizeImageNode(rawNode)
  if (type === 'group') return { type, children: normalizeRows(rawNode.children) }
  if (type === 'space') {
    return { type, height: typeof rawNode.height === 'string' ? rawNode.height : 'normal' }
  }

  return {
    type: 'text',
    text: typeof rawNode.text === 'string' || Array.isArray(rawNode.text) ? rawNode.text : '',
  }
}

function normalizeChoicesNode(rawNode: Record<string, unknown>): LectureContentNodeData {
  const rawColumns = rawNode.columns
  const columns = choicesColumnOptions.has(rawColumns as LectureChoicesColumns)
    ? rawColumns as LectureChoicesColumns
    : 'auto'
  const rawItems = Array.isArray(rawNode.items) ? rawNode.items : []
  const items = rawItems
    .map((item) => {
      if (!item || typeof item !== 'object') return null

      const rawItem = item as Record<string, unknown>
      if (typeof rawItem.text !== 'string') return null

      return {
        label: typeof rawItem.label === 'string' ? rawItem.label : '',
        text: rawItem.text,
      }
    })
    .filter((item): item is { label: string, text: string } => Boolean(item))

  return { type: 'choices', columns, items }
}

function normalizePartsNode(rawNode: Record<string, unknown>): LectureContentNodeData {
  const rawColumns = rawNode.columns
  const rawLabelStyle = rawNode.labelStyle
  const rawItems = Array.isArray(rawNode.items) ? rawNode.items : []
  const items = rawItems
    .map((item, index) => {
      if (!item || typeof item !== 'object') return null

      const rawItem = item as Record<string, unknown>
      return {
        id: typeof rawItem.id === 'string' ? rawItem.id : `part_${index + 1}`,
        label: typeof rawItem.label === 'string' ? rawItem.label : String(index + 1),
        children: normalizeRows(rawItem.children),
      }
    })
    .filter((item): item is { id: string, label: string, children: LectureBlockRowData[] } => Boolean(item))

  return {
    type: 'parts',
    columns: partColumns.has(rawColumns as LecturePartsColumns) ? rawColumns as LecturePartsColumns : 1,
    labelStyle: partLabelStyles.has(rawLabelStyle as LecturePartsLabelStyle)
      ? rawLabelStyle as LecturePartsLabelStyle
      : '(1)',
    items,
  }
}

function normalizeTableNode(rawNode: Record<string, unknown>): LectureContentNodeData {
  const rawTable = rawNode.table && typeof rawNode.table === 'object'
    ? rawNode.table as Record<string, unknown>
    : {}

  return {
    type: 'table',
    table: {
      title: typeof rawTable.title === 'string' ? rawTable.title : undefined,
      columns: Array.isArray(rawTable.columns)
        ? rawTable.columns
          .filter((column): column is Record<string, unknown> => Boolean(column) && typeof column === 'object')
          .map((column, index) => ({
            id: typeof column.id === 'string' ? column.id : `c${index + 1}`,
            header: typeof column.header === 'string' ? column.header : undefined,
            width: typeof column.width === 'string' ? column.width : undefined,
            align: column.align === 'left' || column.align === 'center' || column.align === 'right'
              ? column.align
              : undefined,
          }))
        : [],
      rows: Array.isArray(rawTable.rows)
        ? rawTable.rows
          .filter((row): row is Record<string, unknown> => Boolean(row) && typeof row === 'object')
          .map((row, index) => ({
            id: typeof row.id === 'string' ? row.id : `r${index + 1}`,
            height: typeof row.height === 'string' ? row.height : undefined,
            align: row.align === 'left' || row.align === 'center' || row.align === 'right'
              ? row.align
              : undefined,
            valign: row.valign === 'top' || row.valign === 'middle' || row.valign === 'bottom'
              ? row.valign
              : undefined,
            background: typeof row.background === 'string' ? row.background : undefined,
            fontStyle: row.fontStyle === 'bold' ? 'bold' : undefined,
          }))
        : [],
      cells: Array.isArray(rawTable.cells)
        ? rawTable.cells
          .filter((cell): cell is Record<string, unknown> => Boolean(cell) && typeof cell === 'object')
          .map((cell, index) => ({
            id: typeof cell.id === 'string' ? cell.id : `cell_${index + 1}`,
            row: typeof cell.row === 'string' ? cell.row : '',
            column: typeof cell.column === 'string' ? cell.column : '',
            rowspan: typeof cell.rowspan === 'number' ? cell.rowspan : undefined,
            colspan: typeof cell.colspan === 'number' ? cell.colspan : undefined,
            align: cell.align === 'left' || cell.align === 'center' || cell.align === 'right'
              ? cell.align
              : undefined,
            valign: cell.valign === 'top' || cell.valign === 'middle' || cell.valign === 'bottom'
              ? cell.valign
              : undefined,
            background: typeof cell.background === 'string' ? cell.background : undefined,
            fontStyle: cell.fontStyle === 'bold' ? 'bold' : undefined,
            children: normalizeRows(cell.children),
          }))
        : [],
    },
  }
}

function normalizeImageNode(rawNode: Record<string, unknown>): LectureContentNodeData | null {
  if (typeof rawNode.src !== 'string') return null

  return {
    type: 'image',
    src: rawNode.src,
    alt: typeof rawNode.alt === 'string' ? rawNode.alt : '',
    width: typeof rawNode.width === 'string' ? rawNode.width : undefined,
    scale: typeof rawNode.scale === 'number' ? rawNode.scale : undefined,
    caption: typeof rawNode.caption === 'string' || rawNode.caption === false
      ? rawNode.caption
      : false,
  }
}

function normalizeRow(row: unknown, index: number): LectureBlockRowData | null {
  if (!row || typeof row !== 'object') return null

  const rawRow = row as Record<string, unknown>
  if (rawRow.type !== 'row' || !Array.isArray(rawRow.items)) return null

  const items = rawRow.items
    .map(normalizeContentNode)
    .filter((item): item is LectureContentNodeData => Boolean(item))

  return {
    type: 'row',
    layout: typeof rawRow.layout === 'string' && rowLayouts.has(rawRow.layout as LectureRowLayout)
      ? rawRow.layout as LectureRowLayout
      : items.length > 1 ? 'inline' : 'stack',
    columns: Array.isArray(rawRow.columns)
      ? rawRow.columns.filter((column): column is string => typeof column === 'string')
      : undefined,
    gap: rawRow.gap === 'compact' || rawRow.gap === 'loose' ? rawRow.gap : 'normal',
    items,
  }
}

function normalizeRows(children: unknown): LectureBlockRowData[] {
  if (!Array.isArray(children)) return []

  return children
    .map(normalizeRow)
    .filter((row): row is LectureBlockRowData => Boolean(row))
}

function normalizeAttachments(attachments: unknown): LectureAttachmentData[] | undefined {
  if (!Array.isArray(attachments)) return undefined

  const normalized: LectureAttachmentData[] = []

  attachments.forEach((attachment, index) => {
    if (!attachment || typeof attachment !== 'object') return

    const rawAttachment = attachment as Record<string, unknown>
    const rawType = typeof rawAttachment.type === 'string' ? rawAttachment.type : 'explanation'

    normalized.push({
      id: typeof rawAttachment.id === 'string' ? rawAttachment.id : `attachment_${index + 1}`,
      type: rawType === 'proof' || rawType === 'answer' || rawType === 'reference'
        ? rawType
        : 'explanation',
      title: typeof rawAttachment.title === 'string' ? rawAttachment.title : undefined,
      defaultCollapsed: typeof rawAttachment.defaultCollapsed === 'boolean'
        ? rawAttachment.defaultCollapsed
        : true,
      children: normalizeRows(rawAttachment.children),
    })
  })

  return normalized.length ? normalized : undefined
}

function normalizeBlock(block: unknown, index: number): LectureBlockData | null {
  if (!block || typeof block !== 'object') return null

  const rawBlock = block as Record<string, unknown>
  const rawType = typeof rawBlock.type === 'string' ? rawBlock.type : 'text'
  const type = blockTypes.has(rawType as LectureBlockType) ? rawType as LectureBlockType : 'text'

  return {
    id: typeof rawBlock.id === 'string' ? rawBlock.id : `block_${index + 1}`,
    type,
    title: typeof rawBlock.title === 'string' ? rawBlock.title : undefined,
    number: typeof rawBlock.number === 'string' ? rawBlock.number : undefined,
    children: normalizeRows(rawBlock.children),
    attachments: normalizeAttachments(rawBlock.attachments),
  }
}

function normalizePage(page: unknown, index: number): LecturePageData | null {
  if (!page || typeof page !== 'object') return null

  const rawPage = page as Record<string, unknown>
  const rawItems = Array.isArray(rawPage.items) ? rawPage.items : []
  const items = rawItems
    .map((item, itemIndex) => {
      if (!item || typeof item !== 'object') return null

      const rawItem = item as Record<string, unknown>
      const blockId = typeof rawItem.blockId === 'string' ? rawItem.blockId : ''
      if (!blockId) return null

      return {
        blockId,
        slot: typeof rawItem.slot === 'string' ? rawItem.slot as LecturePageSlot : 'main',
        order: typeof rawItem.order === 'number' ? rawItem.order : itemIndex,
      }
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item))

  return {
    id: typeof rawPage.id === 'string' ? rawPage.id : `page_${index + 1}`,
    title: typeof rawPage.title === 'string' ? rawPage.title : undefined,
    layout: typeof rawPage.layout === 'string' ? rawPage.layout as LecturePageData['layout'] : 'stack',
    align: typeof rawPage.align === 'string' ? rawPage.align as LecturePageData['align'] : 'center',
    valign: typeof rawPage.valign === 'string' ? rawPage.valign as LecturePageData['valign'] : 'top',
    settings: {
      gap: 'normal',
      scroll: true,
    },
    items,
  }
}

export function normalizeLectureBody(content: LoadedCourseContent): LectureContentBody {
  const body = content.body && typeof content.body === 'object'
    ? content.body as Record<string, unknown>
    : {}
  const meta = normalizeContentMeta(body, content)

  const chapterNumber = chapterNumberFromContentId(meta.id)
  const blockCounters = new Map<LectureBlockType, number>()
  const unifiedBlocks = Array.isArray(body.unifiedBlocks)
    ? body.unifiedBlocks
      .map(normalizeBlock)
      .filter((block): block is LectureBlockData => Boolean(block))
      .map((block) => {
        if (block.number || !chapterNumber || !numberedBlockTypes.has(block.type)) return block

        const nextCount = (blockCounters.get(block.type) ?? 0) + 1
        blockCounters.set(block.type, nextCount)

        return {
          ...block,
          number: `${chapterNumber}.${nextCount}`,
        }
      })
    : []

  return {
    meta,
    title: meta.title ?? content.meta.title,
    subtitle: meta.subtitle ?? '',
    pages: Array.isArray(body.pages)
      ? body.pages.map(normalizePage).filter((page): page is LecturePageData => Boolean(page))
      : [],
    unifiedBlocks,
  }
}

export function blocksForPage(page: LecturePageData | null, blocks: LectureBlockData[]) {
  if (!page?.items?.length) return []

  const blockById = new Map(blocks.map((block) => [block.id, block]))

  return [...page.items]
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((item) => item.blockId ? blockById.get(item.blockId) : null)
    .filter((block): block is LectureBlockData => Boolean(block))
}

export function textList(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string')
  return []
}
