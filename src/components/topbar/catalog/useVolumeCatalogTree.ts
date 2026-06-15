import type { CourseContent, CourseVolume } from '../types'
import type { CatalogEntryParts, CatalogNode } from './types'

function levelDepth(item: CourseContent) {
  if (item.level === 'chapter' || item.type === 'ch') return 0
  if (item.level === 'section' || item.type === 'sec') return 1
  if (item.level === 'subsection' || item.type === 'subsec') return 2
  return 3
}

function findFallbackParent(lastByDepth: Array<CatalogNode | null>, depth: number) {
  for (let parentDepth = depth - 1; parentDepth >= 0; parentDepth -= 1) {
    const parent = lastByDepth[parentDepth]
    if (parent) return parent
  }

  return null
}

export function contentsForVolume(
  volume: CourseVolume | undefined,
  contents: CourseContent[],
  contentById: Map<string, CourseContent>,
) {
  if (!volume) return []

  const orderedContents = volume.contentIds
    ?.map((contentId) => contentById.get(contentId))
    .filter((content): content is CourseContent => Boolean(content))

  if (orderedContents?.length) return orderedContents
  return contents.filter((content) => content.volumeId === volume.id)
}

export function buildCatalogTree(items: CourseContent[]) {
  const roots: CatalogNode[] = []
  const nodeById = new Map<string, CatalogNode>()
  const lastByDepth: Array<CatalogNode | null> = []

  for (const item of items) {
    const node: CatalogNode = { item, children: [] }
    nodeById.set(item.id, node)

    const explicitParent = item.parentId ? nodeById.get(item.parentId) : null
    const depth = levelDepth(item)
    const fallbackParent = explicitParent ?? findFallbackParent(lastByDepth, depth)

    if (fallbackParent) fallbackParent.children.push(node)
    else roots.push(node)

    lastByDepth[depth] = node
    lastByDepth.length = depth + 1
  }

  return roots
}

export function contentEntryParts(content: CourseContent): CatalogEntryParts {
  if (content.type === 'topic') {
    const topicNumber = content.id.match(/-(\d+)$/)?.[1]

    return {
      prefix: topicNumber ? `专题${Number(topicNumber)}` : '专题',
      title: content.title,
    }
  }

  return {
    prefix: content.section ?? '',
    title: content.title,
  }
}

export function hasCatalogChildren(node: CatalogNode) {
  return node.children.length > 0
}
