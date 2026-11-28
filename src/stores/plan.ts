import { computed } from 'vue'
import { defineStore } from 'pinia'
import { usePersistedRef } from '@/composables/useLocalStorage'
import { buildPlan } from '@/utils/plan'

export const usePlanStore = defineStore('plan', () => {
  const selectedIds = usePersistedRef<string[]>('plan:selected', [])
  const days = usePersistedRef<number>('plan:days', 2)

  const result = computed(() => buildPlan(selectedIds.value, days.value))

  function toggle(id: string): boolean {
    const added = !selectedIds.value.includes(id)
    selectedIds.value = added
      ? [...selectedIds.value, id]
      : selectedIds.value.filter((x) => x !== id)
    return added
  }

  function has(id: string): boolean {
    return selectedIds.value.includes(id)
  }

  function clear() {
    selectedIds.value = []
  }

  return { selectedIds, days, result, toggle, has, clear }
})
