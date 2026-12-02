// SQLite database for the prototype: catalogue entries, organisations, themes and a full-text index.
// Uses the built-in node:sqlite module (Node 22+), so no native dependency is needed.
//
// The database is built from two sources:
//   1. the curated mock data in app/data/ (test scenarios: broken links, restricted entries, series …)
//   2. real records from import snapshots: server/data/opendata-import.json (opendata.swiss, CKAN API)
//      and server/data/i14y-import.json (I14Y, MCP server; scripts/import-i14y.mjs)
//
// Rebuild with: npm run db:build
import { DatabaseSync } from 'node:sqlite'
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
export const DB_PATH = resolve(root, 'server/data/catalogue.db')
/** Import snapshots of real records (decision E9). The origin is stored per item and shown on the detail page. */
const SNAPSHOTS = [
  { path: resolve(root, 'server/data/opendata-import.json'), origin: 'opendata.swiss' },
  { path: resolve(root, 'server/data/i14y-import.json'), origin: 'i14y' }
] as const

const SCHEMA = `
CREATE TABLE organizations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  level TEXT NOT NULL,
  canton TEXT,
  website TEXT,
  description TEXT,
  parent_id TEXT,
  initials TEXT
);

CREATE TABLE themes (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  icon TEXT
);

CREATE TABLE items (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  concept_kind TEXT,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  publisher_id TEXT NOT NULL,
  theme_ids TEXT NOT NULL,
  keywords TEXT NOT NULL,
  languages TEXT NOT NULL,
  access_rights TEXT NOT NULL,
  is_open_data INTEGER NOT NULL,
  license TEXT NOT NULL,
  access_note TEXT,
  spatial TEXT NOT NULL,
  temporal_start TEXT,
  temporal_end TEXT,
  periodicity TEXT NOT NULL,
  issued TEXT NOT NULL,
  modified TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  publication_status TEXT NOT NULL,
  publication_level TEXT,
  registration_status TEXT,
  version TEXT,
  series_id TEXT,
  quality_score INTEGER NOT NULL,
  source TEXT NOT NULL,
  harvest_source_id TEXT,
  views INTEGER NOT NULL DEFAULT 0,
  downloads INTEGER NOT NULL DEFAULT 0,
  origin TEXT NOT NULL,
  original_id TEXT,
  has_api INTEGER NOT NULL DEFAULT 0,
  -- JSON array of { label, url } for external references (geocat.ch permalinks, legal bases …)
  external_links TEXT,
  -- JSON object with type-specific fields of imported records (code sample, API endpoint …)
  details TEXT
);

CREATE TABLE distributions (
  item_id TEXT NOT NULL,
  id TEXT NOT NULL,
  title TEXT NOT NULL,
  format TEXT NOT NULL,
  url TEXT NOT NULL,
  size TEXT,
  link_status TEXT NOT NULL,
  last_checked TEXT,
  PRIMARY KEY (item_id, id)
);

CREATE TABLE series (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  publisher_id TEXT NOT NULL,
  theme_ids TEXT NOT NULL
);

CREATE TABLE showcases (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  url TEXT NOT NULL,
  content_type TEXT NOT NULL,
  item_ids TEXT NOT NULL,
  theme_ids TEXT NOT NULL,
  keywords TEXT NOT NULL,
  author_name TEXT NOT NULL,
  author_type TEXT NOT NULL,
  published TEXT NOT NULL,
  status TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE questions (
  id TEXT PRIMARY KEY,
  item_id TEXT NOT NULL,
  author_name TEXT NOT NULL,
  date TEXT NOT NULL,
  text TEXT NOT NULL,
  answer_author_id TEXT,
  answer_date TEXT,
  answer_text TEXT,
  status TEXT NOT NULL,
  -- Test session that created the entry (NULL for the curated demo data)
  session_id TEXT,
  created_at TEXT
);

-- Feedback written by test participants (the "Feedback" button and the forms in the prototype)
CREATE TABLE feedback (
  id TEXT PRIMARY KEY,
  session_id TEXT,
  kind TEXT NOT NULL,
  message TEXT NOT NULL,
  page TEXT,
  role TEXT,
  view TEXT,
  item_id TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE subscriptions (
  session_id TEXT NOT NULL,
  key TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (session_id, key)
);

-- Favourites ("bookmarks") of a test session
CREATE TABLE favourites (
  session_id TEXT NOT NULL,
  item_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (session_id, item_id)
);

-- Notification log: what a session was notified about (subscriptions, answers, new versions)
CREATE TABLE notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL,
  type TEXT NOT NULL,
  item_id TEXT,
  title TEXT NOT NULL,
  body TEXT,
  read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX idx_notifications_session ON notifications(session_id, read);

-- Task events for the usability tests: which scenario was started, which entry was opened, …
CREATE TABLE events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT,
  type TEXT NOT NULL,
  scenario TEXT,
  path TEXT,
  item_id TEXT,
  detail TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX idx_feedback_session ON feedback(session_id);
CREATE INDEX idx_events_session ON events(session_id);
CREATE INDEX idx_events_type ON events(type);

CREATE TABLE harvest_sources (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  url TEXT NOT NULL,
  schedule TEXT NOT NULL,
  last_run TEXT NOT NULL,
  status TEXT NOT NULL,
  item_count INTEGER NOT NULL,
  message TEXT
);

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT,
  email TEXT NOT NULL,
  role TEXT NOT NULL,
  organization_id TEXT,
  persona TEXT,
  avatar TEXT NOT NULL
);

-- Full-text index over the searchable fields (title, description, keywords, organisation, themes)
CREATE VIRTUAL TABLE items_fts USING fts5(
  item_id UNINDEXED,
  title,
  description,
  keywords,
  organization,
  themes,
  tokenize = 'unicode61 remove_diacritics 2'
);

CREATE INDEX idx_items_publisher ON items(publisher_id);
CREATE INDEX idx_items_type ON items(type);
CREATE INDEX idx_items_status ON items(publication_status);
CREATE INDEX idx_items_open ON items(is_open_data);
CREATE INDEX idx_items_modified ON items(modified);
CREATE INDEX idx_distributions_format ON distributions(format);
`

/** Normalise text for the full-text index: lower case, no accents */
function normalise(text: unknown) {
  return String(text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function json(value: unknown) {
  return JSON.stringify(value ?? [])
}

interface SnapshotRecord {
  id: string
  title: string
  description?: string
  publisherId: string
  publisherName?: string
  themeIds?: string[]
  keywords?: string[]
  languages?: string[]
  accessRights?: string
  isOpenData?: boolean
  license?: string
  spatial?: string
  temporal?: { start?: string, end?: string }
  periodicity?: string
  issued?: string
  modified?: string
  contactPoint?: { name?: string, email?: string }
  qualityScore?: number
  distributions?: { id: string, title: string, format: string, url: string, size?: string, linkStatus?: string }[]
  originalId?: string
  externalLinks?: { label: string, url: string }[]
  seriesTitle?: string
  /** I14Y snapshot: other types than datasets and their specific fields */
  type?: 'dataset' | 'dataservice' | 'concept' | 'publicservice'
  conceptKind?: string
  registrationStatus?: string
  version?: string
  accessNote?: string
  /** Level of the publishing organisation, if the snapshot knows it */
  publisherLevel?: 'federal' | 'cantonal' | 'communal' | 'other'
  publisherWebsite?: string
  details?: Record<string, unknown>
}

interface Snapshot {
  origin: 'opendata.swiss' | 'i14y'
  records: SnapshotRecord[]
  /** I14Y snapshot: fields (the data structure) for records of an earlier snapshot, by their id */
  enrichments: { id: string, details: Record<string, unknown> }[]
}

function loadSnapshots(): Snapshot[] {
  return SNAPSHOTS
    .filter(entry => existsSync(entry.path))
    .map((entry) => {
      const content = JSON.parse(readFileSync(entry.path, 'utf8'))
      return { origin: entry.origin, records: content.records ?? [], enrichments: content.enrichments ?? [] }
    })
}

/** Names and labels of the attributes of a data structure, so that the search finds datasets by their columns */
function structureWords(details?: Record<string, unknown>) {
  const structure = Array.isArray(details?.structure) ? details.structure as { name?: string, label?: string }[] : []
  return structure.flatMap(attribute => [attribute.name ?? '', attribute.label ?? ''])
}

/**
 * Builds the database from the mock data and the opendata.swiss snapshot.
 * Returns a summary that the build script prints.
 */
export async function buildDatabase({ verbose = false } = {}) {
  const { catalog } = await import('../../app/data/catalog.ts')
  const { organizations } = await import('../../app/data/organizations.ts')
  const { themes } = await import('../../app/data/themes.ts')
  const { series } = await import('../../app/data/series.ts')
  const { showcases } = await import('../../app/data/showcases.ts')
  const { questions } = await import('../../app/data/questions.ts')
  const { harvestSources } = await import('../../app/data/harvestSources.ts')
  const { users } = await import('../../app/data/users.ts')

  mkdirSync(dirname(DB_PATH), { recursive: true })
  if (existsSync(DB_PATH)) {
    rmSync(DB_PATH)
  }

  const db = new DatabaseSync(DB_PATH)
  db.exec('PRAGMA journal_mode = WAL')
  db.exec(SCHEMA)

  const insertOrganization = db.prepare(`
    INSERT INTO organizations (id, name, short_name, level, canton, website, description, parent_id, initials)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const insertTheme = db.prepare('INSERT INTO themes (id, label, icon) VALUES (?, ?, ?)')
  const insertItem = db.prepare(`
    INSERT INTO items (
      id, type, concept_kind, title, description, publisher_id, theme_ids, keywords, languages,
      access_rights, is_open_data, license, access_note, spatial, temporal_start, temporal_end,
      periodicity, issued, modified, contact_name, contact_email, publication_status,
      publication_level, registration_status, version, series_id, quality_score, source,
      harvest_source_id, views, downloads, origin, original_id, has_api, external_links, details
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const insertDistribution = db.prepare(`
    INSERT INTO distributions (item_id, id, title, format, url, size, link_status, last_checked)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const insertFts = db.prepare(`
    INSERT INTO items_fts (item_id, title, description, keywords, organization, themes)
    VALUES (?, ?, ?, ?, ?, ?)
  `)

  const themeLabels = new Map(themes.map((theme: { id: string, label: string }) => [theme.id, theme.label]))
  const organizationNames = new Map(organizations.map((org: { id: string, name: string }) => [org.id, org.name]))

  db.exec('BEGIN')

  for (const theme of themes) {
    insertTheme.run(theme.id, theme.label, theme.icon ?? null)
  }

  for (const org of organizations) {
    insertOrganization.run(
      org.id,
      org.name,
      org.shortName,
      org.level,
      org.canton ?? null,
      org.website,
      org.description ?? null,
      org.parentId ?? null,
      org.initials ?? null
    )
  }

  // --- curated mock data ------------------------------------------------------------------------
  for (const item of catalog) {
    insertItem.run(
      item.id,
      item.type,
      item.conceptKind ?? null,
      item.title,
      item.description,
      item.publisherId,
      json(item.themeIds),
      json(item.keywords),
      json(item.languages),
      item.accessRights,
      item.isOpenData ? 1 : 0,
      item.license,
      item.accessNote ?? null,
      item.spatial,
      item.temporal?.start ?? null,
      item.temporal?.end ?? null,
      item.periodicity,
      item.issued,
      item.modified,
      item.contactPoint.name,
      item.contactPoint.email,
      item.publicationStatus,
      item.publicationLevel ?? null,
      item.registrationStatus ?? null,
      item.version ?? null,
      item.seriesId ?? null,
      item.qualityScore,
      item.source,
      item.harvestSourceId ?? null,
      item.views,
      item.downloads,
      'mock',
      null,
      item.type === 'dataservice' || item.relations.some((relation: { type: string }) => relation.type === 'servedBy') ? 1 : 0,
      null,
      // Titles and descriptions in the other official languages (FR-29), for the content language of the result list
      item.translations ? JSON.stringify({ translations: item.translations }) : null
    )

    for (const distribution of item.distributions) {
      insertDistribution.run(
        item.id,
        distribution.id,
        distribution.title,
        distribution.format,
        distribution.url,
        distribution.size ?? null,
        distribution.linkStatus,
        distribution.lastChecked ?? null
      )
    }

    // Titles and descriptions in further official languages (FR-29) are searchable as well, like the
    // German, French and Italian titles of the real I14Y records below
    const translations = Object.values((item.translations ?? {}) as Record<string, { title: string, description: string }>)
      .map(text => `${text.title} ${text.description}`)
    insertFts.run(
      item.id,
      normalise(item.title),
      normalise(item.description),
      normalise([...item.keywords, ...translations].join(' ')),
      normalise(organizationNames.get(item.publisherId) ?? ''),
      normalise(item.themeIds.map((id: string) => themeLabels.get(id) ?? '').join(' '))
    )
  }

  // --- real records from the import snapshots ---------------------------------------------------
  const snapshots = loadSnapshots()
  const insertSnapshotOrganization = db.prepare(`
    INSERT OR IGNORE INTO organizations (id, name, short_name, level, canton, website, description, parent_id, initials)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const importedByOrigin: Record<string, number> = {}
  let imported = 0
  for (const { origin, records } of snapshots) {
    for (const record of records) {
      if (!record.title || !record.id) {
        continue
      }

      // Organisations from the snapshot are added on the fly (level from the snapshot or derived from the name)
      const isCity = /stadt|ville|city/.test(record.publisherId)
      const isCanton = /kanton|canton|cantone|gemeinde/.test(record.publisherId)
      const level = record.publisherLevel ?? (isCity ? 'communal' : isCanton ? 'cantonal' : 'federal')
      insertSnapshotOrganization.run(
        record.publisherId,
        record.publisherName ?? record.publisherId,
        record.publisherName ?? record.publisherId,
        level,
        null,
        record.publisherWebsite ?? '',
        `Imported from ${origin}.`,
        null,
        (record.publisherName ?? record.publisherId).slice(0, 2).toUpperCase()
      )

      insertItem.run(
        record.id,
        record.type ?? 'dataset',
        record.conceptKind ?? null,
        record.title,
        record.description ?? '',
        record.publisherId,
        json(record.themeIds),
        json(record.keywords),
        json(record.languages?.length ? record.languages : ['de']),
        record.accessRights ?? 'public',
        record.isOpenData ? 1 : 0,
        record.license ?? 'none',
        record.accessNote ?? null,
        record.spatial ?? 'Switzerland',
        record.temporal?.start ?? null,
        record.temporal?.end ?? null,
        record.periodicity ?? 'irregular',
        record.issued || record.modified || '2020-01-01',
        record.modified || record.issued || '2020-01-01',
        record.contactPoint?.name ?? '',
        record.contactPoint?.email ?? '',
        'published',
        'public',
        record.registrationStatus ?? null,
        record.version ?? null,
        null,
        record.qualityScore ?? 0,
        'harvested',
        null,
        0,
        0,
        origin,
        record.originalId ?? null,
        record.type === 'dataservice' ? 1 : 0,
        json(record.externalLinks),
        record.details ? JSON.stringify(record.details) : null
      )

      for (const distribution of record.distributions ?? []) {
        insertDistribution.run(
          record.id,
          distribution.id,
          distribution.title,
          distribution.format,
          distribution.url,
          distribution.size ?? null,
          distribution.linkStatus ?? 'unchecked',
          null
        )
      }

      // Titles in other languages (I14Y snapshot) are indexed with the keywords, so that the search is multilingual
      const altTitles = Array.isArray(record.details?.altTitles) ? record.details.altTitles as string[] : []
      insertFts.run(
        record.id,
        normalise(record.title),
        normalise(record.description),
        normalise([...(record.keywords ?? []), ...altTitles, ...structureWords(record.details)].join(' ')),
        normalise(record.publisherName ?? ''),
        normalise((record.themeIds ?? []).map((id: string) => themeLabels.get(id) ?? '').join(' '))
      )
      imported++
      importedByOrigin[origin] = (importedByOrigin[origin] ?? 0) + 1
    }
  }

  // Data structures from I14Y for records of the opendata.swiss snapshot (the same dataset on both platforms)
  const selectDetails = db.prepare('SELECT details FROM items WHERE id = ?')
  const updateDetails = db.prepare('UPDATE items SET details = ? WHERE id = ?')
  let enriched = 0
  for (const { enrichments } of snapshots) {
    for (const enrichment of enrichments) {
      const row = selectDetails.get(enrichment.id) as { details: string | null } | undefined
      if (row) {
        updateDetails.run(JSON.stringify({ ...(row.details ? JSON.parse(row.details) : {}), ...enrichment.details }), enrichment.id)
        enriched++
      }
    }
  }

  // --- other collections ------------------------------------------------------------------------
  const insertSeries = db.prepare('INSERT INTO series (id, title, description, publisher_id, theme_ids) VALUES (?, ?, ?, ?, ?)')
  for (const entry of series) {
    insertSeries.run(entry.id, entry.title, entry.description, entry.publisherId, json(entry.themeIds))
  }

  const insertShowcase = db.prepare(`
    INSERT INTO showcases (id, title, subtitle, url, content_type, item_ids, theme_ids, keywords, author_name, author_type, published, status, views)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  for (const showcase of showcases) {
    insertShowcase.run(
      showcase.id,
      showcase.title,
      showcase.subtitle,
      showcase.url,
      showcase.contentType,
      json(showcase.itemIds),
      json(showcase.themeIds),
      json(showcase.keywords),
      showcase.authorName,
      showcase.authorType,
      showcase.published,
      showcase.status,
      showcase.views
    )
  }

  const insertQuestion = db.prepare(`
    INSERT INTO questions (id, item_id, author_name, date, text, answer_author_id, answer_date, answer_text, status, session_id, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL)
  `)
  for (const question of questions) {
    insertQuestion.run(
      question.id,
      question.itemId,
      question.authorName,
      question.date,
      question.text,
      question.answer?.authorId ?? null,
      question.answer?.date ?? null,
      question.answer?.text ?? null,
      question.status
    )
  }

  const insertHarvestSource = db.prepare(`
    INSERT INTO harvest_sources (id, organization_id, name, type, url, schedule, last_run, status, item_count, message)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  for (const source of harvestSources) {
    insertHarvestSource.run(
      source.id,
      source.organizationId,
      source.name,
      source.type,
      source.url,
      source.schedule,
      source.lastRun,
      source.status,
      source.itemCount,
      source.message ?? null
    )
  }

  const insertUser = db.prepare(`
    INSERT INTO users (id, first_name, last_name, email, role, organization_id, persona, avatar)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `)
  for (const user of users) {
    insertUser.run(
      user.id,
      user.firstName,
      user.lastName ?? null,
      user.email,
      user.role,
      user.organizationId ?? null,
      user.persona ?? null,
      user.avatar
    )
  }

  db.exec('COMMIT')

  const counts = {
    items: (db.prepare('SELECT COUNT(*) AS n FROM items').get() as { n: number }).n,
    mock: (db.prepare('SELECT COUNT(*) AS n FROM items WHERE origin = \'mock\'').get() as { n: number }).n,
    imported,
    organizations: (db.prepare('SELECT COUNT(*) AS n FROM organizations').get() as { n: number }).n,
    distributions: (db.prepare('SELECT COUNT(*) AS n FROM distributions').get() as { n: number }).n
  }

  db.close()

  if (verbose) {
    const sources = Object.entries(importedByOrigin).map(([origin, count]) => `${count} from ${origin}`).join(', ')
    console.log(`db:build – ${counts.items} entries (${counts.mock} curated${sources ? `, ${sources}` : ''}), ${counts.organizations} organisations, ${counts.distributions} downloads, ${enriched} data structures added to opendata.swiss records`)
  }

  return counts
}

/** Opens the database read-only; returns undefined if it has not been built yet */
export function openDatabase() {
  if (!existsSync(DB_PATH)) {
    return undefined
  }
  return new DatabaseSync(DB_PATH, { readOnly: true })
}

/**
 * Opens the database for writing (feedback, events, subscriptions).
 * Returns undefined if it has not been built yet, so that the API can answer 503 and the client
 * falls back to localStorage.
 */
export function openWritableDatabase() {
  if (!existsSync(DB_PATH)) {
    return undefined
  }
  const db = new DatabaseSync(DB_PATH)
  db.exec('PRAGMA busy_timeout = 3000')
  return db
}
