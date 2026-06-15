<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { LoadedCourseContent } from '../../composables/useCourseContent'
import { blocksForPage, normalizeLectureBody } from './contentModel'
import LecturePageShell from './LecturePageShell.vue'

const props = defineProps<{
  content: LoadedCourseContent
  brandText: string
}>()

const pageIndex = ref(0)

const body = computed(() => normalizeLectureBody(props.content))
const pageCount = computed(() => Math.max(1, body.value.pages.length))
const currentPage = computed(() => body.value.pages[pageIndex.value] ?? null)
const headerTitle = computed(() => {
  return [
    body.value.subtitle,
    body.value.title ?? props.content.meta.title,
  ].filter(Boolean).join(' ')
})
const visibleBlocks = computed(() => {
  if (body.value.pages.length) {
    return blocksForPage(currentPage.value, body.value.unifiedBlocks)
  }

  return body.value.unifiedBlocks
})
function previousPage() {
  pageIndex.value = Math.max(0, pageIndex.value - 1)
}

function nextPage() {
  pageIndex.value = Math.min(pageCount.value - 1, pageIndex.value + 1)
}

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false

  return Boolean(
    target.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""]'),
  )
}

function handleShortcut(event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || isEditableTarget(event.target)) {
    return
  }

  if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
    event.preventDefault()
    previousPage()
    return
  }

  if (event.key === 'ArrowRight' || event.key === 'PageDown') {
    event.preventDefault()
    nextPage()
  }
}

watch(() => props.content.meta.id, () => {
  pageIndex.value = 0
})

watch(pageCount, (nextPageCount) => {
  if (pageIndex.value > nextPageCount - 1) {
    pageIndex.value = Math.max(0, nextPageCount - 1)
  }
})

onMounted(() => {
  document.addEventListener('keydown', handleShortcut)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleShortcut)
})
</script>

<template>
  <section class="lecture-viewport">
    <LecturePageShell
      :title="headerTitle"
      :brand-text="brandText"
      :page-index="pageIndex"
      :page-count="pageCount"
      :blocks="visibleBlocks"
      @previous="previousPage"
      @next="nextPage"
    />
  </section>
</template>

<style scoped>
.lecture-viewport {
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}
</style>
