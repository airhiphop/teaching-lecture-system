<script setup lang="ts">
import { computed } from 'vue'
import { EditPen, FullScreen } from '@element-plus/icons-vue'
import type { AppMode } from './types'

const props = defineProps<{
  mode: AppMode
}>()

const emit = defineEmits<{
  setMode: [mode: AppMode]
}>()

const isTeachingMode = computed(() => props.mode === 'teach')
const nextMode = computed<AppMode>(() => (isTeachingMode.value ? 'edit' : 'teach'))
const label = computed(() => (isTeachingMode.value ? '编辑' : '授课'))
</script>

<template>
  <el-button class="mode-switch" type="primary" @click="emit('setMode', nextMode)">
    <el-icon>
      <EditPen v-if="isTeachingMode" />
      <FullScreen v-else />
    </el-icon>
    <span>{{ label }}</span>
  </el-button>
</template>

<style scoped>
.mode-switch.el-button {
  height: 42px;
  min-width: 86px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--tls-color-primary);
  font-size: 16px;
  font-weight: 900;
  box-shadow: none;
}

.mode-switch.el-button .el-icon {
  font-size: 19px;
}

.mode-switch.el-button:hover,
.mode-switch.el-button:focus-visible {
  background: var(--tls-color-primary-soft);
  color: var(--tls-color-primary-hover);
}
</style>
