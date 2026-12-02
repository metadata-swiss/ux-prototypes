// POST /api/feedback/favourite – adds or removes an entry from the favourites of the current session.
import { openWritableDatabase } from '../../utils/database'
import { getSessionId, nowIso } from '../../utils/session'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ itemId?: string, favourite?: boolean }>(event)
  const sessionId = getSessionId(event)

  if (!body.itemId) {
    setResponseStatus(event, 400)
    return { error: 'missing-item-id' }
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
    if (body.favourite === false) {
      db.prepare('DELETE FROM favourites WHERE session_id = ? AND item_id = ?').run(sessionId, body.itemId)
    } else {
      db.prepare('INSERT OR IGNORE INTO favourites (session_id, item_id, created_at) VALUES (?, ?, ?)')
        .run(sessionId, body.itemId, nowIso())
    }
    return { ok: true }
  } finally {
    db.close()
  }
})
