<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import LectureSlideFrame from './components/lecture/LectureSlideFrame.vue'
import LectureViewport from './components/lecture/LectureViewport.vue'
import AppTopbar from './components/topbar/AppTopbar.vue'
import type { AppMode } from './components/topbar/types'
import { useCourseCatalog } from './composables/useCourseCatalog'
import { useCourseContent } from './composables/useCourseContent'
import { useTeachingClock } from './composables/useTeachingClock'
import { appConfig } from './config/app.config'

interface SavedWorkspaceState {
  courseId?: string
  volumeId?: string
  contentId?: string
}

interface PersistedWorkspaceState {
  courseId: string
  volumeId: string
  contentId: string
}

const workspaceStateStorageKey = 'teaching-lecture-system.workspace'

function readWorkspaceState(): SavedWorkspaceState {
  const params = new URLSearchParams(window.location.search)
  const fromUrl = {
    courseId: params.get('course') ?? undefined,
    volumeId: params.get('volume') ?? undefined,
    contentId: params.get('content') ?? undefined,
  }

  if (fromUrl.courseId || fromUrl.volumeId || fromUrl.contentId) return fromUrl

  try {
    const stored = window.localStorage.getItem(workspaceStateStorageKey)
    if (!stored) return {}

    const parsed = JSON.parse(stored) as SavedWorkspaceState
    return {
      courseId: typeof parsed.courseId === 'string' ? parsed.courseId : undefined,
      volumeId: typeof parsed.volumeId === 'string' ? parsed.volumeId : undefined,
      contentId: typeof parsed.contentId === 'string' ? parsed.contentId : undefined,
    }
  } catch {
    return {}
  }
}

function writeWorkspaceState(state: PersistedWorkspaceState) {
  const params = new URLSearchParams(window.location.search)
  params.set('course', state.courseId)
  params.set('volume', state.volumeId)
  params.set('content', state.contentId)

  const nextUrl = `${window.location.pathname}?${params.toString()}${window.location.hash}`
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`

  if (nextUrl !== currentUrl) {
    window.history.replaceState(null, '', nextUrl)
  }

  window.localStorage.setItem(workspaceStateStorageKey, JSON.stringify(state))
}

const initialWorkspaceState = readWorkspaceState()
const appMode = ref<AppMode>('edit')
const {
  coursePackages,
  currentPackage,
  currentVolume,
  selectedPackageId,
  selectedVolumeId,
  loading: catalogLoading,
  error: catalogError,
  selectPackage,
  selectVolume,
} = useCourseCatalog({
  initialPackageId: initialWorkspaceState.courseId,
  initialVolumeId: initialWorkspaceState.volumeId,
})
const selectedContentId = ref(initialWorkspaceState.contentId ?? '')

const currentContents = computed(() => currentPackage.value?.contents ?? [])
const currentContent = computed(() => {
  return currentContents.value.find((content) => content.id === selectedContentId.value) ?? null
})
const lectureBrandText = computed(() => {
  const stage = currentPackage.value?.stage ?? ''
  const subject = currentPackage.value?.subject ?? '数学'
  return `哇哩${stage}${subject}`
})
const selectedPackageIdRef = computed(() => selectedPackageId.value)
const selectedContentIdRef = computed(() => selectedContentId.value)
const {
  content: loadedContent,
  loading: contentLoading,
  error: contentError,
} = useCourseContent(selectedPackageIdRef, selectedContentIdRef)

const { teachingClock, teachingClockParts } = useTeachingClock()

async function enterTeachingMode() {
  appMode.value = 'teach'

  try {
    await document.documentElement.requestFullscreen?.()
  } catch {
    // Fullscreen may be blocked by the browser; the in-page teaching layout still applies.
  }
}

async function exitTeachingMode() {
  appMode.value = 'edit'

  try {
    if (document.fullscreenElement) await document.exitFullscreen?.()
  } catch {
    // Keep app state correct even if the browser refuses to exit fullscreen.
  }
}

async function setMode(mode: AppMode) {
  if (mode === 'teach') {
    await enterTeachingMode()
    return
  }

  await exitTeachingMode()
}

function handleFullscreenChange() {
  if (!document.fullscreenElement && appMode.value === 'teach') {
    appMode.value = 'edit'
  }
}

function selectContent(contentId: string) {
  selectedContentId.value = contentId
}

watch(currentVolume, (volume) => {
  if (!volume?.contentIds?.includes(selectedContentId.value)) {
    selectedContentId.value = volume?.contentIds?.[0] ?? ''
  }
}, { immediate: true })

watch([
  selectedPackageId,
  selectedVolumeId,
  selectedContentId,
], ([courseId, volumeId, contentId]) => {
  if (!courseId || !volumeId || !contentId) return
  writeWorkspaceState({ courseId, volumeId, contentId })
})

onMounted(() => {
  document.addEventListener('fullscreenchange', handleFullscreenChange)
})

onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
})
</script>

<template>
  <el-container class="app-shell" :class="{ 'is-teaching': appMode === 'teach' }">
    <el-header class="app-header">
      <AppTopbar
        v-if="currentPackage"
        :app-name="appConfig.appName"
        :brand-mark="appConfig.brandMark"
        :course-packages="coursePackages"
        :current-package="currentPackage"
        :contents="currentContents"
        :mode="appMode"
        :selected-volume-id="selectedVolumeId"
        :selected-content-id="selectedContentId"
        :teaching-clock="teachingClock"
        :teaching-clock-parts="teachingClockParts"
        @select-package="selectPackage"
        @select-volume="selectVolume"
        @select-content="selectContent"
        @set-mode="setMode"
      />
      <div v-else class="app-header__loading">
        <span class="app-header__mark">{{ appConfig.brandMark }}</span>
        <span>{{ catalogLoading ? '正在加载课程目录' : '课程目录未加载' }}</span>
      </div>
    </el-header>

    <el-container class="workspace" :class="{ 'workspace--editing': appMode === 'edit' }">
      <el-main class="preview-pane">
        <LectureSlideFrame :teaching="appMode === 'teach'" aria-label="讲义预览">
          <LectureViewport
            v-if="loadedContent && !contentLoading && !contentError"
            :content="loadedContent"
            :brand-text="lectureBrandText"
          />
          <template v-else-if="catalogError">
            <p class="slide-kicker">
              {{ currentPackage?.title ?? appConfig.appName }}
              <template v-if="currentVolume"> · {{ currentVolume.title }}</template>
            </p>
            <h2>{{ currentContent?.title ?? (appMode === 'teach' ? '授课展示区' : '讲义预览区') }}</h2>
            <p>{{ catalogError }}</p>
          </template>
          <template v-else-if="contentLoading">
            <p class="slide-kicker">
              {{ currentPackage?.title ?? appConfig.appName }}
              <template v-if="currentVolume"> · {{ currentVolume.title }}</template>
            </p>
            <h2>{{ currentContent?.title ?? (appMode === 'teach' ? '授课展示区' : '讲义预览区') }}</h2>
            <p>正在加载正文内容...</p>
          </template>
          <template v-else-if="contentError">
            <p class="slide-kicker">
              {{ currentPackage?.title ?? appConfig.appName }}
              <template v-if="currentVolume"> · {{ currentVolume.title }}</template>
            </p>
            <h2>{{ currentContent?.title ?? '正文未迁入' }}</h2>
            <p>{{ contentError }}</p>
            <p v-if="currentContent">
              {{ currentContent.section ?? '目录项' }} · {{ currentContent.type }} · {{ currentContent.file }}
            </p>
          </template>
          <template v-else-if="currentContent">
            <p class="slide-kicker">
              {{ currentPackage?.title ?? appConfig.appName }}
              <template v-if="currentVolume"> · {{ currentVolume.title }}</template>
            </p>
            <h2>{{ currentContent.title }}</h2>
            <p>{{ currentContent.section ?? '目录项' }} · {{ currentContent.type }} · {{ currentContent.file }}</p>
          </template>
          <template v-else>
            <p class="slide-kicker">
              {{ currentPackage?.title ?? appConfig.appName }}
              <template v-if="currentVolume"> · {{ currentVolume.title }}</template>
            </p>
            <h2>{{ appMode === 'teach' ? '授课展示区' : '讲义预览区' }}</h2>
            <p>
              {{ appMode === 'teach'
                ? '这里后续承接全屏授课页面与白板批注。'
                : '这里后续承接 TeachingContent 渲染结果。' }}
            </p>
          </template>
        </LectureSlideFrame>
      </el-main>

      <el-aside v-if="appMode === 'edit'" class="editor-pane">
        <section class="editor-shell" aria-label="编辑面板">
          <header class="panel-header">
            <div>
              <p class="eyebrow">Workbench</p>
              <h2>编辑面板</h2>
            </div>
            <el-tag effect="plain">空状态</el-tag>
          </header>

          <div class="panel-section">
            <span class="section-label">当前课程包</span>
            <p v-if="currentPackage">
              {{ currentPackage.title }}，当前册别：{{ currentVolume?.title ?? '未选择' }}。
            </p>
            <p v-else>{{ catalogLoading ? '正在加载课程目录。' : '暂无可用课程目录。' }}</p>
          </div>

          <div class="panel-section">
            <span class="section-label">当前目录</span>
            <p v-if="currentContent">
              {{ currentContent.section ?? '目录项' }} {{ currentContent.title }}
            </p>
            <p v-else>当前册别暂未选择目录项。</p>
          </div>

          <div class="panel-section">
            <span class="section-label">编辑能力</span>
            <p>后续迁移页面管理、块管理、整章 JSON 和模板库。</p>
          </div>

          <div class="panel-actions">
            <el-button>加载课程包</el-button>
            <el-button type="primary">新建讲义</el-button>
          </div>
        </section>
      </el-aside>
    </el-container>
  </el-container>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  background: var(--tls-color-app-bg);
}

.app-header.el-header {
  height: var(--tls-topbar-height);
  padding: 0;
}

.app-header__loading {
  height: var(--tls-topbar-height);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 20px;
  background: var(--tls-color-surface);
  box-shadow: var(--tls-shadow-topbar);
  color: var(--tls-color-muted);
  font-weight: 800;
}

.app-header__mark {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  background: var(--tls-color-primary);
  color: var(--tls-color-paper);
  font-size: 16px;
  font-weight: 900;
}

.workspace {
  height: calc(100vh - var(--tls-topbar-height));
}

.workspace--editing {
  display: grid;
  grid-template-columns: minmax(var(--tls-workspace-preview-min), 58fr) minmax(var(--tls-workspace-editor-min), 42fr);
}

.preview-pane {
  min-width: 0;
  padding: var(--tls-preview-padding-y) var(--tls-preview-padding-x);
  overflow: auto;
}

.app-shell.is-teaching .preview-pane {
  padding: 12px;
}

.slide-kicker {
  margin: 0 0 12px;
  color: var(--tls-color-primary);
  font-size: 14px;
  font-weight: 800;
}

h2,
p {
  margin: 0;
}

.preview-pane h2 {
  margin-bottom: 12px;
  color: var(--tls-color-text);
  font-size: 34px;
  line-height: 1.2;
  letter-spacing: 0;
}

.preview-pane p {
  color: #5c6675;
  font-size: 17px;
  line-height: 1.7;
}

.editor-pane {
  width: auto;
  min-width: 520px;
  height: 100%;
  padding: 0;
  overflow: auto;
  background: var(--tls-color-surface);
  box-shadow:
    -1px 0 0 var(--tls-color-panel-line),
    inset 0 1px 0 var(--tls-color-panel-line);
}

.editor-shell {
  min-height: 100%;
  padding: var(--tls-editor-padding);
  background: transparent;
}

.panel-header,
.panel-actions {
  display: flex;
  align-items: center;
}

.panel-header {
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 18px;
  box-shadow: inset 0 -1px 0 var(--tls-color-panel-line);
}

.eyebrow {
  margin: 0 0 3px;
  color: var(--tls-color-muted);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0;
  text-transform: uppercase;
}

.panel-header h2 {
  margin: 0;
  color: var(--tls-color-text);
  font-size: 20px;
  line-height: 1.25;
  letter-spacing: 0;
}

.panel-section {
  padding: 18px 0;
  box-shadow: inset 0 -1px 0 var(--tls-color-panel-line);
}

.section-label {
  display: block;
  margin-bottom: 8px;
  color: var(--tls-color-primary);
  font-size: 13px;
  font-weight: 800;
}

.panel-section p {
  color: #5c6675;
  font-size: 14px;
  line-height: 1.7;
}

.panel-actions {
  gap: 10px;
  padding-top: 20px;
}
</style>
