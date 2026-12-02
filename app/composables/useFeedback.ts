// Questions, subscriptions and favourites written in the prototype.
//
// Primary storage is the SQLite database via /api/feedback (so that the test lead can evaluate the
// results and several participants do not overwrite each other). When the API is not available
// (static build, database not built) everything falls back to localStorage with the md- prefix,
// so that "Reset demo data" still clears it. See CLAUDE.md rule 5 and decision E9.
import type { Question } from '~/types/catalog'
import { STORAGE_PREFIX } from '~/composables/usePrototype'

export interface NewQuestion {
  itemId: string
  authorName: string
  text: string
}

interface FeedbackState {
  sessionId: string | null
  questions: Question[]
  subscriptions: string[]
  favourites: string[]
}

export function useFeedback() {
  const { session } = useTestSession()

  // --- local fallback ---------------------------------------------------------------------------
  const localQuestions = useLocalStorage<Question[]>(`${STORAGE_PREFIX}questions`, [])
  const localSubscriptions = useLocalStorage<string[]>(`${STORAGE_PREFIX}subscriptions`, [])
  const localFavourites = useLocalStorage<string[]>(`${STORAGE_PREFIX}favourites`, [])

  // --- server state -----------------------------------------------------------------------------
  const serverState = useState<FeedbackState | undefined>('md-feedback-state', () => undefined)
  const serverAvailable = useState<boolean | undefined>('md-feedback-server', () => undefined)

  async function loadState() {
    if (serverAvailable.value === false) {
      return undefined
    }
    try {
      const state = await $fetch<FeedbackState>('/api/feedback/state', {
        query: session.value ? { session: session.value } : undefined
      })
      serverState.value = state
      serverAvailable.value = true
      return state
    } catch {
      serverAvailable.value = false
      return undefined
    }
  }

  // Load once per page load, server-side included, so that the first render already knows whether
  // the database is available. useAsyncData deduplicates the request across components.
  const { data: initialState } = useAsyncData<FeedbackState | undefined>(
    'feedback-state',
    async () => {
      try {
        const state = await $fetch<FeedbackState>('/api/feedback/state', {
          query: session.value ? { session: session.value } : undefined
        })
        serverAvailable.value = true
        return state
      } catch {
        serverAvailable.value = false
        return undefined
      }
    },
    { default: () => undefined }
  )

  if (initialState.value) {
    serverState.value = initialState.value
  }

  const usingServer = computed(() => serverAvailable.value === true)
  /** undefined while the first request is still running */
  const storageStatus = computed<'checking' | 'server' | 'local'>(() => {
    if (serverAvailable.value === undefined) {
      return 'checking'
    }
    return serverAvailable.value ? 'server' : 'local'
  })

  /** Questions of the current session (server) or from localStorage (fallback) */
  const localQuestionsView = computed<Question[]>(() => serverState.value?.questions ?? localQuestions.value)
  const subscriptions = computed<string[]>(() => serverState.value?.subscriptions ?? localSubscriptions.value)
  const favourites = computed<string[]>(() => serverState.value?.favourites ?? localFavourites.value)

  async function post(path: string, body: Record<string, unknown>) {
    return await $fetch<{ ok: boolean, id?: string }>(path, {
      method: 'POST',
      body,
      query: session.value ? { session: session.value } : undefined
    })
  }

  async function askQuestion(question: NewQuestion) {
    const entry: Question = {
      id: `Q-local-${Date.now()}`,
      itemId: question.itemId,
      authorName: question.authorName,
      date: new Date().toISOString().slice(0, 10),
      text: question.text,
      status: 'open'
    }

    if (serverAvailable.value !== false) {
      try {
        const result = await post('/api/feedback', {
          kind: 'question',
          itemId: question.itemId,
          authorName: question.authorName,
          message: question.text
        })
        serverAvailable.value = true
        if (result.id) {
          entry.id = result.id
        }
        await loadState()
        return entry
      } catch {
        serverAvailable.value = false
      }
    }

    localQuestions.value.push(entry)
    return entry
  }

  async function toggleSubscription(key: string) {
    const subscribed = subscriptions.value.includes(key)

    if (serverAvailable.value !== false) {
      try {
        await post('/api/feedback/subscription', { key, subscribed: !subscribed })
        serverAvailable.value = true
        await loadState()
        return
      } catch {
        serverAvailable.value = false
      }
    }

    if (subscribed) {
      localSubscriptions.value = localSubscriptions.value.filter(entry => entry !== key)
    } else {
      localSubscriptions.value.push(key)
    }
  }

  const isSubscribed = (key: string) => subscriptions.value.includes(key)

  async function toggleFavourite(itemId: string) {
    const favourite = favourites.value.includes(itemId)

    if (serverAvailable.value !== false) {
      try {
        await post('/api/feedback/favourite', { itemId, favourite: !favourite })
        serverAvailable.value = true
        await loadState()
        return
      } catch {
        serverAvailable.value = false
      }
    }

    if (favourite) {
      localFavourites.value = localFavourites.value.filter(id => id !== itemId)
    } else {
      localFavourites.value.push(itemId)
    }
  }

  const isFavourite = (itemId: string) => favourites.value.includes(itemId)

  return {
    localQuestions: localQuestionsView,
    subscriptions,
    favourites,
    usingServer,
    storageStatus,
    loadState,
    askQuestion,
    toggleSubscription,
    isSubscribed,
    toggleFavourite,
    isFavourite
  }
}
