// POST /api/feedback/notifications – marks notifications as read (all or one).
import { openWritableDatabase } from '../../utils/database'
import { getSessionId } from '../../utils/session'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ id?: number, all?: boolean }>(event)
  const sessionId = getSessionId(event)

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
    if (body.all) {
      db.prepare('UPDATE notifications SET read = 1 WHERE session_id = ?').run(sessionId)
    } else if (body.id) {
      db.prepare('UPDATE notifications SET read = 1 WHERE session_id = ? AND id = ?').run(sessionId, body.id)
    }
    return { ok: true }
  } finally {
    db.close()
  }
})
