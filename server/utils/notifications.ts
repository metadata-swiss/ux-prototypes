// Creates notifications for subscribed sessions when an entry changes.
// Called by the feedback API when a question is answered or an entry is updated in the prototype.
import type { DatabaseSync } from 'node:sqlite'
import { nowIso } from './session'

export interface NotificationInput {
  type: 'entry-updated' | 'question-answered' | 'new-version' | 'harvest-error'
  itemId?: string
  title: string
  body?: string
}

/**
 * Writes a notification for every session that subscribes to the entry (`item:<id>`)
 * or to its theme (`theme:<id>`).
 */
export function notifySubscribers(db: DatabaseSync, input: NotificationInput) {
  const keys = new Set<string>()
  if (input.itemId) {
    keys.add(`item:${input.itemId}`)
    const row = db.prepare('SELECT theme_ids FROM items WHERE id = ?').get(input.itemId) as { theme_ids?: string } | undefined
    if (row?.theme_ids) {
      try {
        for (const themeId of JSON.parse(row.theme_ids) as string[]) {
          keys.add(`theme:${themeId}`)
        }
      } catch {
        // ignore malformed theme ids
      }
    }
  }

  if (!keys.size) {
    return 0
  }

  const placeholders = [...keys].map(() => '?').join(', ')
  const sessions = db.prepare(`SELECT DISTINCT session_id FROM subscriptions WHERE key IN (${placeholders})`)
    .all(...keys) as { session_id: string }[]

  const insert = db.prepare(`
    INSERT INTO notifications (session_id, type, item_id, title, body, read, created_at)
    VALUES (?, ?, ?, ?, ?, 0, ?)
  `)
  const createdAt = nowIso()
  for (const session of sessions) {
    insert.run(session.session_id, input.type, input.itemId ?? null, input.title, input.body ?? null, createdAt)
  }
  return sessions.length
}
