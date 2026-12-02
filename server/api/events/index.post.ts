// POST /api/events – records a task event for the usability tests (scenario started, entry opened,
// download clicked …). No personal data, no third-party analytics: everything stays in the local
// SQLite database. See context/TEST-ROUND-1.md.
import { openWritableDatabase } from '../../utils/database'
import { getSessionId, nowIso } from '../../utils/session'

interface EventBody {
  type?: string
  scenario?: string
  path?: string
  itemId?: string
  detail?: string
}

export default defineEventHandler(async (event) => {
  const body = await readBody<EventBody>(event)
  if (!body.type) {
    setResponseStatus(event, 400)
    return { error: 'missing-type' }
  }

  const db = openWritableDatabase()
  if (!db) {
    setResponseStatus(event, 503)
    return { error: 'database-not-built' }
  }

  try {
    db.prepare(`
      INSERT INTO events (session_id, type, scenario, path, item_id, detail, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      getSessionId(event) ?? null,
      body.type.slice(0, 40),
      body.scenario?.slice(0, 20) ?? null,
      body.path?.slice(0, 300) ?? null,
      body.itemId?.slice(0, 120) ?? null,
      body.detail?.slice(0, 500) ?? null,
      nowIso()
    )
    return { ok: true }
  } finally {
    db.close()
  }
})
