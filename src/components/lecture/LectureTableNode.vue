<script setup lang="ts">
import { computed } from 'vue'
import LectureNode from './LectureNode.vue'
import type { LectureTableCellData, LectureTableNodeData } from './types'

const props = defineProps<{
  node: LectureTableNodeData
}>()

const table = computed(() => props.node.table)
const columnById = computed(() => new Map(table.value.columns.map((column) => [column.id, column])))
const rowById = computed(() => new Map(table.value.rows.map((row) => [row.id, row])))
const cellsByPosition = computed(() => {
  const map = new Map<string, LectureTableCellData>()

  table.value.cells.forEach((cell) => {
    map.set(`${cell.row}::${cell.column}`, cell)
  })

  return map
})
const gridTemplateColumns = computed(() => {
  if (!table.value.columns.length) return undefined

  return table.value.columns
    .map((column) => column.width || 'minmax(0, 1fr)')
    .join(' ')
})

function cellAt(rowId: string, columnId: string) {
  return cellsByPosition.value.get(`${rowId}::${columnId}`)
}

function cellStyle(cell: LectureTableCellData | undefined) {
  if (!cell) return {}

  return {
    gridColumn: cell.colspan && cell.colspan > 1 ? `span ${cell.colspan}` : undefined,
    gridRow: cell.rowspan && cell.rowspan > 1 ? `span ${cell.rowspan}` : undefined,
    textAlign: cell.align || columnById.value.get(cell.column)?.align || rowById.value.get(cell.row)?.align,
    alignItems: cell.valign === 'middle' || rowById.value.get(cell.row)?.valign === 'middle' ? 'center' : undefined,
  }
}

function cellClass(cell: LectureTableCellData | undefined) {
  const row = cell ? rowById.value.get(cell.row) : null

  return {
    'lecture-table__cell--header': cell?.fontStyle === 'bold' || row?.fontStyle === 'bold',
    'lecture-table__cell--tinted': cell?.background === 'blue' || row?.background === 'blue',
  }
}
</script>

<template>
  <figure class="lecture-table">
    <figcaption v-if="table.title" class="lecture-table__title">{{ table.title }}</figcaption>

    <div class="lecture-table__grid" :style="{ gridTemplateColumns }">
      <template v-for="row in table.rows" :key="row.id">
        <div
          v-for="column in table.columns"
          :key="`${row.id}-${column.id}`"
          class="lecture-table__cell"
          :class="cellClass(cellAt(row.id, column.id))"
          :style="cellStyle(cellAt(row.id, column.id))"
        >
          <LectureNode
            v-for="(child, index) in cellAt(row.id, column.id)?.children ?? []"
            :key="index"
            :node="child"
          />
        </div>
      </template>
    </div>
  </figure>
</template>

<style scoped>
.lecture-table {
  max-width: 100%;
  margin: 0;
  overflow-x: auto;
}

.lecture-table__title {
  margin-bottom: 8px;
  color: var(--tls-color-text);
  font-size: 14px;
  font-weight: 800;
  text-align: center;
}

.lecture-table__grid {
  display: grid;
  min-width: min(100%, 360px);
  border: 1px solid rgba(33, 73, 63, 0.16);
  border-radius: 6px;
  overflow: hidden;
}

.lecture-table__cell {
  min-width: 0;
  min-height: 36px;
  display: grid;
  align-items: start;
  padding: 8px 10px;
  border-right: 1px solid rgba(33, 73, 63, 0.12);
  border-bottom: 1px solid rgba(33, 73, 63, 0.12);
  background: #fff;
}

.lecture-table__cell--header {
  font-weight: 800;
}

.lecture-table__cell--tinted {
  background: var(--tls-color-primary-soft);
}
</style>
