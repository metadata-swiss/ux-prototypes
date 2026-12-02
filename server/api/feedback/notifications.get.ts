// GET /api/feedback/notifications – the notification log of the current session.
// Notifications are created when a subscribed entry changes (see server/utils/notifications.ts).
import { openDatabase } from '../../utils/database'
import { getSessionId } from '../../utils/session'

export default defineEventHandler((event) => {
  const sessionId = getSessionId(event)
  const db = openDatabase()
  if (!db) {
    setResponseStatus(event, 503)
    return { error: 'database-not-built' }
  }

  try {
    const notifications = db.prepare(`
      SELECT id, type, item_id AS itemId, title, body, read, created_at AS createdAt
      FROM notifications WHERE session_id = ? ORDER BY created_at DESC LIMIT 100
    `).all(sessionId ?? '') as Record<string, unknown>[]

    const unread = (db.prepare('SELECT COUNT(*) AS n FROM notifications WHERE session_id = ? AND read = 0')
      .get(sessionId ?? '') as { n: number }).n

    return { notifications, unread }
  } finally {
    db.close()
  }
})
