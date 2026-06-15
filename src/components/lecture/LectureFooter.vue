<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  pageIndex: number
  pageCount: number
}>()

const emit = defineEmits<{
  previous: []
  next: []
}>()

const currentDigits = computed(() => {
  return String(props.pageIndex + 1).split('').map((digit) => Number(digit))
})

const totalDigits = computed(() => {
  return String(props.pageCount || 1).split('')
})
</script>

<template>
  <footer class="lecture-footer">
    <button
      class="lecture-footer__button lecture-footer__button--previous"
      type="button"
      :disabled="pageIndex === 0"
      aria-label="上一页"
      @click="emit('previous')"
    >
      &lt;
    </button>

    <div class="lecture-footer__rail" aria-live="polite">
      <svg class="lecture-footer__rail-line" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
        <path d="M 0 25 L 37 25 Q 39 25 40 22 L 43 10 Q 44 6 47 6 L 53 6 Q 56 6 57 10 L 60 22 Q 61 25 63 25 L 100 25" />
      </svg>

      <div class="lecture-footer__page" :aria-label="`第 ${pageIndex + 1} 页，共 ${pageCount || 1} 页`">
        <span class="lecture-footer__current" aria-hidden="true">
          <span
            v-for="(digit, index) in currentDigits"
            :key="`${currentDigits.length}-${index}`"
            class="lecture-footer__digit"
          >
            <span class="lecture-footer__digit-strip" :style="{ '--digit': digit }">
              <span v-for="value in 10" :key="value - 1">{{ value - 1 }}</span>
            </span>
          </span>
        </span>
        <span class="lecture-footer__divider" aria-hidden="true">/</span>
        <span class="lecture-footer__total" aria-hidden="true">
          <span v-for="(digit, index) in totalDigits" :key="`${digit}-${index}`">{{ digit }}</span>
        </span>
      </div>
    </div>

    <button
      class="lecture-footer__button lecture-footer__button--next"
      type="button"
      :disabled="pageIndex >= pageCount - 1"
      aria-label="下一页"
      @click="emit('next')"
    >
      &gt;
    </button>
  </footer>
</template>

<style scoped>
.lecture-footer {
  min-height: var(--tls-slide-footer-min-height);
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr) 34px;
  align-items: end;
  padding-top: 0;
  padding-bottom: 0;
  color: #7a8596;
  font-size: var(--tls-slide-footer-total-font-size);
  font-weight: 800;
}

.lecture-footer__rail {
  position: relative;
  min-width: 0;
  height: var(--tls-slide-footer-min-height);
  display: grid;
  place-items: center;
  transform: translateY(2px);
}

.lecture-footer__rail-line {
  position: absolute;
  inset: 0;
  width: 100%;
  height: var(--tls-slide-footer-min-height);
  overflow: visible;
}

.lecture-footer__rail-line path {
  fill: none;
  stroke: rgba(33, 73, 63, 0.24);
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.15;
  vector-effect: non-scaling-stroke;
}

.lecture-footer__page {
  position: relative;
  z-index: 1;
  min-width: 76px;
  height: 24px;
  padding: 0 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  color: #697587;
  font-variant-numeric: tabular-nums;
  transform: translateY(7px);
}

.lecture-footer__current {
  height: 24px;
  display: inline-flex;
  overflow: hidden;
  color: var(--tls-color-primary);
  font-size: var(--tls-slide-footer-current-font-size);
  font-weight: 900;
  line-height: 24px;
}

.lecture-footer__digit {
  width: 13px;
  height: 24px;
  display: inline-block;
  overflow: hidden;
}

.lecture-footer__digit-strip {
  --digit: 0;
  display: flex;
  flex-direction: column;
  transform: translateY(calc(var(--digit) * -24px));
  transition: transform var(--tls-slide-control-duration) var(--tls-slide-ease-out);
  will-change: transform;
}

.lecture-footer__digit-strip span {
  height: 24px;
  line-height: 24px;
}

.lecture-footer__divider {
  color: rgba(105, 117, 135, 0.52);
}

.lecture-footer__total {
  display: inline-flex;
  color: #8a94a3;
  font-size: var(--tls-slide-footer-total-font-size);
  font-weight: 800;
}

.lecture-footer__button {
  position: relative;
  z-index: 1;
  width: 32px;
  height: 28px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 999px;
  background: #fff;
  color: rgba(33, 73, 63, 0.66);
  cursor: pointer;
  font-size: var(--tls-slide-footer-button-font-size);
  font-weight: 900;
  line-height: 1;
  transition:
    transform 180ms var(--tls-slide-ease-out),
    background 180ms ease,
    color 180ms ease;
}

.lecture-footer__button--previous {
  justify-self: start;
}

.lecture-footer__button--next {
  justify-self: end;
}

.lecture-footer__button:hover,
.lecture-footer__button:focus-visible {
  background: rgba(33, 73, 63, 0.08);
  color: var(--tls-color-primary);
  outline: none;
  transform: translateY(-1px);
}

.lecture-footer__button:active {
  transform: translateY(1px) scale(0.9);
}

.lecture-footer__button:disabled {
  cursor: not-allowed;
  opacity: 0.3;
}

.lecture-footer__button:disabled:hover {
  background: #fff;
  color: rgba(33, 73, 63, 0.66);
  transform: none;
}
</style>
