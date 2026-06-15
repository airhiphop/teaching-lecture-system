export type AppMode = 'edit' | 'teach'

export interface CourseVolume {
  id: string
  title: string
  contentIds?: string[]
}

export interface CoursePackage {
  id: string
  title: string
  stage: string
  subject?: string
  volumes: CourseVolume[]
  contents?: CourseContent[]
}

export type CourseContentType =
  | 'ch'
  | 'sec'
  | 'subsec'
  | 'topic'
  | 'read'
  | 'explore'
  | 'modeling'
  | 'project'
  | 'summary'
  | 'appendix'

export interface CourseContent {
  id: string
  volumeId: string
  title: string
  section?: string
  type: CourseContentType
  level?: 'chapter' | 'section' | 'subsection' | 'topic' | 'summary'
  parentId?: string
  file?: string
  legacyId?: string
  legacyFile?: string
}
