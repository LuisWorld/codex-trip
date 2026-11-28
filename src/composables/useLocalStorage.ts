import { ref, watch, type Ref } from 'vue'

const PREFIX = 'trip:'

export function usePersistedRef<T>(key: string, initial: T): Ref<T> {
  const storageKey = PREFIX + key
  let value = initial
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw !== null) value = JSON.parse(raw) as T
  } catch {
    value = initial
  }

  const state = ref(value) as Ref<T>

  watch(
    state,
    (val) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(val))
      } catch {
        /* 隐私模式下写入失败时忽略 */
      }
    },
    { deep: true },
  )

  return state
}

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw === null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}
