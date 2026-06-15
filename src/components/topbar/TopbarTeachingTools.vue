<script setup lang="ts">
import { Brush, Delete, EditPen, RefreshLeft } from '@element-plus/icons-vue'

const tools = [
  { id: 'pen', label: '画笔', icon: EditPen, active: true },
  { id: 'brush', label: '粗细', icon: Brush, active: false },
  { id: 'erase', label: '橡皮', icon: Delete, active: false },
  { id: 'clear', label: '清空', icon: RefreshLeft, active: false },
]
</script>

<template>
  <div class="teaching-tools" aria-label="白板工具">
    <el-tooltip v-for="tool in tools" :key="tool.id" :content="tool.label" placement="bottom">
      <button class="teaching-tools__button" :class="{ 'is-active': tool.active }" type="button">
        <el-icon><component :is="tool.icon" /></el-icon>
      </button>
    </el-tooltip>
    <span class="teaching-tools__color" aria-label="当前颜色" />
  </div>
</template>

<style scoped>
.teaching-tools {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0;
  background: transparent;
}

.teaching-tools__button {
  width: 36px;
  height: 34px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #4f5b6b;
  cursor: pointer;
}

.teaching-tools__button:hover,
.teaching-tools__button:focus-visible,
.teaching-tools__button.is-active {
  background: #ffffff;
  color: var(--tls-color-primary);
  outline: none;
}

.teaching-tools__button.is-active {
  box-shadow: 0 6px 14px rgba(33, 73, 63, 0.1);
}

.teaching-tools__color {
  width: 22px;
  height: 22px;
  margin: 0 7px;
  border-radius: 50%;
  background: var(--tls-color-accent);
  box-shadow: 0 1px 4px rgba(24, 32, 51, 0.16);
}
</style>
