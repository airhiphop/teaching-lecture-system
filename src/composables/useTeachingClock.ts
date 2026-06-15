import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

export function useTeachingClock() {
  const currentTime = ref(new Date())
  let clockTimer: number | null = null

  const teachingClock = computed(() => currentTime.value.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }))

  const teachingClockParts = computed(() => {
    const [hour = '00', minute = '00'] = teachingClock.value.split(':')
    return {
      hour: hour.padStart(2, '0').slice(-2).split(''),
      minute: minute.padStart(2, '0').slice(-2).split(''),
    }
  })

  onMounted(() => {
    clockTimer = window.setInterval(() => {
      currentTime.value = new Date()
    }, 30_000)
  })

  onBeforeUnmount(() => {
    if (clockTimer !== null) window.clearInterval(clockTimer)
  })

  return {
    teachingClock,
    teachingClockParts,
  }
}
