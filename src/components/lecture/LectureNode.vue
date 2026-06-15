<script setup lang="ts">
import { computed } from 'vue'
import { textList } from './contentModel'
import LectureTableNode from './LectureTableNode.vue'
import type { LectureTableNodeData } from './types'

const props = defineProps<{
  node: unknown
}>()

const record = computed(() => {
  return props.node && typeof props.node === 'object'
    ? props.node as Record<string, unknown>
    : {}
})

const texts = computed(() => textList(record.value.text))
const choices = computed(() => {
  return record.value.type === 'choices' && Array.isArray(record.value.items)
    ? record.value.items
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
      .map((item) => ({
        label: typeof item.label === 'string' ? item.label : '',
        text: typeof item.text === 'string' ? item.text : '',
      }))
      .filter((item) => item.text)
    : []
})
const rowItems = computed(() => {
  return record.value.type === 'row' && Array.isArray(record.value.items)
    ? record.value.items
    : []
})
const groupChildren = computed(() => {
  return record.value.type === 'group' && Array.isArray(record.value.children)
    ? record.value.children
    : []
})
const parts = computed(() => {
  return record.value.type === 'parts' && Array.isArray(record.value.items)
    ? record.value.items
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
      .map((item, index) => ({
        id: typeof item.id === 'string' ? item.id : `part-${index}`,
        label: typeof item.label === 'string' ? item.label : String(index + 1),
        children: Array.isArray(item.children) ? item.children : [],
      }))
    : []
})
const partsColumns = computed(() => {
  return record.value.columns === 2 || record.value.columns === 4 ? record.value.columns : 1
})
const tableNode = computed(() => {
  return record.value.type === 'table' && record.value.table && typeof record.value.table === 'object'
    ? props.node as LectureTableNodeData
    : null
})
const labelStyle = computed(() => {
  return typeof record.value.labelStyle === 'string' ? record.value.labelStyle : '(1)'
})
const rowLayout = computed(() => {
  return typeof record.value.layout === 'string' ? record.value.layout : 'stack'
})
const shouldShowRaw = computed(() => {
  return !rowItems.value.length
    && !groupChildren.value.length
    && !parts.value.length
    && !tableNode.value
    && !texts.value.length
    && !choices.value.length
})

function formatPartLabel(label: string) {
  if (labelStyle.value === '(1)') return `(${label})`
  if (labelStyle.value === '1.') return `${label}.`
  if (labelStyle.value === 'a.') return `${label}.`
  if (labelStyle.value === 'i.') return `${label}.`
  if (labelStyle.value === 'I.') return `${label}.`
  return label
}
</script>

<template>
  <div
    class="lecture-node"
    :class="{
      'lecture-node--row': rowItems.length,
      'lecture-node--inline': rowLayout === 'inline',
      'lecture-node--two-column': rowLayout === 'two-column',
      'lecture-node--grid': rowLayout === 'grid',
    }"
  >
    <template v-if="rowItems.length">
      <LectureNode
        v-for="(item, index) in rowItems"
        :key="index"
        :node="item"
      />
    </template>

    <template v-if="groupChildren.length">
      <LectureNode
        v-for="(child, index) in groupChildren"
        :key="index"
        :node="child"
      />
    </template>

    <div
      v-if="parts.length"
      class="lecture-node__parts"
      :class="`lecture-node__parts--${partsColumns}`"
    >
      <div v-for="part in parts" :key="part.id" class="lecture-node__part">
        <span class="lecture-node__part-label">{{ formatPartLabel(part.label) }}</span>
        <div class="lecture-node__part-content">
          <LectureNode
            v-for="(child, index) in part.children"
            :key="index"
            :node="child"
          />
        </div>
      </div>
    </div>

    <LectureTableNode v-if="tableNode" :node="tableNode" />

    <template v-if="texts.length">
      <p v-for="(text, index) in texts" :key="index">{{ text }}</p>
    </template>

    <ul v-if="choices.length" class="lecture-node__choices">
      <li v-for="choice in choices" :key="`${choice.label}-${choice.text}`">
        <span v-if="choice.label" class="lecture-node__choice-label">{{ choice.label }}.</span>
        {{ choice.text }}
      </li>
    </ul>

    <pre v-if="shouldShowRaw">{{ JSON.stringify(node, null, 2) }}</pre>
  </div>
</template>

<style scoped>
.lecture-node {
  display: grid;
  gap: 6px;
  color: inherit;
  font-size: inherit;
  line-height: inherit;
}

.lecture-node--row {
  gap: 10px;
}

.lecture-node--inline,
.lecture-node--two-column {
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  align-items: start;
}

.lecture-node--grid {
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  align-items: start;
}

.lecture-node p {
  margin: 0;
}

.lecture-node__choices {
  margin: 0;
  padding-left: 0;
  list-style: none;
}

.lecture-node__choice-label {
  margin-right: 4px;
  font-weight: 700;
}

.lecture-node__parts {
  display: grid;
  gap: 8px 18px;
}

.lecture-node__parts--2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.lecture-node__parts--4 {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.lecture-node__part {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 8px;
  align-items: start;
}

.lecture-node__part-label {
  color: var(--tls-color-text);
  font-weight: 700;
}

.lecture-node__part-content {
  min-width: 0;
  display: grid;
  gap: 6px;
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
