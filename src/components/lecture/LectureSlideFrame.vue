<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  lectureSlideCanvas,
  renderedSlideCanvasSize,
  resolveSlideCanvasScale,
  type SlideCanvasSize,
} from './slideCanvas'

const props = defineProps<{
  teaching?: boolean
  ariaLabel?: string
}>()

const stageRef = ref<HTMLElement | null>(null)
const stageSize = ref<SlideCanvasSize>({ width: 0, height: 0 })

let observer: ResizeObserver | null = null

const frameScale = computed(() => {
  return resolveSlideCanvasScale(stageSize.value, Boolean(props.teaching))
})

const frameStyle = computed(() => {
  return {
    '--lecture-slide-width': `${lectureSlideCanvas.width}px`,
    '--lecture-slide-height': `${lectureSlideCanvas.height}px`,
    '--lecture-slide-scale': String(frameScale.value),
  }
})

const frameShellStyle = computed(() => {
  const size = renderedSlideCanvasSize(frameScale.value)

  return {
    width: `${size.width}px`,
    height: `${size.height}px`,
  }
})

function updateStageSize() {
  const stage = stageRef.value
  if (!stage) return

  const rect = stage.getBoundingClientRect()
  if (rect.width > 0 && rect.height > 0) {
    stageSize.value = { width: rect.width, height: rect.height }
  }
}

function handleResize() {
  updateStageSize()
}

watch(() => props.teaching, (teaching) => {
  if (!teaching) return

  updateStageSize()
  void nextTick().then(updateStageSize)
  window.requestAnimationFrame(updateStageSize)
  window.setTimeout(updateStageSize, 120)
  window.setTimeout(updateStageSize, 360)
})

onMounted(() => {
  void nextTick().then(updateStageSize)
  window.setTimeout(updateStageSize, 100)
  window.addEventListener('resize', handleResize)

  observer = new ResizeObserver(handleResize)
  if (stageRef.value) observer.observe(stageRef.value)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <section
    ref="stageRef"
    class="lecture-slide-stage"
    :class="{ 'lecture-slide-stage--teaching': teaching }"
    :aria-label="ariaLabel"
  >
    <div class="lecture-slide-frame-shell" :style="frameShellStyle">
      <div
        class="lecture-slide-frame"
        :class="{ 'lecture-slide-frame--teaching': teaching }"
        :style="frameStyle"
        :data-scale="frameScale.toFixed(3)"
      >
        <div class="lecture-slide-frame__content">
          <slot />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.lecture-slide-stage {
  min-height: 100%;
  display: grid;
  place-items: center;
  padding: var(--tls-preview-stage-padding);
  overflow: hidden;
}

.lecture-slide-stage--teaching {
  width: 100%;
  height: 100%;
  padding: var(--tls-teaching-stage-padding);
  overflow: hidden;
}

.lecture-slide-frame-shell {
  position: relative;
  min-width: 0;
  min-height: 0;
}

.lecture-slide-frame {
  --lecture-slide-scale: 1;
  position: absolute;
  inset: 0 auto auto 0;
  width: var(--lecture-slide-width);
  height: var(--lecture-slide-height);
  min-height: 0;
  display: grid;
  place-items: center;
  padding: var(--tls-slide-safe-margin);
  overflow: hidden;
  border: 1px solid rgba(33, 73, 63, 0.16);
  border-radius: var(--tls-slide-radius);
  background: var(--tls-color-paper);
  box-shadow: var(--tls-shadow-page);
  transform: scale(var(--lecture-slide-scale));
  transform-origin: top left;
  transition: box-shadow 220ms ease;
}

.lecture-slide-frame--teaching {
  border-radius: 0;
  box-shadow: var(--tls-shadow-page-teach);
}

.lecture-slide-frame__content {
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  text-align: center;
}
</style>
