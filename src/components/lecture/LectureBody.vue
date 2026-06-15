<script setup lang="ts">
import LectureBlock from './LectureBlock.vue'
import type { LectureBlockData } from './types'

defineProps<{
  blocks: LectureBlockData[]
}>()
</script>

<template>
  <main class="lecture-body">
    <LectureBlock
      v-for="block in blocks"
      :key="block.id"
      :block="block"
    />

    <p v-if="!blocks.length" class="lecture-body__empty">当前页暂无正文块。</p>
  </main>
</template>

<style scoped>
.lecture-body {
  min-height: 0;
  display: grid;
  align-content: start;
  gap: 10px;
  overflow-x: hidden;
  overflow-y: auto;
  padding: var(--tls-slide-body-padding-top) 4px 0 0;
}

.lecture-body__empty {
  margin: 0;
  color: #7a8596;
  font-size: 14px;
  text-align: center;
}
</style>
