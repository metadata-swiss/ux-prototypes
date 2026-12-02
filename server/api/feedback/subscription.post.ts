// POST /api/feedback/subscription – subscribes to or unsubscribes from an entry or theme.
import { openWritableDatabase } from '../../utils/database'
import { getSessionId, nowIso } from '../../utils/session'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ key?: string, subscribed?: boolean }>(event)
  const sessionId = getSessionId(event)

  if (!body.key) {
    setResponseStatus(event, 400)
    return { error: 'missing-key' }
  }
  if (!sessionId) {
    setResponseStatus(event, 400)
    return { error: 'missing-session' }
  }

  const db = openWritableDatabase()
  if (!db) {
    setResponseStatus(event, 503)
    return { error: 'database-not-built' }
  }

  try {
    if (body.subscribed === false) {
      db.prepare('DELETE FROM subscriptions WHERE session_id = ? AND key = ?').run(sessionId, body.key)
    } else {
      db.prepare('INSERT OR IGNORE INTO subscriptions (session_id, key, created_at) VALUES (?, ?, ?)')
        .run(sessionId, body.key, nowIso())
    }
    return { ok: true }
  } finally {
    db.close()
  }
})
