// Test sessions: every participant gets a short code (e.g. "T3") that is stored in a cookie and
// attached to all feedback, questions, requests and events. This keeps the results of several
// usability tests apart without any login. See context/TEST-ROUND-1.md.
import type { H3Event } from 'h3'

export const SESSION_COOKIE = 'md-session'

/** Only letters, digits and dashes; at most 24 characters */
export function normaliseSession(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined
  }
  const clean = value.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24)
  return clean || undefined
}

/** Session code of the current request: cookie first, then the ?session= query parameter */
export function getSessionId(event: H3Event): string | undefined {
  const fromQuery = normaliseSession(getQuery(event).session)
  if (fromQuery) {
    setCookie(event, SESSION_COOKIE, fromQuery, { path: '/', sameSite: 'lax', maxAge: 60 * 60 * 24 * 30 })
    return fromQuery
  }
  return normaliseSession(getCookie(event, SESSION_COOKIE))
}

export function nowIso() {
  return new Date().toISOString()
}
