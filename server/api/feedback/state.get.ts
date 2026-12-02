// GET /api/feedback/state – questions, subscriptions and favourites of the current session.
// The client merges this with the curated demo data, so that entries written by test participants
// survive a reload and are visible to the moderation page.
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
    const questions = db.prepare(`
      SELECT id, item_id AS itemId, author_name AS authorName, date, text, status
      FROM questions WHERE session_id = ? ORDER BY created_at
    `).all(sessionId ?? '') as Record<string, unknown>[]

    const subscriptions = (db.prepare('SELECT key FROM subscriptions WHERE session_id = ?')
      .all(sessionId ?? '') as { key: string }[]).map(row => row.key)

    const favourites = (db.prepare('SELECT item_id AS id FROM favourites WHERE session_id = ?')
      .all(sessionId ?? '') as { id: string }[]).map(row => row.id)

    return { sessionId: sessionId ?? null, questions, subscriptions, favourites }
  } finally {
    db.close()
  }
})
