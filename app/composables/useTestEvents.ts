// Task events for the usability tests: which scenario was started, which entry was opened, whether a
// download was clicked. Stored in the local SQLite database via /api/events – no third-party
// analytics, no personal data. See context/TEST-ROUND-1.md.
import { STORAGE_PREFIX } from '~/composables/usePrototype'

export interface TestEvent {
  type: string
  scenario?: string
  path?: string
  itemId?: string
  detail?: string
}

export function useTestEvents() {
  const { session } = useTestSession()
  const route = useRoute()

  // Events that could not be sent (offline, static build) are kept in the browser
  const pending = useLocalStorage<TestEvent[]>(`${STORAGE_PREFIX}pending-events`, [])

  async function track(event: TestEvent) {
    if (!import.meta.client) {
      return
    }

    const payload: TestEvent = {
      ...event,
      path: event.path ?? route.fullPath
    }

    try {
      await $fetch('/api/events', {
        method: 'POST',
        body: payload,
        query: session.value ? { session: session.value } : undefined
      })
    } catch {
      // Keep at most 50 events so that localStorage does not grow without bound
      pending.value = [...pending.value, payload].slice(-50)
    }
  }

  /** Sends events that were collected while the API was unavailable */
  async function flush() {
    if (!import.meta.client || !pending.value.length) {
      return
    }
    const queue = [...pending.value]
    pending.value = []
    for (const event of queue) {
      try {
        await $fetch('/api/events', {
          method: 'POST',
          body: event,
          query: session.value ? { session: session.value } : undefined
        })
      } catch {
        pending.value = [...pending.value, event]
        break
      }
    }
  }

  return { track, flush, pending }
}
