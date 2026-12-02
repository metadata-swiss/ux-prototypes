import type { SearchMode } from '~/utils/semantic'

// AI mode of the search (team workshop, November 2026): off = keyword search, on = semantic search (simulated,
// see app/utils/semantic.ts). Switched with "AI mode" below the search field on the home page and on /search.
// Kept in a cookie like the catalogue view, so that it is known during server rendering and the home page and
// /search show the same state. "Reset demo data" switches it off again.

export const SEARCH_MODE_COOKIE = 'md-search-mode'

export function useSearchMode() {
  const modeCookie = useCookie<SearchMode>(SEARCH_MODE_COOKIE, { default: () => 'keyword', sameSite: 'lax' })
  const mode = useState<SearchMode>(SEARCH_MODE_COOKIE, () => modeCookie.value === 'ai' ? 'ai' : 'keyword')

  const isAiMode = computed({
    get: () => mode.value === 'ai',
    set: (value: boolean) => {
      mode.value = value ? 'ai' : 'keyword'
      modeCookie.value = mode.value
    }
  })

  return { mode, isAiMode }
}
