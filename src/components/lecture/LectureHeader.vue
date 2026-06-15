<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  title: string
  brandText: string
  pageIndex: number
  pageCount: number
}>()

const progressPercent = computed(() => {
  if (!props.pageCount) return 0

  return Math.min(100, Math.max(0, ((props.pageIndex + 1) / props.pageCount) * 100))
})

const titleParts = computed(() => {
  const match = props.title.match(/^(\d+(?:\.\d+)+)\s+(.+)$/)

  if (!match) {
    return {
      section: '',
      text: props.title,
    }
  }

  return {
    section: match[1],
    text: match[2],
  }
})

const brandParts = computed(() => {
  if (!props.brandText.startsWith('哇哩')) {
    return {
      mark: props.brandText,
      subject: '',
    }
  }

  return {
    mark: '哇哩',
    subject: props.brandText.slice(2),
  }
})
</script>

<template>
  <header class="lecture-header" :style="{ '--lecture-progress': `${progressPercent}%` }">
    <div class="lecture-header__content">
      <div class="lecture-header__identity">
        <span v-if="titleParts.section" class="lecture-header__section">
          {{ titleParts.section }}
        </span>
        <p class="lecture-header__title" :title="title" :data-reflect="titleParts.text">
          {{ titleParts.text }}
        </p>
      </div>

      <div class="lecture-header__brand" aria-label="讲义品牌">
        <span class="lecture-header__brand-mark">{{ brandParts.mark }}</span>
        <span v-if="brandParts.subject" class="lecture-header__brand-subject">
          {{ brandParts.subject }}
        </span>
      </div>
    </div>

    <div class="lecture-header__progress" aria-hidden="true" />
  </header>
</template>

<style scoped>
.lecture-header {
  --lecture-progress: 0%;
  min-height: var(--tls-slide-header-min-height);
  display: grid;
  grid-template-rows: minmax(48px, auto) 5px;
  gap: 11px;
}

.lecture-header p {
  margin: 0;
}

.lecture-header__content {
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.lecture-header__identity {
  min-width: 0;
  display: inline-flex;
  align-items: center;
  gap: 16px;
}

.lecture-header__section {
  flex: 0 0 auto;
  min-width: 58px;
  height: 46px;
  padding: 0 15px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 14px 14px 14px 5px;
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0)),
    var(--tls-color-primary);
  box-shadow: 0 10px 22px rgba(33, 73, 63, 0.18);
  color: #fff;
  font-size: var(--tls-slide-header-section-font-size);
  font-weight: 900;
  letter-spacing: 0;
}

.lecture-header__title {
  position: relative;
  min-width: 0;
  overflow: hidden;
  color: #19352f;
  font-size: var(--tls-slide-header-title-font-size);
  font-weight: 900;
  line-height: 1.15;
  text-overflow: ellipsis;
  text-shadow:
    0 1px 0 rgba(255, 255, 255, 0.88),
    0 10px 18px rgba(33, 73, 63, 0.08);
  white-space: nowrap;
}

.lecture-header__title::after {
  content: attr(data-reflect);
  pointer-events: none;
  position: absolute;
  left: 0;
  top: calc(100% + 2px);
  max-width: 100%;
  overflow: hidden;
  color: rgba(33, 73, 63, 0.13);
  font: inherit;
  line-height: 1;
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.34), transparent 74%);
  transform: scaleY(-0.42);
  transform-origin: top;
  white-space: nowrap;
}

.lecture-header__brand {
  position: relative;
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding-left: 22px;
  color: #7a8494;
  line-height: 1;
}

.lecture-header__brand::before {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: rgba(33, 73, 63, 0.38);
}

.lecture-header__brand-mark {
  color: #244f45;
  font-size: var(--tls-slide-header-brand-font-size);
  font-weight: 900;
  text-shadow: 0 8px 16px rgba(33, 73, 63, 0.1);
}

.lecture-header__brand-subject {
  padding-top: 1px;
  color: #7c8795;
  font-size: var(--tls-slide-header-brand-subject-font-size);
  font-weight: 800;
}

.lecture-header__progress {
  position: relative;
  height: 5px;
  border-radius: 999px;
  background:
    linear-gradient(90deg, rgba(33, 73, 63, 0.12), rgba(33, 73, 63, 0.06));
}

.lecture-header__progress::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: var(--lecture-progress);
  border-radius: inherit;
  background: linear-gradient(90deg, var(--tls-color-primary), #5c8b78);
  transition: width var(--tls-slide-progress-duration) var(--tls-slide-ease-out);
}

.lecture-header__progress::after {
  content: '';
  position: absolute;
  top: 50%;
  left: var(--lecture-progress);
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--tls-color-primary);
  box-shadow: 0 0 0 2px rgba(33, 73, 63, 0.08);
  transform: translate(-50%, -50%);
  transition: left var(--tls-slide-progress-duration) var(--tls-slide-ease-out);
}
</style>
