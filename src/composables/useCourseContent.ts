import { ref, watch, type Ref } from 'vue'
import type { CourseContent } from '../components/topbar/types'

export interface LoadedCourseContent {
  meta: CourseContent
  body: unknown
}

export function useCourseContent(courseId: Ref<string>, contentId: Ref<string>) {
  const content = ref<LoadedCourseContent | null>(null)
  const loading = ref(false)
  const error = ref('')

  async function loadContent(nextCourseId: string, nextContentId: string) {
    if (!nextCourseId || !nextContentId) {
      content.value = null
      return
    }

    loading.value = true
    error.value = ''

    try {
      const response = await fetch(`/api/courses/${nextCourseId}/contents/${nextContentId}`)
      if (!response.ok) throw new Error(`正文加载失败：${response.status}`)
      content.value = await response.json() as LoadedCourseContent
    } catch (cause) {
      content.value = null
      error.value = cause instanceof Error ? cause.message : '正文加载失败'
    } finally {
      loading.value = false
    }
  }

  watch([courseId, contentId], ([nextCourseId, nextContentId]) => {
    void loadContent(nextCourseId, nextContentId)
  }, { immediate: true })

  return {
    content,
    loading,
    error,
    loadContent,
  }
}
