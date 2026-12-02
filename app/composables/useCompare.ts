// Comparison of up to three catalogue entries side by side (FR-43).
// The selection is kept in the browser (localStorage, prefix md-) so that "Reset demo data" clears it.
import { STORAGE_PREFIX } from '~/composables/usePrototype'

export const COMPARE_LIMIT = 3

export function useCompare() {
  const ids = useLocalStorage<string[]>(`${STORAGE_PREFIX}compare`, [])

  const count = computed(() => ids.value.length)
  const isFull = computed(() => ids.value.length >= COMPARE_LIMIT)

  function has(id: string) {
    return ids.value.includes(id)
  }

  /** Adds or removes an entry; returns false when the limit is reached */
  function toggle(id: string) {
    if (ids.value.includes(id)) {
      ids.value = ids.value.filter(entry => entry !== id)
      return true
    }
    if (ids.value.length >= COMPARE_LIMIT) {
      return false
    }
    ids.value = [...ids.value, id]
    return true
  }

  function remove(id: string) {
    ids.value = ids.value.filter(entry => entry !== id)
  }

  function clear() {
    ids.value = []
  }

  return { ids, count, isFull, has, toggle, remove, clear }
}
