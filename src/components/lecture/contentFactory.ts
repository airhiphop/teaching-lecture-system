import type {
  LectureAttachmentData,
  LectureAttachmentType,
  LectureBlockData,
  LectureBlockRowData,
  LectureBlockType,
  LectureChoicesColumns,
  LectureChoiceItemData,
  LectureContentBody,
  LectureContentMeta,
  LectureContentNodeData,
  LecturePageData,
  LecturePageItem,
  LecturePageSlot,
  LecturePartsColumns,
  LecturePartsLabelStyle,
  LectureRowLayout,
} from './types'

export const lectureModelVersion = 1

export function createLectureContent(meta: LectureContentMeta): LectureContentBody {
  return {
    meta: {
      ...meta,
      version: meta.version || lectureModelVersion,
    },
    title: meta.title,
    subtitle: meta.subtitle,
    pages: [],
    unifiedBlocks: [],
  }
}

export function createPage(input: {
  id: string
  title?: string
  layout?: LecturePageData['layout']
  align?: LecturePageData['align']
  valign?: LecturePageData['valign']
  items?: LecturePageItem[]
}): LecturePageData {
  return {
    id: input.id,
    title: input.title,
    layout: input.layout ?? 'stack',
    align: input.align ?? 'center',
    valign: input.valign ?? 'top',
    settings: {
      gap: 'normal',
      scroll: true,
    },
    items: input.items ?? [],
  }
}

export function pageItem(blockId: string, order: number, slot: LecturePageSlot = 'main'): LecturePageItem {
  return { blockId, slot, order }
}

export function createBlock(input: {
  id: string
  type: LectureBlockType
  title?: string
  number?: string
  children?: LectureBlockRowData[]
  attachments?: LectureAttachmentData[]
}): LectureBlockData {
  return {
    id: input.id,
    type: input.type,
    title: input.title,
    number: input.number,
    children: input.children ?? [],
    attachments: input.attachments,
  }
}

export function createAttachment(input: {
  id: string
  type: LectureAttachmentType
  title?: string
  defaultCollapsed?: boolean
  children?: LectureBlockRowData[]
}): LectureAttachmentData {
  return {
    id: input.id,
    type: input.type,
    title: input.title,
    defaultCollapsed: input.defaultCollapsed ?? true,
    children: input.children ?? [],
  }
}

export function row(
  items: LectureContentNodeData[],
  options: {
    layout?: LectureRowLayout
    columns?: string[]
    gap?: LectureBlockRowData['gap']
  } = {},
): LectureBlockRowData {
  return {
    type: 'row',
    layout: options.layout ?? (items.length > 1 ? 'inline' : 'stack'),
    columns: options.columns,
    gap: options.gap ?? 'normal',
    items,
  }
}

export function text(textValue: string | string[]): LectureContentNodeData {
  return {
    type: 'text',
    text: textValue,
  }
}

export function choices(
  items: LectureChoiceItemData[],
  columns: LectureChoicesColumns = 'auto',
): LectureContentNodeData {
  return {
    type: 'choices',
    columns,
    items,
  }
}

export function image(input: {
  src: string
  alt?: string
  width?: string
  scale?: number
  caption?: false | 'auto' | string
}): LectureContentNodeData {
  return {
    type: 'image',
    src: input.src,
    alt: input.alt,
    width: input.width,
    scale: input.scale,
    caption: input.caption ?? false,
  }
}

export function parts(input: {
  columns?: LecturePartsColumns
  labelStyle?: LecturePartsLabelStyle
  items?: Array<{
    id: string
    label: string
    children?: LectureBlockRowData[]
  }>
}): LectureContentNodeData {
  return {
    type: 'parts',
    columns: input.columns ?? 1,
    labelStyle: input.labelStyle ?? '(1)',
    items: (input.items ?? []).map((item) => ({
      id: item.id,
      label: item.label,
      children: item.children ?? [],
    })),
  }
}

export function group(children: LectureBlockRowData[]): LectureContentNodeData {
  return {
    type: 'group',
    children,
  }
}

export function space(height: string = 'normal'): LectureContentNodeData {
  return {
    type: 'space',
    height,
  }
}
