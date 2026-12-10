// Search and facet queries against the SQLite catalogue database.
// Used by server/api/catalogue/search.get.ts; the client falls back to the in-memory search when the
// database is not available (static build, see app/composables/useCatalogSearch.ts).
import type { DatabaseSync } from 'node:sqlite'
import { stopWords, synonymGroups } from '../../app/data/synonyms'
import { interpretQuery } from '../../app/utils/semantic'
import { formatFilterValues, normalizeFormat, normalizeSpatial, spatialFilterValues } from '../../app/utils/catalogue-facets'
import { qualityRatings } from '../../app/data/vocabularies'

export interface SearchParams {
  q?: string
  type?: string[]
  access?: string[]
  theme?: string[]
  org?: string[]
  level?: string[]
  format?: string[]
  space?: string[]
  /** Registration status (I14Y maturity) */
  status?: string[]
  /** Kind of code list / standard (concept kind) */
  kind?: string[]
  /** Metadata quality level: good, fair, poor (qualityRatings) */
  quality?: string[]
  from?: number
  to?: number
  sort?: 'relevance' | 'popular' | 'updated' | 'title'
  page?: number
  pageSize?: number
  /** opendata.swiss view: open data only */
  openOnly?: boolean
  /** Only entries without a broken download (USER-RESEARCH finding 6) */
  workingLinks?: boolean
  /** 'ai': simulated semantic search (app/utils/semantic.ts); default: keyword search */
  mode?: 'keyword' | 'ai'
}

export interface SearchRow {
  id: string
  type: string
  title: string
  description: string
  publisherId: string
  publisherName: string
  themeIds: string[]
  keywords: string[]
  languages: string[]
  accessRights: string
  isOpenData: boolean
  license: string
  accessNote: string | null
  spatial: string
  temporalStart: string | null
  temporalEnd: string | null
  periodicity: string
  issued: string
  modified: string
  contactName: string
  contactEmail: string
  qualityScore: number
  views: number
  downloads: number
  origin: string
  formats: string[]
  hasBrokenLink: boolean
  hasApi: boolean
  /** External references (geocat.ch permalinks, legal bases …) */
  externalLinks: { label: string, url: string }[]
  conceptKind: string | null
  registrationStatus: string | null
  version: string | null
  /** Type-specific fields of imported records (code sample, API endpoint …) */
  details: Record<string, unknown> | null
  score: number
}

export interface FacetValue {
  value: string
  count: number
}

export interface FacetCounts {
  type: FacetValue[]
  access: FacetValue[]
  theme: FacetValue[]
  org: FacetValue[]
  level: FacetValue[]
  format: FacetValue[]
  space: FacetValue[]
  status: FacetValue[]
  kind: FacetValue[]
  quality: FacetValue[]
}

export interface SearchResult {
  total: number
  page: number
  pageSize: number
  rows: SearchRow[]
  /** Counts with the other facet filters applied (the number a selection would give) */
  facets: FacetCounts
  /** Values that occur for the search text and the view, ignoring the facet filters */
  options: FacetCounts
  /** True if the query was answered by the database */
  fromDatabase: true
}

/** Very small English singular form, matching app/utils/search.ts */
function singular(word: string): string {
  if (word.length > 4 && word.endsWith('ies')) {
    return `${word.slice(0, -3)}y`
  }
  if (word.endsWith('sses')) {
    return word.slice(0, -2)
  }
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) {
    return word.slice(0, -1)
  }
  return word
}

/** The word plus its synonyms from app/data/synonyms.ts (FR-13) */
function withSynonyms(word: string): string[] {
  const group = synonymGroups.find(words => words.includes(word))
  return group ? [word, ...group.filter(entry => entry !== word)] : [word]
}

/**
 * Turn user input into a safe FTS5 query.
 * Every word becomes a prefix term; synonyms are OR-ed inside the word, words are AND-ed
 * (e.g. "plz thun" → ("plz"* OR "postcode"* OR "zip"* OR "postal"*) AND "thun"*).
 */
function toFtsQuery(query: string): string | undefined {
  const words = query
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(word => word.length >= 2 && !stopWords.includes(word))
    .map(singular)
    .slice(0, 8)

  if (!words.length) {
    return undefined
  }

  return words
    .map((word) => {
      const alternatives = withSynonyms(word)
        .map(entry => `"${entry.replace(/"/g, '')}"*`)
      return alternatives.length > 1 ? `(${alternatives.join(' OR ')})` : alternatives[0]
    })
    .join(' AND ')
}

/**
 * AI mode: the meaningful words of the question and the related words of the recognised topics, OR-ed.
 * `typed` holds one FTS query per typed word (with its synonyms); the ranking puts entries that contain more of
 * the typed words first, and uses bm25 within the same number.
 */
function toSemanticFtsQuery(query: string): { query: string, typed: string[] } | undefined {
  const { words, related } = interpretQuery(query)
  const quote = (word: string) => `"${word.replace(/"/g, '')}"*`
  const terms = [...new Set([...words, ...related])].filter(Boolean)
  if (!terms.length) {
    return undefined
  }
  return {
    query: terms.map(quote).join(' OR '),
    typed: words.map(word => withSynonyms(word).map(quote).join(' OR '))
  }
}

function placeholders(values: SqlValue[]) {
  return values.map(() => '?').join(', ')
}

/**
 * Builds the WHERE clause shared by the result query and the facet counts.
 * `skip` leaves one facet out, so that its counts can be computed with the other filters applied.
 * `'all'` leaves out every filter: the option lists of the facets then come from the search text
 * and the view only, so that options excluded by a filter can be shown as disabled.
 */
type SqlValue = string | number | null

const ACCESS_EXPRESSION = '(CASE WHEN i.is_open_data = 1 THEN \'open\' ELSE i.access_rights END)'

/**
 * Resource type of an entry (team review, 9 December 2026): data models and mapping tables are concepts of kind
 * 'datastructure' and 'mapping', but resource types of their own. Same rule as getResourceType() in
 * app/utils/resourceType.ts.
 */
const RESOURCE_TYPE_EXPRESSION = '(CASE WHEN i.type = \'concept\' AND i.concept_kind = \'datastructure\' THEN \'model\' WHEN i.type = \'concept\' AND i.concept_kind = \'mapping\' THEN \'mappingtable\' ELSE i.type END)'

/** Quality level of an entry from its score, with the thresholds of qualityRatings (app/data/vocabularies.ts) */
const QUALITY_EXPRESSION = `(CASE ${qualityRatings.map(rating => `WHEN i.quality_score >= ${rating.min} THEN '${rating.value}'`).join(' ')} ELSE 'poor' END)`

function buildFilters(params: SearchParams, skip?: string) {
  const clauses: string[] = ['i.publication_status = \'published\'']
  const values: SqlValue[] = []
  const skipAll = skip === 'all'

  if (params.openOnly) {
    clauses.push('i.is_open_data = 1')
  }

  if (params.workingLinks && !skipAll) {
    clauses.push('NOT EXISTS (SELECT 1 FROM distributions d WHERE d.item_id = i.id AND d.link_status = \'broken\')')
  }

  const listFilters: [string, string[] | undefined, string][] = [
    ['type', params.type, RESOURCE_TYPE_EXPRESSION],
    ['access', params.access, ACCESS_EXPRESSION],
    ['theme', params.theme, 'i.theme_ids'],
    ['org', params.org, 'i.publisher_id'],
    ['level', params.level, 'o.level'],
    ['space', params.space, 'i.spatial'],
    ['status', params.status, 'i.registration_status'],
    ['kind', params.kind, 'i.concept_kind'],
    ['quality', params.quality, QUALITY_EXPRESSION]
  ]

  for (const [key, list, column] of listFilters) {
    if (skipAll || skip === key || !list?.length) {
      continue
    }
    if (key === 'theme') {
      // theme_ids is a JSON array; match the quoted id
      clauses.push(`(${list.map(() => 'i.theme_ids LIKE ?').join(' OR ')})`)
      values.push(...list.map(id => `%"${id}"%`))
    } else if (key === 'space') {
      const spatialValues = list.flatMap(spatialFilterValues)
      clauses.push(`trim(${column}) COLLATE NOCASE IN (${placeholders(spatialValues)})`)
      values.push(...spatialValues)
    } else {
      clauses.push(`${column} IN (${placeholders(list)})`)
      values.push(...list)
    }
  }

  if (!skipAll && skip !== 'format' && params.format?.length) {
    const formatValues = params.format.flatMap(formatFilterValues)
    clauses.push(`EXISTS (SELECT 1 FROM distributions d WHERE d.item_id = i.id AND trim(d.format) COLLATE NOCASE IN (${placeholders(formatValues)}))`)
    values.push(...formatValues)
  }

  if (!skipAll && params.from) {
    clauses.push('(i.temporal_end IS NULL OR substr(i.temporal_end, 1, 4) >= ?)')
    values.push(String(params.from))
  }
  if (!skipAll && params.to) {
    clauses.push('(i.temporal_start IS NULL OR substr(i.temporal_start, 1, 4) <= ?)')
    values.push(String(params.to))
  }

  return { clauses, values }
}

function mapRow(row: Record<string, unknown>): SearchRow {
  return {
    id: String(row.id),
    type: String(row.type),
    title: String(row.title),
    description: String(row.description),
    publisherId: String(row.publisher_id),
    publisherName: String(row.publisher_name ?? ''),
    themeIds: JSON.parse(String(row.theme_ids ?? '[]')),
    keywords: JSON.parse(String(row.keywords ?? '[]')),
    languages: JSON.parse(String(row.languages ?? '[]')),
    accessRights: String(row.access_rights),
    isOpenData: Boolean(row.is_open_data),
    license: String(row.license),
    accessNote: row.access_note ? String(row.access_note) : null,
    spatial: String(row.spatial),
    temporalStart: row.temporal_start ? String(row.temporal_start) : null,
    temporalEnd: row.temporal_end ? String(row.temporal_end) : null,
    periodicity: String(row.periodicity),
    issued: String(row.issued),
    modified: String(row.modified),
    contactName: String(row.contact_name ?? ''),
    contactEmail: String(row.contact_email ?? ''),
    qualityScore: Number(row.quality_score),
    views: Number(row.views ?? 0),
    downloads: Number(row.downloads ?? 0),
    origin: String(row.origin),
    formats: JSON.parse(String(row.formats ?? '[]')).map(normalizeFormat),
    hasBrokenLink: Boolean(row.has_broken_link),
    hasApi: Boolean(row.has_api),
    externalLinks: JSON.parse(String(row.external_links ?? '[]')),
    conceptKind: row.concept_kind ? String(row.concept_kind) : null,
    registrationStatus: row.registration_status ? String(row.registration_status) : null,
    version: row.version ? String(row.version) : null,
    details: row.details ? JSON.parse(String(row.details)) : null,
    score: Number(row.score ?? 0)
  }
}

export function searchCatalogue(db: DatabaseSync, params: SearchParams): SearchResult {
  const page = Math.max(1, params.page ?? 1)
  const pageSize = Math.min(100, Math.max(1, params.pageSize ?? 10))
  const semantic = params.q && params.mode === 'ai' ? toSemanticFtsQuery(params.q) : undefined
  const ftsQuery = semantic ? semantic.query : params.q ? toFtsQuery(params.q) : undefined

  const { clauses, values } = buildFilters(params)

  // Full-text search: join the FTS table and use bm25 for relevance
  const ftsJoin = ftsQuery ? 'JOIN items_fts f ON f.item_id = i.id' : ''
  const ftsWhere = ftsQuery ? 'AND items_fts MATCH ?' : ''
  const ftsValues = ftsQuery ? [ftsQuery] : []

  // AI mode: every typed word an entry contains lowers the score by 100, by another 50 if it is in the title or
  // the keywords (bm25 is negative: lower is better)
  const typedMatch = (bonus: number) => `(CASE WHEN i.id IN (SELECT item_id FROM items_fts WHERE items_fts MATCH ?) THEN ${bonus} ELSE 0 END)`
  const typedMatches = semantic?.typed.flatMap(() => [typedMatch(100), typedMatch(50)]) ?? []
  const scoreExpression = ftsQuery
    ? ['bm25(items_fts, 3.0, 1.0, 2.0, 1.5, 1.0)', ...typedMatches].join(' - ')
    : '0'
  const scoreValues = semantic?.typed.flatMap(query => [query, `{title keywords}: (${query})`]) ?? []

  const orderBy = (() => {
    switch (params.sort) {
      case 'updated':
        return 'i.modified DESC'
      case 'title':
        return 'i.title COLLATE NOCASE ASC'
      case 'popular':
        return 'i.views DESC, i.modified DESC'
      default:
        return ftsQuery ? 'score ASC, i.views DESC' : 'i.views DESC, i.modified DESC'
    }
  })()

  const where = clauses.join(' AND ')
  const baseFrom = `
    FROM items i
    LEFT JOIN organizations o ON o.id = i.publisher_id
    ${ftsJoin}
    WHERE ${where} ${ftsWhere}
  `

  const total = (db.prepare(`SELECT COUNT(*) AS n ${baseFrom}`).get(...values, ...ftsValues) as { n: number }).n

  const rows = db.prepare(`
    SELECT
      i.*,
      o.name AS publisher_name,
      ${scoreExpression} AS score,
      (SELECT json_group_array(DISTINCT d.format) FROM distributions d WHERE d.item_id = i.id) AS formats,
      EXISTS (SELECT 1 FROM distributions d WHERE d.item_id = i.id AND d.link_status = 'broken') AS has_broken_link,
      i.has_api
    ${baseFrom}
    ORDER BY ${orderBy}
    LIMIT ? OFFSET ?
  `).all(...scoreValues, ...values, ...ftsValues, pageSize, (page - 1) * pageSize) as Record<string, unknown>[]

  // --- facet counts -----------------------------------------------------------------------------
  function facet(column: string, skip: string, extra?: string): FacetValue[] {
    const filters = buildFilters(params, skip)
    const fts = ftsQuery ? 'AND items_fts MATCH ?' : ''
    const sql = `
      SELECT ${column} AS value, COUNT(*) AS count
      FROM items i
      LEFT JOIN organizations o ON o.id = i.publisher_id
      ${ftsJoin}
      WHERE ${filters.clauses.join(' AND ')} ${fts}
      ${extra ?? ''}
      GROUP BY value
      HAVING value IS NOT NULL
      ORDER BY count DESC
    `
    return (db.prepare(sql).all(...filters.values, ...ftsValues) as { value: string, count: number }[])
      .map(row => ({ value: String(row.value), count: Number(row.count) }))
  }

  function themeFacet(skip: string): FacetValue[] {
    const filters = buildFilters(params, skip)
    const fts = ftsQuery ? 'AND items_fts MATCH ?' : ''
    const rows = db.prepare(`
      SELECT j.value AS value, COUNT(*) AS count
      FROM items i
      LEFT JOIN organizations o ON o.id = i.publisher_id
      ${ftsJoin}
      JOIN json_each(i.theme_ids) j
      WHERE ${filters.clauses.join(' AND ')} ${fts}
      GROUP BY j.value
      ORDER BY count DESC
    `).all(...filters.values, ...ftsValues) as { value: string, count: number }[]
    return rows.map(row => ({ value: String(row.value), count: Number(row.count) }))
  }

  function normalizedFacet(
    column: string,
    skip: string,
    normalize: (value: string) => string,
    join = ''
  ): FacetValue[] {
    const applicableFilters = buildFilters(params, skip)
    const fts = ftsQuery ? 'AND items_fts MATCH ?' : ''
    const rows = db.prepare(`
      SELECT DISTINCT i.id AS item_id, ${column} AS value
      FROM items i
      LEFT JOIN organizations o ON o.id = i.publisher_id
      ${ftsJoin}
      ${join}
      WHERE ${applicableFilters.clauses.join(' AND ')} ${fts}
    `).all(...applicableFilters.values, ...ftsValues) as { item_id: string, value: string | null }[]

    const itemIds = new Map<string, Set<string>>()
    for (const row of rows) {
      const value = normalize(String(row.value ?? ''))
      if (!value) {
        continue
      }
      const ids = itemIds.get(value) ?? new Set<string>()
      ids.add(row.item_id)
      itemIds.set(value, ids)
    }

    return [...itemIds]
      .map(([value, ids]) => ({ value, count: ids.size }))
      .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value, 'en'))
  }

  const formatFacet = (skip: string) => normalizedFacet('d.format', skip, normalizeFormat, 'JOIN distributions d ON d.item_id = i.id')
  const spaceFacet = (skip: string) => normalizedFacet('i.spatial', skip, normalizeSpatial)

  return {
    total,
    page,
    pageSize,
    rows: rows.map(mapRow),
    facets: {
      type: facet(RESOURCE_TYPE_EXPRESSION, 'type'),
      access: facet(ACCESS_EXPRESSION, 'access'),
      theme: themeFacet('theme'),
      org: facet('i.publisher_id', 'org'),
      level: facet('o.level', 'level'),
      format: formatFacet('format'),
      space: spaceFacet('space'),
      status: facet('i.registration_status', 'status'),
      kind: facet('i.concept_kind', 'kind'),
      quality: facet(QUALITY_EXPRESSION, 'quality')
    },
    // Values that occur for the search text and the view, ignoring the facet filters. The client
    // uses them as the option list, so that options without results stay visible as disabled
    // instead of disappearing when another filter is selected.
    options: {
      type: facet(RESOURCE_TYPE_EXPRESSION, 'all'),
      access: facet(ACCESS_EXPRESSION, 'all'),
      theme: themeFacet('all'),
      org: facet('i.publisher_id', 'all'),
      level: facet('o.level', 'all'),
      format: formatFacet('all'),
      space: spaceFacet('all'),
      status: facet('i.registration_status', 'all'),
      kind: facet('i.concept_kind', 'all'),
      quality: facet(QUALITY_EXPRESSION, 'all')
    },
    fromDatabase: true
  }
}

/** One entry with its distributions, or undefined if it does not exist */
export function getItem(db: DatabaseSync, id: string): (SearchRow & { distributions: { id: string, title: string, format: string, url: string, size: string | null, linkStatus: string, lastChecked: string | null }[] }) | undefined {
  const row = db.prepare(`
    SELECT
      i.*,
      o.name AS publisher_name,
      0 AS score,
      (SELECT json_group_array(DISTINCT d.format) FROM distributions d WHERE d.item_id = i.id) AS formats,
      EXISTS (SELECT 1 FROM distributions d WHERE d.item_id = i.id AND d.link_status = 'broken') AS has_broken_link,
      i.has_api
    FROM items i
    LEFT JOIN organizations o ON o.id = i.publisher_id
    WHERE i.id = ?
  `).get(id) as Record<string, unknown> | undefined

  if (!row) {
    return undefined
  }

  const distributions = db.prepare(`
    SELECT id, title, format, url, size, link_status, last_checked
    FROM distributions WHERE item_id = ? ORDER BY id
  `).all(id) as Record<string, unknown>[]

  return {
    ...mapRow(row),
    distributions: distributions.map(distribution => ({
      id: String(distribution.id),
      title: String(distribution.title),
      format: normalizeFormat(String(distribution.format)),
      url: String(distribution.url),
      size: distribution.size ? String(distribution.size) : null,
      linkStatus: String(distribution.link_status),
      lastChecked: distribution.last_checked ? String(distribution.last_checked) : null
    }))
  }
}

export interface CatalogueStats {
  total: number
  byType: FacetValue[]
  openDataByType: FacetValue[]
  byTheme: FacetValue[]
  byOrganization: FacetValue[]
  byLevel: FacetValue[]
  organisations: number
  fromDatabase: true
}

/** Counts used by the home page, /themes and /organisations */
export function catalogueStats(db: DatabaseSync, { openOnly = false }: { openOnly?: boolean } = {}): CatalogueStats {
  const where = `i.publication_status = 'published'${openOnly ? ' AND i.is_open_data = 1' : ''}`

  const byType = db.prepare(`
    SELECT ${RESOURCE_TYPE_EXPRESSION} AS value, COUNT(*) AS count FROM items i WHERE ${where} GROUP BY value ORDER BY count DESC
  `).all() as { value: string, count: number }[]

  const openDataByType = db.prepare(`
    SELECT ${RESOURCE_TYPE_EXPRESSION} AS value, COUNT(*) AS count
    FROM items i
    WHERE i.publication_status = 'published' AND i.is_open_data = 1
    GROUP BY value ORDER BY count DESC
  `).all() as { value: string, count: number }[]

  const byTheme = db.prepare(`
    SELECT j.value AS value, COUNT(*) AS count
    FROM items i JOIN json_each(i.theme_ids) j
    WHERE ${where}
    GROUP BY j.value ORDER BY count DESC
  `).all() as { value: string, count: number }[]

  const byOrganization = db.prepare(`
    SELECT i.publisher_id AS value, COUNT(*) AS count
    FROM items i WHERE ${where}
    GROUP BY i.publisher_id ORDER BY count DESC
  `).all() as { value: string, count: number }[]

  const byLevel = db.prepare(`
    SELECT o.level AS value, COUNT(*) AS count
    FROM items i LEFT JOIN organizations o ON o.id = i.publisher_id
    WHERE ${where}
    GROUP BY o.level ORDER BY count DESC
  `).all() as { value: string, count: number }[]

  const total = (db.prepare(`SELECT COUNT(*) AS n FROM items i WHERE ${where}`).get() as { n: number }).n
  const organisations = (db.prepare(`SELECT COUNT(DISTINCT i.publisher_id) AS n FROM items i WHERE ${where}`).get() as { n: number }).n

  const map = (rows: { value: string, count: number }[]) => rows.map(row => ({ value: String(row.value), count: Number(row.count) }))

  return {
    total,
    byType: map(byType),
    openDataByType: map(openDataByType),
    byTheme: map(byTheme),
    byOrganization: map(byOrganization),
    byLevel: map(byLevel),
    organisations,
    fromDatabase: true
  }
}

/**
 * Most recently modified published entries, for the home page.
 * Near-duplicates (e.g. yearly editions of the same series) are skipped, so that the list shows
 * different topics instead of three editions of the same title.
 */
export function recentItems(db: DatabaseSync, { limit = 3, openOnly = false }: { limit?: number, openOnly?: boolean } = {}): SearchRow[] {
  const where = `i.publication_status = 'published'${openOnly ? ' AND i.is_open_data = 1' : ''}`
  const rows = db.prepare(`
    SELECT
      i.*,
      o.name AS publisher_name,
      0 AS score,
      (SELECT json_group_array(DISTINCT d.format) FROM distributions d WHERE d.item_id = i.id) AS formats,
      EXISTS (SELECT 1 FROM distributions d WHERE d.item_id = i.id AND d.link_status = 'broken') AS has_broken_link,
      i.has_api
    FROM items i
    LEFT JOIN organizations o ON o.id = i.publisher_id
    WHERE ${where}
    ORDER BY i.modified DESC, i.views DESC
    LIMIT 60
  `).all() as Record<string, unknown>[]

  const seen = new Set<string>()
  const result: SearchRow[] = []
  for (const row of rows) {
    const item = mapRow(row)
    // Compare the first words of the title, ignoring digits (yearly editions differ only in numbers)
    const key = item.title.toLowerCase().replace(/[0-9]+/g, '').replace(/[^a-z]+/g, ' ').trim().slice(0, 40)
    if (seen.has(key)) {
      continue
    }
    seen.add(key)
    result.push(item)
    if (result.length >= limit) {
      break
    }
  }
  return result
}
