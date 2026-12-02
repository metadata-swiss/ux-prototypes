// GET /api/admin/feedback – everything test participants produced, for the evaluation page.
// Optional filters: ?session=T3&kind=feedback
import { openDatabase } from '../../utils/database'

export default defineEventHandler((event) => {
  const query = getQuery(event)
  const session = typeof query.session === 'string' ? query.session : undefined
  const kind = typeof query.kind === 'string' ? query.kind : undefined

  const db = openDatabase()
  if (!db) {
    setResponseStatus(event, 503)
    return { error: 'database-not-built' }
  }

  try {
    const feedback = db.prepare(`
      SELECT id, session_id AS sessionId, kind, message, page, role, view, item_id AS itemId, created_at AS createdAt
      FROM feedback
      WHERE (? IS NULL OR session_id = ?) AND (? IS NULL OR kind = ?)
      ORDER BY created_at DESC
    `).all(session ?? null, session ?? null, kind ?? null, kind ?? null) as Record<string, unknown>[]

    const questions = db.prepare(`
      SELECT id, session_id AS sessionId, item_id AS itemId, author_name AS authorName, date, text, status, created_at AS createdAt
      FROM questions WHERE session_id IS NOT NULL
      ORDER BY created_at DESC
    `).all() as Record<string, unknown>[]

    const events = db.prepare(`
      SELECT id, session_id AS sessionId, type, scenario, path, item_id AS itemId, detail, created_at AS createdAt
      FROM events ORDER BY created_at DESC LIMIT 500
    `).all() as Record<string, unknown>[]

    const sessions = db.prepare(`
      SELECT session_id AS sessionId,
             COUNT(*) AS events,
             MIN(created_at) AS firstSeen,
             MAX(created_at) AS lastSeen
      FROM events WHERE session_id IS NOT NULL
      GROUP BY session_id ORDER BY lastSeen DESC
    `).all() as Record<string, unknown>[]

    return { feedback, questions, events, sessions }
  } finally {
    db.close()
  }
})
