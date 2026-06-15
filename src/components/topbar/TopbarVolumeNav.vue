<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { CourseContent, CourseVolume } from './types'
import CatalogEntryButton from './catalog/CatalogEntryButton.vue'
import type { CatalogNode } from './catalog/types'
import {
  buildCatalogTree,
  contentsForVolume,
} from './catalog/useVolumeCatalogTree'

const catalogPopoverWidth = 920

const props = defineProps<{
  volumes: CourseVolume[]
  contents: CourseContent[]
  selectedVolumeId: string
  selectedContentId?: string
}>()

const emit = defineEmits<{
  selectVolume: [volumeId: string]
  selectContent: [contentId: string]
}>()

const openVolumeId = ref('')
const activeRootId = ref('')
const activeSecondId = ref('')

const contentById = computed(() => {
  return new Map(props.contents.map((content) => [content.id, content]))
})

const catalogByVolumeId = computed(() => {
  return new Map(props.volumes.map((volume) => {
    const contents = contentsForVolume(volume, props.contents, contentById.value)
    return [volume.id, {
      contents,
      tree: buildCatalogTree(contents),
    }]
  }))
})

function volumeContents(volumeId: string) {
  return catalogByVolumeId.value.get(volumeId)?.contents ?? []
}

function volumeTree(volumeId: string) {
  return catalogByVolumeId.value.get(volumeId)?.tree ?? []
}

function activeRoot(volumeId: string) {
  const roots = volumeTree(volumeId)
  return roots.find((node) => node.item.id === activeRootId.value) ?? roots[0] ?? null
}

function activeSecond(volumeId: string) {
  const root = activeRoot(volumeId)
  if (!root) return null
  return root.children.find((node) => node.item.id === activeSecondId.value) ?? root.children[0] ?? null
}

function closeCatalog() {
  openVolumeId.value = ''
}

function openVolume(volumeId: string) {
  emit('selectVolume', volumeId)

  if (openVolumeId.value === volumeId) {
    closeCatalog()
    return
  }

  openVolumeId.value = volumeId
  const firstRoot = volumeTree(volumeId)[0]
  activeRootId.value = firstRoot?.item.id ?? ''
  activeSecondId.value = firstRoot?.children[0]?.item.id ?? ''
}

function setActiveRoot(node: CatalogNode) {
  activeRootId.value = node.item.id
  activeSecondId.value = node.children[0]?.item.id ?? ''
}

function setActiveSecond(node: CatalogNode) {
  activeSecondId.value = node.item.id
}

function selectRoot(node: CatalogNode) {
  setActiveRoot(node)
  selectNode(node)
}

function selectSecond(node: CatalogNode) {
  setActiveSecond(node)
  selectNode(node)
}

function selectNode(node: CatalogNode) {
  emit('selectContent', node.item.id)
  closeCatalog()
}

function closeCatalogOnOutsidePointer(event: PointerEvent) {
  if (!openVolumeId.value) return

  const target = event.target
  if (!(target instanceof Element)) return

  if (target.closest('.volume-nav') || target.closest('.volume-catalog-popper')) {
    return
  }

  closeCatalog()
}

function closeCatalogOnEscape(event: KeyboardEvent) {
  if (event.key === 'Escape') closeCatalog()
}

watch(() => props.selectedVolumeId, (volumeId) => {
  if (!volumeId || openVolumeId.value !== volumeId) return
  const roots = volumeTree(volumeId)
  if (!roots.some((node) => node.item.id === activeRootId.value)) {
    activeRootId.value = roots[0]?.item.id ?? ''
  }
})

onMounted(() => {
  document.addEventListener('pointerdown', closeCatalogOnOutsidePointer)
  document.addEventListener('keydown', closeCatalogOnEscape)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', closeCatalogOnOutsidePointer)
  document.removeEventListener('keydown', closeCatalogOnEscape)
})
</script>

<template>
  <nav class="volume-nav" aria-label="册别导航">
    <el-popover
      v-for="volume in volumes"
      :key="volume.id"
      trigger="manual"
      :visible="openVolumeId === volume.id"
      placement="bottom"
      :width="catalogPopoverWidth"
      :popper-style="{ width: `${catalogPopoverWidth}px`, maxWidth: 'calc(100vw - 48px)' }"
      popper-class="volume-catalog-popper"
    >
      <template #reference>
        <button
          class="volume-nav__item"
          :class="{ 'is-active': volume.id === selectedVolumeId }"
          type="button"
          @click="openVolume(volume.id)"
        >
          {{ volume.title }}
        </button>
      </template>

      <div class="volume-catalog">
        <header class="volume-catalog__header">
          <strong>{{ volume.title }}</strong>
          <span>{{ volumeContents(volume.id).length }} 个目录项</span>
        </header>

        <div v-if="volumeTree(volume.id).length" class="catalog-cascade">
          <div class="catalog-column catalog-column--root">
            <CatalogEntryButton
              v-for="node in volumeTree(volume.id)"
              :key="node.item.id"
              :node="node"
              variant="root"
              :is-open="activeRoot(volume.id)?.item.id === node.item.id"
              :is-active="selectedContentId === node.item.id"
              @preview="setActiveRoot"
              @select="selectRoot"
            />
          </div>

          <div v-if="activeRoot(volume.id)?.children.length" class="catalog-column">
            <CatalogEntryButton
              v-for="node in activeRoot(volume.id)?.children"
              :key="node.item.id"
              :node="node"
              variant="second"
              :is-open="activeSecond(volume.id)?.item.id === node.item.id"
              :is-active="selectedContentId === node.item.id"
              @preview="setActiveSecond"
              @select="selectSecond"
            />
          </div>

          <div v-if="activeSecond(volume.id)?.children.length" class="catalog-column catalog-column--leaf">
            <div
              v-for="node in activeSecond(volume.id)?.children"
              :key="node.item.id"
              class="catalog-leaf-group"
            >
              <CatalogEntryButton
                :node="node"
                variant="leaf"
                :is-active="selectedContentId === node.item.id"
                @select="selectNode"
              />

              <CatalogEntryButton
                v-for="child in node.children"
                :key="child.item.id"
                :node="child"
                variant="leaf-child"
                :is-active="selectedContentId === child.item.id"
                @select="selectNode"
              />
            </div>
          </div>
        </div>

        <p v-else class="volume-catalog__empty">该册目录暂未迁入。</p>
      </div>
    </el-popover>
  </nav>
</template>

<style scoped>
.volume-nav {
  display: flex;
  justify-content: center;
  gap: 10px;
  max-width: 100%;
  padding: 0;
  background: transparent;
}

.volume-nav__item {
  height: 40px;
  min-width: 92px;
  padding: 0 16px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #405066;
  cursor: pointer;
  font-size: 15px;
  font-weight: 800;
  white-space: nowrap;
}

.volume-nav__item:hover,
.volume-nav__item:focus-visible {
  background: var(--tls-color-primary-soft);
  color: var(--tls-color-primary);
  outline: none;
}

.volume-nav__item.is-active {
  background: var(--tls-color-primary);
  color: var(--tls-color-paper);
  box-shadow: 0 6px 16px rgba(33, 73, 63, 0.14);
}

:global(.volume-catalog-popper.el-popper) {
  padding: 14px !important;
  border: 0 !important;
  border-radius: 8px !important;
  box-shadow: 0 18px 54px rgba(24, 32, 51, 0.14) !important;
}

:global(.volume-catalog-popper .el-popper__arrow) {
  display: none;
}

:global(.volume-catalog) {
  min-width: 0;
  max-height: min(560px, calc(100vh - 100px));
  display: grid;
  gap: 10px;
  overflow: hidden;
}

:global(.volume-catalog__header) {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  padding: 4px 4px 10px;
  box-shadow: inset 0 -1px 0 var(--tls-color-panel-line);
}

:global(.volume-catalog__header strong) {
  color: var(--tls-color-text);
  font-size: 15px;
}

:global(.volume-catalog__header span) {
  color: var(--tls-color-muted);
  font-size: 12px;
  font-weight: 700;
}

:global(.catalog-cascade) {
  display: grid;
  grid-template-columns: minmax(0, 270px) minmax(0, 290px) minmax(0, 1fr);
  gap: 8px;
  min-height: 320px;
  min-width: 0;
  overflow: hidden;
}

:global(.catalog-column) {
  min-width: 0;
  max-height: 500px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow-x: hidden;
  overflow-y: auto;
  padding: 2px;
}

:global(.catalog-column + .catalog-column) {
  box-shadow: -1px 0 0 var(--tls-color-panel-line);
  padding-left: 10px;
}

:global(.catalog-entry) {
  width: 100%;
  min-width: 0;
  min-height: 34px;
  display: flex;
  align-items: center;
  gap: 10px;
  justify-content: space-between;
  padding: 7px 10px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: #425167;
  cursor: pointer;
  font-size: 13px;
  font-weight: 700;
  text-align: left;
}

:global(.catalog-entry:hover),
:global(.catalog-entry:focus-visible),
:global(.catalog-entry.is-open),
:global(.catalog-entry.is-active) {
  background: var(--tls-color-primary-soft);
  color: var(--tls-color-primary);
  outline: none;
}

:global(.catalog-entry--root) {
  min-height: 40px;
  color: var(--tls-color-text);
  font-size: 15px;
  font-weight: 750;
}

:global(.catalog-entry--second) {
  min-height: 36px;
  color: var(--tls-color-text);
  font-size: 13.5px;
  font-weight: 700;
}

:global(.catalog-entry--leaf) {
  min-height: 32px;
  color: #667085;
  font-size: 12.5px;
  font-weight: 750;
}

:global(.catalog-leaf-group) {
  display: grid;
  gap: 2px;
}

:global(.catalog-entry--leaf-child) {
  min-height: 30px;
  margin-left: 18px;
  color: #748094;
  font-size: 12px;
  font-weight: 700;
}

:global(.catalog-entry__text) {
  min-width: 0;
  flex: 1 1 auto;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  overflow: hidden;
}

:global(.catalog-entry__text > span) {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

:global(.catalog-entry__text > strong) {
  flex: 0 0 auto;
  padding: 2px 6px;
  border-radius: 6px;
  background: rgba(33, 73, 63, 0.1);
  color: var(--tls-color-primary);
  font-weight: 900;
}

:global(.catalog-entry--root .catalog-entry__text > strong) {
  font-size: 14px;
}

:global(.catalog-entry--second .catalog-entry__text > strong) {
  font-size: 12.5px;
}

:global(.catalog-entry--second .catalog-entry__text > strong) {
  background: rgba(33, 73, 63, 0.055);
}

:global(.catalog-entry--leaf .catalog-entry__text > strong) {
  background: rgba(33, 73, 63, 0.045);
  font-size: 12px;
}

:global(.catalog-entry--leaf-child .catalog-entry__text > strong) {
  background: rgba(33, 73, 63, 0.035);
  font-size: 11.5px;
}

:global(.catalog-entry__arrow) {
  flex: 0 0 auto;
  color: #8a96a8;
  font-size: 18px;
  line-height: 1;
}

:global(.volume-catalog__empty) {
  margin: 0;
  padding: 18px 8px 10px;
  color: var(--tls-color-muted);
  font-size: 13px;
  text-align: center;
}
</style>
