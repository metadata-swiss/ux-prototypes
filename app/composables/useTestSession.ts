// Test session: a short code (e.g. "T3") that is attached to all feedback, questions, requests and
// events, so that the results of several usability tests stay apart without any login.
// The code is kept in the md-session cookie and can be set with ?session=T3 or on /test-session.
import { STORAGE_PREFIX } from '~/composables/usePrototype'

export const SESSION_COOKIE = 'md-session'

/** Only letters, digits and dashes; at most 24 characters */
export function normaliseSession(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined
  }
  const clean = value.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24)
  return clean || undefined
}

export function useTestSession() {
  const cookie = useCookie<string | undefined>(SESSION_COOKIE, { default: () => undefined, sameSite: 'lax' })
  const session = useState<string | undefined>('md-session', () => normaliseSession(cookie.value))

  const hasSession = computed(() => Boolean(session.value))

  function setSession(value: string | undefined) {
    const clean = normaliseSession(value)
    session.value = clean
    cookie.value = clean
    if (import.meta.client) {
      if (clean) {
        localStorage.setItem(`${STORAGE_PREFIX}session`, clean)
      } else {
        localStorage.removeItem(`${STORAGE_PREFIX}session`)
      }
    }
  }

  function clearSession() {
    setSession(undefined)
  }

  /** Reads ?session= from the URL once and stores it (used by the test guide links) */
  function adoptFromUrl() {
    if (!import.meta.client) {
      return
    }
    const fromUrl = normaliseSession(new URLSearchParams(window.location.search).get('session'))
    if (fromUrl && fromUrl !== session.value) {
      setSession(fromUrl)
    }
  }

  // Restore the code from localStorage when the cookie was lost (e.g. after "Reset demo data")
  if (import.meta.client && !session.value) {
    const stored = normaliseSession(localStorage.getItem(`${STORAGE_PREFIX}session`))
    if (stored) {
      session.value = stored
      cookie.value = stored
    }
  }

  return {
    session,
    hasSession,
    setSession,
    clearSession,
    adoptFromUrl
  }
}
