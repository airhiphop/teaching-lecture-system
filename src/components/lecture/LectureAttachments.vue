<script setup lang="ts">
import { computed } from 'vue'
import LectureNode from './LectureNode.vue'
import type { LectureAttachmentData } from './types'

const props = defineProps<{
  attachments?: LectureAttachmentData[]
}>()

function attachmentTitle(attachment: LectureAttachmentData) {
  if (attachment.title && !/^\?+$/.test(attachment.title.trim())) return attachment.title
  if (attachment.type === 'answer') return '答案与解析'
  return attachment.type
}

const visibleAttachments = computed(() => props.attachments ?? [])
</script>

<template>
  <div v-if="visibleAttachments.length" class="lecture-attachments">
    <details
      v-for="attachment in visibleAttachments"
      :key="attachment.id"
      class="lecture-attachment"
      :open="attachment.defaultCollapsed === false"
    >
      <summary class="lecture-attachment__summary">
        {{ attachmentTitle(attachment) }}
      </summary>

      <div class="lecture-attachment__body">
        <LectureNode
          v-for="(row, rowIndex) in attachment.children"
          :key="rowIndex"
          :node="row"
        />
      </div>
    </details>
  </div>
</template>

<style scoped>
.lecture-attachments {
  display: grid;
  gap: 8px;
}

.lecture-attachment {
  display: grid;
  gap: 8px;
  padding-top: 2px;
}

.lecture-attachment__summary {
  cursor: pointer;
  color: var(--tls-color-primary);
  font-size: 14px;
  font-weight: 800;
  line-height: 1.5;
}

.lecture-attachment__body {
  display: grid;
  gap: 8px;
  padding-left: 14px;
  box-shadow: inset 2px 0 0 rgba(33, 73, 63, 0.16);
}
</style>
