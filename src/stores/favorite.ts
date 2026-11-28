import { computed } from 'vue'
import { defineStore } from 'pinia'
import { usePersistedRef } from '@/composables/useLocalStorage'

export const useFavoriteStore = defineStore('favorite', () => {
  const ids = usePersistedRef<string[]>('favorites', [])

  const isFavorite = (id: string) => ids.value.includes(id)

  function toggle(id: string): boolean {
    const next = isFavorite(id)
      ? ids.value.filter((x) => x !== id)
      : [...ids.value, id]
    ids.value = next
    return !isFavorite(id)
  }

  const count = computed(() => ids.value.length)

  return { ids, count, isFavorite, toggle }
})
