<script setup lang="ts">
import TopbarClock from './TopbarClock.vue'
import TopbarCourseEntry from './TopbarCourseEntry.vue'
import TopbarModeSwitch from './TopbarModeSwitch.vue'
import TopbarTeachingTools from './TopbarTeachingTools.vue'
import TopbarVolumeNav from './TopbarVolumeNav.vue'
import type { AppMode, CourseContent, CoursePackage } from './types'

defineProps<{
  appName: string
  brandMark: string
  coursePackages: CoursePackage[]
  currentPackage: CoursePackage
  contents: CourseContent[]
  mode: AppMode
  selectedVolumeId: string
  selectedContentId: string
  teachingClock: string
  teachingClockParts: {
    hour: string[]
    minute: string[]
  }
}>()

const emit = defineEmits<{
  selectPackage: [packageId: string]
  selectVolume: [volumeId: string]
  selectContent: [contentId: string]
  setMode: [mode: AppMode]
}>()
</script>

<template>
  <header class="app-topbar" :data-mode="mode">
    <section class="app-topbar__left" aria-label="系统入口">
      <div v-if="mode === 'teach'" class="app-topbar__left-panel">
        <TopbarClock
          :teaching-clock="teachingClock"
          :teaching-clock-parts="teachingClockParts"
        />
      </div>
      <div v-else class="app-topbar__left-panel">
        <TopbarCourseEntry
          :app-name="appName"
          :brand-mark="brandMark"
          :course-packages="coursePackages"
          :current-package="currentPackage"
          @select-package="emit('selectPackage', $event)"
        />
      </div>
    </section>

    <section class="app-topbar__center" aria-label="顶栏主要工具">
      <Transition name="topbar-swap" mode="out-in">
        <TopbarTeachingTools v-if="mode === 'teach'" key="tools" />
        <TopbarVolumeNav
          v-else
          key="volumes"
          :volumes="currentPackage.volumes"
          :contents="contents"
          :selected-volume-id="selectedVolumeId"
          :selected-content-id="selectedContentId"
          @select-volume="emit('selectVolume', $event)"
          @select-content="emit('selectContent', $event)"
        />
      </Transition>
    </section>

    <section class="app-topbar__right" aria-label="模式切换">
      <TopbarModeSwitch :mode="mode" @set-mode="emit('setMode', $event)" />
    </section>
  </header>
</template>

<style scoped>
.app-topbar {
  height: 64px;
  display: grid;
  grid-template-columns: var(--tls-topbar-left-width) minmax(0, 1fr) var(--tls-topbar-right-width);
  align-items: center;
  gap: 16px;
  padding: 0 20px;
  background: color-mix(in srgb, var(--tls-color-surface) 98%, transparent);
  box-shadow: var(--tls-shadow-topbar);
}

.app-topbar__left,
.app-topbar__center,
.app-topbar__right,
.app-topbar__left-panel {
  min-width: 0;
  display: flex;
  align-items: center;
}

.app-topbar__left,
.app-topbar__left-panel {
  justify-content: flex-start;
}

.app-topbar__left-panel {
  width: 100%;
}

.app-topbar__center {
  justify-content: center;
}

.app-topbar__center > * {
  max-width: min(var(--tls-topbar-center-max-width), 100%);
}

.app-topbar__right {
  justify-content: flex-end;
}

.topbar-swap-enter-active,
.topbar-swap-leave-active {
  transition:
    opacity 180ms ease,
    transform 180ms ease,
    filter 180ms ease;
}

.topbar-swap-enter-from,
.topbar-swap-leave-to {
  opacity: 0;
  filter: blur(4px);
  transform: translateY(4px);
}
</style>
