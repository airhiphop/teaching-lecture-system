<script setup lang="ts">
import { ArrowDown, Reading } from '@element-plus/icons-vue'
import type { CoursePackage } from './types'

defineProps<{
  appName: string
  brandMark: string
  coursePackages: CoursePackage[]
  currentPackage: CoursePackage
}>()

const emit = defineEmits<{
  selectPackage: [packageId: string]
}>()
</script>

<template>
  <el-popover placement="bottom-start" :width="280" trigger="click" popper-class="course-entry-popper">
    <template #reference>
      <button class="course-entry" type="button" aria-label="切换课程包">
        <span class="course-entry__mark">{{ brandMark }}</span>
        <span class="course-entry__text">
          <strong>{{ currentPackage.title }}</strong>
          <small>{{ appName }}</small>
        </span>
        <el-icon class="course-entry__arrow"><ArrowDown /></el-icon>
      </button>
    </template>

    <div class="course-menu">
      <p class="course-menu__title">课程包</p>
      <button
        v-for="coursePackage in coursePackages"
        :key="coursePackage.id"
        class="course-menu__item"
        :class="{ 'is-active': coursePackage.id === currentPackage.id }"
        type="button"
        @click="emit('selectPackage', coursePackage.id)"
      >
        <el-icon><Reading /></el-icon>
        <span>
          <strong>{{ coursePackage.title }}</strong>
          <small>{{ coursePackage.stage }} · {{ coursePackage.volumes.length }} 册</small>
        </span>
      </button>
    </div>
  </el-popover>
</template>

<style scoped>
.course-entry {
  width: 100%;
  height: 42px;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 0 10px 0 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--tls-color-text);
  cursor: pointer;
  text-align: left;
}

.course-entry:hover,
.course-entry:focus-visible {
  background: var(--tls-color-primary-soft);
  outline: none;
}

.course-entry__mark {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  border-radius: 8px;
  background: var(--tls-color-primary);
  color: var(--tls-color-paper);
  font-size: 16px;
  font-weight: 900;
}

.course-entry__text {
  min-width: 0;
  display: grid;
  gap: 2px;
}

.course-entry__text strong,
.course-menu__item strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 15px;
  line-height: 1.2;
}

.course-entry__text small,
.course-menu__item small {
  overflow: hidden;
  color: var(--tls-color-muted);
  font-size: 12px;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.course-entry__arrow {
  margin-left: auto;
  color: var(--tls-color-muted);
}

.course-menu {
  display: grid;
  gap: 6px;
}

.course-menu__title {
  margin: 0 0 4px;
  color: var(--tls-color-muted);
  font-size: 12px;
  font-weight: 800;
}

.course-menu__item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--tls-color-text);
  cursor: pointer;
  text-align: left;
}

.course-menu__item:hover,
.course-menu__item.is-active {
  background: var(--tls-color-primary-soft);
}

.course-menu__item span {
  min-width: 0;
  display: grid;
  gap: 3px;
}
</style>
