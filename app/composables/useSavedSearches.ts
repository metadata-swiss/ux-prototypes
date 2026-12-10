// Saved searches: a search including its filters, kept in the browser (localStorage, prefix md-)
// so that "Reset demo data" removes them. See CLAUDE.md rule 5.
// The query string is stored as-is, so a saved search can be reopened with /search?<query>.
import { STORAGE_PREFIX } from '~/composables/usePrototype'

export interface SavedSearch {
  id: string
  /** Name given by the user */
  label: string
  /** Query string without the leading "?", e.g. "q=charging&type=dataset" */
  query: string
  /** ISO date of creation */
  created: string
  /** Number of results when it was saved – shown as a hint, not updated automatically */
  resultCount: number
}

/** Human-readable summary of a query string, e.g. "charging · Datasets · FSO" */
export function describeQuery(query: string, labels: { facet: (key: string, value: string) => string, facetName: (key: string) => string }) {
  const params = new URLSearchParams(query)
  const parts: string[] = []
  const q = params.get('q')
  if (q) {
    parts.push(`“${q}”`)
  }
  for (const key of ['type', 'access', 'theme', 'org', 'level', 'format', 'space', 'status', 'kind', 'quality']) {
    const values = (params.get(key) ?? '').split(',').filter(Boolean)
    if (values.length) {
      parts.push(values.map(value => labels.facet(key, value)).join(', '))
    }
  }
  const from = params.get('from')
  const to = params.get('to')
  if (from || to) {
    parts.push(`${from ?? '…'}–${to ?? '…'}`)
  }
  return parts.length ? parts.join(' · ') : 'All entries'
}

export function useSavedSearches() {
  const saved = useLocalStorage<SavedSearch[]>(`${STORAGE_PREFIX}saved-searches`, [])

  function save(label: string, query: string, resultCount: number) {
    const clean = label.trim() || 'Untitled search'
    const existing = saved.value.findIndex(entry => entry.query === query)
    const entry: SavedSearch = {
      id: existing >= 0 ? saved.value[existing]!.id : `ss-${Date.now().toString(36)}`,
      label: clean,
      query,
      created: new Date().toISOString(),
      resultCount
    }
    if (existing >= 0) {
      saved.value[existing] = entry
    } else {
      saved.value = [entry, ...saved.value]
    }
    return entry
  }

  function remove(id: string) {
    saved.value = saved.value.filter(entry => entry.id !== id)
  }

  /** Removes the saved search that matches the current query string */
  function removeByQuery(query: string) {
    saved.value = saved.value.filter(entry => entry.query !== query)
  }

  function rename(id: string, label: string) {
    const entry = saved.value.find(item => item.id === id)
    if (entry) {
      entry.label = label.trim() || entry.label
    }
  }

  function has(query: string) {
    return saved.value.some(entry => entry.query === query)
  }

  return { saved, save, remove, removeByQuery, rename, has }
}
