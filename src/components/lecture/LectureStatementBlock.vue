<script setup lang="ts">
import { Reading } from '@element-plus/icons-vue'
import { computed } from 'vue'
import LectureAttachments from './LectureAttachments.vue'
import LectureNode from './LectureNode.vue'
import { getLectureBlockThemeToken } from './blockThemes'
import type { LectureBlockData } from './types'

const props = defineProps<{
  block: LectureBlockData
}>()

const themeToken = computed(() => getLectureBlockThemeToken(props.block.type))

const headingPrefix = computed(() => {
  return [
    themeToken.value.label,
    props.block.number,
  ].filter(Boolean).join(' ')
})

const headingTitle = computed(() => props.block.title ?? '')
</script>

<template>
  <section
    class="lecture-statement"
    :class="`lecture-statement--${block.type}`"
    :style="{
      '--block-color': themeToken.color,
      '--block-soft': themeToken.soft,
      '--block-border': themeToken.border,
      '--block-text': themeToken.text,
    }"
  >
    <header class="lecture-statement__header">
      <el-icon class="lecture-statement__icon">
        <Reading />
      </el-icon>
      <h3 class="lecture-statement__heading">
        <span class="lecture-statement__prefix">{{ headingPrefix }}</span>
        <span v-if="headingTitle" class="lecture-statement__title">{{ headingTitle }}</span>
      </h3>
    </header>

    <div class="lecture-statement__body">
      <LectureNode
        v-for="(row, rowIndex) in block.children"
        :key="rowIndex"
        :node="row"
      />

      <p v-if="!block.children.length" class="lecture-statement__empty">正文待整理。</p>
    </div>

    <LectureAttachments :attachments="block.attachments" />
  </section>
</template>

<style scoped>
.lecture-statement {
  width: 100%;
  max-width: 100%;
  display: grid;
  gap: 26px;
  padding: 46px 58px 50px;
  border: 1px solid var(--block-border);
  border-left: 4px solid var(--block-color);
  border-radius: 10px;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.76), rgba(255, 255, 255, 0.42)),
    var(--block-soft);
  box-shadow: 0 10px 26px rgba(33, 73, 63, 0.06);
  color: var(--block-text);
}

.lecture-statement__header {
  min-width: 0;
  display: grid;
  grid-template-columns: var(--tls-block-header-icon-column) minmax(0, 1fr);
  align-items: center;
  gap: 24px;
}

.lecture-statement__icon {
  width: var(--tls-block-icon-size);
  height: var(--tls-block-icon-size);
  color: var(--block-color);
  font-size: var(--tls-block-icon-size);
}

.lecture-statement__heading {
  min-width: 0;
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 18px;
  color: var(--block-color);
  font-size: var(--tls-block-heading-font-size);
  font-weight: 900;
  line-height: 1.25;
}

.lecture-statement__prefix {
  flex: 0 0 auto;
}

.lecture-statement__title {
  min-width: 0;
  color: #344154;
  font-weight: 800;
}

.lecture-statement__body {
  display: grid;
  gap: 16px;
  padding-left: var(--tls-block-body-indent);
  color: #435068;
  font-size: var(--tls-block-body-font-size);
  font-weight: 700;
  line-height: 1.78;
}

.lecture-statement__empty {
  margin: 0;
  color: #7a8596;
  font-size: 15px;
  line-height: 1.65;
}
</style>
