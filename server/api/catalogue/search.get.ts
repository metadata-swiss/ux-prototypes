// GET /api/catalogue/search – search and facets from the SQLite catalogue database.
// Returns 503 when the database has not been built, so that the client can fall back to the
// in-memory search (static build, see app/composables/useCatalogSearch.ts).
import { openDatabase } from '../../utils/database'
import { searchCatalogue } from '../../utils/search'

function list(value: unknown): string[] | undefined {
  if (typeof value !== 'string' || !value) {
    return undefined
  }
  return value.split(',').map(entry => entry.trim()).filter(Boolean)
}

function number(value: unknown): number | undefined {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined
}

export default defineEventHandler((event) => {
  const db = openDatabase()
  if (!db) {
    setResponseStatus(event, 503)
    return { error: 'database-not-built' }
  }

  const query = getQuery(event)

  try {
    return searchCatalogue(db, {
      q: typeof query.q === 'string' ? query.q : undefined,
      type: list(query.type),
      access: list(query.access),
      theme: list(query.theme),
      org: list(query.org),
      level: list(query.level),
      format: list(query.format),
      space: list(query.space),
      status: list(query.status),
      kind: list(query.kind),
      quality: list(query.quality),
      from: number(query.from),
      to: number(query.to),
      sort: (query.sort as 'relevance' | 'popular' | 'updated' | 'title' | undefined) ?? undefined,
      page: number(query.page),
      pageSize: number(query.pageSize),
      openOnly: query.openOnly === 'true',
      workingLinks: query.links === 'working',
      mode: query.mode === 'ai' ? 'ai' : 'keyword'
    })
  } finally {
    db.close()
  }
})
