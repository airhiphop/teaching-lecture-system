<script setup lang="ts">
import LectureBody from './LectureBody.vue'
import LectureFooter from './LectureFooter.vue'
import LectureHeader from './LectureHeader.vue'
import type { LectureBlockData } from './types'

defineProps<{
  title: string
  brandText: string
  pageIndex: number
  pageCount: number
  blocks: LectureBlockData[]
}>()

const emit = defineEmits<{
  previous: []
  next: []
}>()
</script>

<template>
  <article class="lecture-page-shell">
    <LectureHeader
      :title="title"
      :brand-text="brandText"
      :page-index="pageIndex"
      :page-count="pageCount"
    />
    <LectureBody :blocks="blocks" />
    <LectureFooter
      :page-index="pageIndex"
      :page-count="pageCount"
      @previous="emit('previous')"
      @next="emit('next')"
    />
    <div class="lecture-page-shell__overlay" aria-hidden="true" />
  </article>
</template>

<style scoped>
.lecture-page-shell {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 0;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  gap: var(--tls-slide-page-gap);
  overflow: hidden;
  text-align: left;
}

.lecture-page-shell__overlay {
  pointer-events: none;
  position: absolute;
  inset: 0;
}
</style>
