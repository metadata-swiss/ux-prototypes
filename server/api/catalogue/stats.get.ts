// GET /api/catalogue/stats – counts per theme, organisation and type from the SQLite database.
// Used by the home page, /themes and /organisations so that imported opendata.swiss records are
// included. Returns 503 when the database has not been built (static build).
import { openDatabase } from '../../utils/database'
import { catalogueStats, recentItems } from '../../utils/search'

export default defineEventHandler((event) => {
  const db = openDatabase()
  if (!db) {
    setResponseStatus(event, 503)
    return { error: 'database-not-built' }
  }

  const query = getQuery(event)

  try {
    const openOnly = query.openOnly === 'true'
    return {
      ...catalogueStats(db, { openOnly }),
      recent: recentItems(db, { limit: 3, openOnly })
    }
  } finally {
    db.close()
  }
})
