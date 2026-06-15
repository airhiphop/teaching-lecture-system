import type { CourseContent } from '../types'

export interface CatalogNode {
  item: CourseContent
  children: CatalogNode[]
}

export interface CatalogEntryParts {
  prefix: string
  title: string
}
