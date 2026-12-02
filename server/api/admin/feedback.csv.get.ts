// GET /api/admin/feedback.csv – the same data as CSV, for analysis in Excel.
import { openDatabase } from '../../utils/database'

function escapeCsv(value: unknown) {
  const text = String(value ?? '')
  return /[",\n;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export default defineEventHandler((event) => {
  const db = openDatabase()
  if (!db) {
    setResponseStatus(event, 503)
    return 'database-not-built'
  }

  try {
    const rows = db.prepare(`
      SELECT 'feedback' AS source, id, session_id AS session, kind, message AS text, page, role, view, item_id, created_at
      FROM feedback
      UNION ALL
      SELECT 'question', id, session_id, 'question', text, item_id, NULL, NULL, item_id, created_at
      FROM questions WHERE session_id IS NOT NULL
      UNION ALL
      SELECT 'event', CAST(id AS TEXT), session_id, type, COALESCE(detail, ''), path, NULL, NULL, item_id, created_at
      FROM events
      ORDER BY created_at
    `).all() as Record<string, unknown>[]

    const header = ['source', 'id', 'session', 'kind', 'text', 'page', 'role', 'view', 'item_id', 'created_at']
    const lines = [header.join(';'), ...rows.map(row => header.map(key => escapeCsv(row[key])).join(';'))]

    setHeader(event, 'Content-Type', 'text/csv; charset=utf-8')
    setHeader(event, 'Content-Disposition', 'attachment; filename="metadata-swiss-feedback.csv"')
    return `\uFEFF${lines.join('\n')}`
  } finally {
    db.close()
  }
})
