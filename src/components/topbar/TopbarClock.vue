<script setup lang="ts">
defineProps<{
  teachingClock: string
  teachingClockParts: {
    hour: string[]
    minute: string[]
  }
}>()
</script>

<template>
  <div class="topbar-clock" :aria-label="`当前时间 ${teachingClock}`">
    <span
      v-for="(digit, index) in teachingClockParts.hour"
      :key="`hour-${index}-${digit}`"
      class="topbar-clock__digit"
    >
      {{ digit }}
    </span>
    <span class="topbar-clock__separator">:</span>
    <span
      v-for="(digit, index) in teachingClockParts.minute"
      :key="`minute-${index}-${digit}`"
      class="topbar-clock__digit"
    >
      {{ digit }}
    </span>
  </div>
</template>

<style scoped>
.topbar-clock {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--tls-color-text);
  font-variant-numeric: tabular-nums;
}

.topbar-clock__digit {
  width: 24px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: 7px;
  background: var(--tls-color-paper);
  box-shadow:
    inset 0 -10px 18px rgba(24, 32, 51, 0.04),
    0 1px 3px rgba(24, 32, 51, 0.08);
  font-size: 18px;
  font-weight: 800;
  line-height: 1;
}

.topbar-clock__separator {
  padding: 0 1px;
  color: #647084;
  font-size: 20px;
  font-weight: 800;
}
</style>
