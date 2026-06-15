<script setup lang="ts">
import { computed } from 'vue'
import LectureAttachments from './LectureAttachments.vue'
import LectureNode from './LectureNode.vue'
import { getLectureBlockThemeToken } from './blockThemes'
import type { LectureBlockData } from './types'

const props = defineProps<{
  block: LectureBlockData
}>()

const themeToken = computed(() => getLectureBlockThemeToken(props.block.type))
</script>

<template>
  <aside
    class="lecture-inline-notice"
    :style="{
      '--block-color': themeToken.color,
      '--block-text': themeToken.text,
    }"
  >
    <span class="lecture-inline-notice__icon" aria-hidden="true">!</span>

    <div class="lecture-inline-notice__content">
      <LectureNode
        v-for="(row, rowIndex) in block.children"
        :key="rowIndex"
        :node="row"
      />

      <p v-if="!block.children.length" class="lecture-inline-notice__empty">提示内容待整理。</p>

      <LectureAttachments :attachments="block.attachments" />
    </div>
  </aside>
</template>

<style scoped>
.lecture-inline-notice {
  width: 100%;
  display: grid;
  grid-template-columns: var(--tls-inline-notice-icon-size) minmax(0, 1fr);
  gap: 12px;
  align-items: start;
  padding: 0;
  color: var(--block-text);
  background: transparent;
  border: 0;
}

.lecture-inline-notice__icon {
  width: var(--tls-inline-notice-icon-size);
  height: var(--tls-inline-notice-icon-size);
  display: inline-grid;
  place-items: center;
  color: #fff;
  font-size: calc(var(--tls-inline-notice-icon-size) * 0.52);
  font-weight: 900;
  line-height: 1;
  background: var(--block-color);
  clip-path: polygon(50% 6%, 96% 88%, 4% 88%);
  transform: translateY(6px);
}

.lecture-inline-notice__content {
  min-width: 0;
  display: grid;
  gap: 8px;
  color: var(--block-color);
  font-size: var(--tls-inline-notice-text-font-size);
  font-weight: 700;
  line-height: 1.55;
}

.lecture-inline-notice__empty {
  margin: 0;
  color: #7a8596;
  font-size: 24px;
}
</style>
