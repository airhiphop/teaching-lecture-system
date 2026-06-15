<script setup lang="ts">
import { computed } from 'vue'
import { contentEntryParts, hasCatalogChildren } from './useVolumeCatalogTree'
import type { CatalogNode } from './types'

const props = defineProps<{
  node: CatalogNode
  variant: 'root' | 'second' | 'leaf' | 'leaf-child'
  isActive?: boolean
  isOpen?: boolean
}>()

const emit = defineEmits<{
  preview: [node: CatalogNode]
  select: [node: CatalogNode]
}>()

const parts = computed(() => contentEntryParts(props.node.item))
const hasChildren = computed(() => hasCatalogChildren(props.node))
</script>

<template>
  <button
    class="catalog-entry"
    :class="[
      `catalog-entry--${variant}`,
      {
        'is-open': isOpen,
        'is-active': isActive,
      },
    ]"
    type="button"
    @mouseenter="emit('preview', node)"
    @focus="emit('preview', node)"
    @click="emit('select', node)"
  >
    <span class="catalog-entry__text">
      <strong v-if="parts.prefix">{{ parts.prefix }}</strong>
      <span>{{ parts.title }}</span>
    </span>
    <span v-if="hasChildren" class="catalog-entry__arrow">›</span>
  </button>
</template>
