// POST /api/feedback – stores feedback and questions written in the prototype.
// Body: { kind: 'feedback' | 'question', … }
// The test session comes from the md-session cookie (or ?session=), see server/utils/session.ts.
import { openWritableDatabase } from '../../utils/database'
import { notifySubscribers } from '../../utils/notifications'
import { getSessionId, nowIso } from '../../utils/session'

interface FeedbackBody {
  kind?: 'feedback' | 'question'
  message?: string
  page?: string
  role?: string
  view?: string
  itemId?: string
  authorName?: string
}

export default defineEventHandler(async (event) => {
  const body = await readBody<FeedbackBody>(event)
  const kind = body.kind ?? 'feedback'
  const sessionId = getSessionId(event)
  const createdAt = nowIso()

  const db = openWritableDatabase()
  if (!db) {
    setResponseStatus(event, 503)
    return { error: 'database-not-built' }
  }

  try {
    if (kind === 'question') {
      if (!body.itemId || !body.message?.trim()) {
        setResponseStatus(event, 400)
        return { error: 'missing-fields' }
      }
      const id = `Q-${Date.now()}`
      db.prepare(`
        INSERT INTO questions (id, item_id, author_name, date, text, status, session_id, created_at)
        VALUES (?, ?, ?, ?, ?, 'open', ?, ?)
      `).run(
        id,
        body.itemId,
        body.authorName?.trim() || 'Anonymous',
        createdAt.slice(0, 10),
        body.message.trim(),
        sessionId ?? null,
        createdAt
      )
      // Everyone who subscribes to the entry or its theme is notified about the new question
      notifySubscribers(db, {
        type: 'question-answered',
        itemId: body.itemId,
        title: 'New question about an entry you follow',
        body: body.message.trim().slice(0, 200)
      })
      return { ok: true, id }
    }

    // General feedback from the "Feedback" button
    if (!body.message?.trim()) {
      setResponseStatus(event, 400)
      return { error: 'missing-message' }
    }
    const id = `FB-${Date.now()}`
    db.prepare(`
      INSERT INTO feedback (id, session_id, kind, message, page, role, view, item_id, created_at)
      VALUES (?, ?, 'feedback', ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      sessionId ?? null,
      body.message.trim(),
      body.page ?? null,
      body.role ?? null,
      body.view ?? null,
      body.itemId ?? null,
      createdAt
    )
    return { ok: true, id }
  } finally {
    db.close()
  }
})
