// GET /api/catalogue/item?id=… – one entry from the SQLite catalogue database.
// Used by the detail page for entries that are not part of the curated mock data
// (records imported from opendata.swiss). Returns 404 when the entry does not exist.
import { openDatabase } from '../../utils/database'
import { getItem } from '../../utils/search'

export default defineEventHandler((event) => {
  const id = getQuery(event).id
  if (typeof id !== 'string' || !id) {
    setResponseStatus(event, 400)
    return { error: 'missing-id' }
  }

  const db = openDatabase()
  if (!db) {
    setResponseStatus(event, 503)
    return { error: 'database-not-built' }
  }

  try {
    const item = getItem(db, id)
    if (!item) {
      setResponseStatus(event, 404)
      return { error: 'not-found' }
    }
    return item
  } finally {
    db.close()
  }
})
