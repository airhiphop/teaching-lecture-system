<script setup lang="ts">
import { computed } from 'vue'
import LectureAttachments from './LectureAttachments.vue'
import LectureInlineNoticeBlock from './LectureInlineNoticeBlock.vue'
import LectureNode from './LectureNode.vue'
import LectureStatementBlock from './LectureStatementBlock.vue'
import { getLectureBlockThemeToken } from './blockThemes'
import type { LectureBlockData } from './types'

const props = defineProps<{
  block: LectureBlockData
}>()

const statementTypes = new Set(['definition', 'theorem', 'property', 'corollary'])
const inlineNoticeTypes = new Set(['tip', 'warning'])

function hasBlockBody(block: LectureBlockData) {
  return Boolean(block.children?.length)
}

const isStatementBlock = computed(() => statementTypes.has(props.block.type))
const isInlineNoticeBlock = computed(() => inlineNoticeTypes.has(props.block.type))

const blockHeading = computed(() => {
  return [
    props.block.type,
    props.block.number,
    props.block.title,
  ].filter(Boolean).join(' ')
})

const themeToken = computed(() => getLectureBlockThemeToken(props.block.type))
</script>

<template>
  <LectureStatementBlock v-if="isStatementBlock" :block="block" />
  <LectureInlineNoticeBlock v-else-if="isInlineNoticeBlock" :block="block" />

  <section
    v-else
    class="lecture-block"
    :class="`lecture-block--${block.type}`"
    :style="{
      '--block-color': themeToken.color,
      '--block-soft': themeToken.soft,
      '--block-border': themeToken.border,
      '--block-text': themeToken.text,
    }"
  >
    <h3 class="lecture-block__heading">{{ blockHeading }}</h3>

    <template v-if="hasBlockBody(block)">
      <LectureNode
        v-for="(row, rowIndex) in block.children"
        :key="rowIndex"
        :node="row"
      />
    </template>

    <LectureAttachments :attachments="block.attachments" />

    <pre v-if="!hasBlockBody(block)">{{ JSON.stringify(block, null, 2) }}</pre>
  </section>
</template>

<style scoped>
.lecture-block {
  display: grid;
  gap: 10px;
  padding: 0;
  background: transparent;
}

.lecture-block h3,
.lecture-block p {
  margin: 0;
}

.lecture-block__heading {
  color: var(--block-color);
  font-size: 18px;
  font-weight: 800;
  line-height: 1.35;
}

pre {
  max-width: 100%;
  margin: 0;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-word;
  color: #3f4b5f;
  font-size: 12px;
}
</style>
