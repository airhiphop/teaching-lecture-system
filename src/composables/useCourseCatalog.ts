import { computed, onMounted, ref, watch } from 'vue'
import type { CoursePackage } from '../components/topbar/types'

interface CourseCatalogOptions {
  initialPackageId?: string
  initialVolumeId?: string
}

export function useCourseCatalog(options: CourseCatalogOptions = {}) {
  const coursePackages = ref<CoursePackage[]>([])
  const catalogById = ref<Record<string, CoursePackage>>({})
  const selectedPackageId = ref(options.initialPackageId ?? '')
  const selectedVolumeId = ref(options.initialVolumeId ?? '')
  const loading = ref(false)
  const error = ref('')

  const currentPackage = computed(() => {
    return catalogById.value[selectedPackageId.value]
      ?? coursePackages.value.find((coursePackage) => coursePackage.id === selectedPackageId.value)
      ?? coursePackages.value[0]
      ?? null
  })

  const currentVolume = computed(() => {
    const coursePackage = currentPackage.value
    if (!coursePackage) return null

    return coursePackage.volumes.find((volume) => volume.id === selectedVolumeId.value)
      ?? coursePackage.volumes[0]
      ?? null
  })

  async function fetchJson<T>(url: string): Promise<T> {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`课程目录加载失败：${response.status}`)
    return await response.json() as T
  }

  async function loadCourseCatalog(packageId: string) {
    if (!packageId || catalogById.value[packageId]) return

    const catalog = await fetchJson<CoursePackage>(`/api/courses/${packageId}/catalog`)
    catalogById.value = {
      ...catalogById.value,
      [packageId]: catalog,
    }

    coursePackages.value = coursePackages.value.map((coursePackage) => {
      return coursePackage.id === packageId ? catalog : coursePackage
    })
  }

  async function loadCoursePackages() {
    loading.value = true
    error.value = ''

    try {
      const packages = await fetchJson<CoursePackage[]>('/api/courses')
      coursePackages.value = packages

      if (!selectedPackageId.value || !packages.some((coursePackage) => coursePackage.id === selectedPackageId.value)) {
        selectedPackageId.value = packages[0]?.id ?? ''
      }

      if (selectedPackageId.value) {
        await loadCourseCatalog(selectedPackageId.value)
      }
    } catch (cause) {
      error.value = cause instanceof Error ? cause.message : '课程目录加载失败'
      coursePackages.value = []
      catalogById.value = {}
      selectedPackageId.value = ''
      selectedVolumeId.value = ''
    } finally {
      loading.value = false
    }
  }

  async function selectPackage(packageId: string) {
    selectedPackageId.value = packageId
    try {
      await loadCourseCatalog(packageId)
    } catch (cause) {
      error.value = cause instanceof Error ? cause.message : '课程目录加载失败'
    }
  }

  function selectVolume(volumeId: string) {
    selectedVolumeId.value = volumeId
  }

  watch(currentPackage, (coursePackage) => {
    if (!coursePackage) {
      selectedVolumeId.value = ''
      return
    }

    if (!coursePackage.volumes.some((volume) => volume.id === selectedVolumeId.value)) {
      selectedVolumeId.value = coursePackage.volumes[0]?.id ?? ''
    }
  }, { immediate: true })

  onMounted(loadCoursePackages)

  return {
    coursePackages,
    currentPackage,
    currentVolume,
    selectedPackageId,
    selectedVolumeId,
    loading,
    error,
    loadCoursePackages,
    loadCourseCatalog,
    selectPackage,
    selectVolume,
  }
}
