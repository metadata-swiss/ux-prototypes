// Imports real records from the opendata.swiss CKAN API into server/data/opendata-import.json.
// The snapshot is committed so that the database can be rebuilt without network access.
//
// Usage: npm run import:opendata                 (default: 500 records)
//        npm run import:opendata -- 1200         (more records)
//        npm run import:opendata -- --extra-only (only add the EXTRA_RECORDS to the existing snapshot)
//
// The records are real public metadata. Only the fields needed by the prototype are kept and
// long descriptions are truncated, so that the snapshot stays small.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ProxyAgent, fetch as undiciFetch } from 'undici'

const API = 'https://ckan.opendata.swiss/api/3/action/package_search'
const PAGE_SIZE = 100
const USER_AGENT = 'metadata-swiss-prototype (UX prototype, contact: prototype@example.ch)'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const target = resolve(root, 'server/data/opendata-import.json')

// The federal network needs an HTTP proxy; Node's built-in fetch ignores http_proxy
const proxyUrl = process.env.https_proxy ?? process.env.HTTPS_PROXY ?? process.env.http_proxy ?? process.env.HTTP_PROXY
const dispatcher = proxyUrl ? new ProxyAgent(proxyUrl) : undefined

const requested = Number(process.argv[2] ?? 500)
const total = Number.isFinite(requested) && requested > 0 ? Math.min(requested, 5000) : 500

/**
 * CKAN organisation slug → organisation id of the curated mock data (app/data/organizations.ts).
 * Without this mapping the same organisation would appear twice: once as "fso" (mock entries) and
 * once as "bundesamt-fur-statistik-bfs" (imported entries).
 */
const ORGANIZATION_TO_ID = {
  'bundesamt-fur-statistik-bfs': 'fso',
  'bundesamt-fur-umwelt-bafu': 'foen',
  'bundesamt-fur-energie-bfe': 'sfoe',
  'bundesamt-fur-landestopografie-swisstopo': 'swisstopo',
  'bundesamt-fur-gesundheit-bag': 'foph',
  'bundesamt-fur-meteorologie-und-klimatologie-meteoschweiz': 'meteoswiss',
  'bundesamt_fuer_justiz': 'foj',
  'stadt-zurich': 'city-zurich',
  // Demo publisher of the prototype: the bilingual Canton of Bern (decision E16)
  'kanton-bern-2': 'canton-be',
  'amt-fuer-geoinformation-des-kantons-bern': 'canton-be-geo',
  'kanton-thurgau': 'canton-tg',
  'canton-geneve': 'canton-ge',
  'geoinformation-kanton-zuerich': 'canton-zh',
  'amt-fuer-statistik-fl': 'canton-fl',
  'agis_service_center': 'canton-ag',
  'identitas': 'identitas',
  'envidat': 'envidat',
  'stadt-st-gallen': 'city-st-gallen'
}

/** CKAN group name → theme id of the prototype (app/data/themes.ts) */
const GROUP_TO_THEME = {
  soci: 'population',
  educ: 'education',
  ener: 'energy',
  heal: 'health',
  intr: 'administration',
  just: 'legislation',
  agri: 'agriculture',
  gove: 'administration',
  regi: 'territory',
  envi: 'territory',
  tran: 'mobility',
  op_datpro: 'statistical-basis',
  econ: 'national-economy',
  tech: 'education'
}

/** EU frequency URI → periodicity of the prototype */
const FREQUENCY_TO_PERIODICITY = {
  ANNUAL: 'yearly',
  MONTHLY: 'monthly',
  WEEKLY: 'weekly',
  DAILY: 'daily',
  QUARTERLY: 'quarterly',
  CONTINUOUS: 'realtime',
  IRREGULAR: 'irregular',
  UNKNOWN: 'irregular'
}

/** Pick the best available translation: English, then German, then French, then Italian */
function pickText(value) {
  if (!value) {
    return ''
  }
  if (typeof value === 'string') {
    return value
  }
  for (const language of ['en', 'de', 'fr', 'it']) {
    if (value[language]) {
      return value[language]
    }
  }
  return Object.values(value).find(Boolean) ?? ''
}

/**
 * Cleans a description: markdown links become their label, bare URLs are shortened and long
 * unbreakable tokens are cut, so that the text wraps in the result cards.
 */
function cleanText(text) {
  return String(text ?? '')
    // [label](url) → label
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    // bare URLs → host name
    .replace(/https?:\/\/\S+/g, (url) => {
      try {
        return new URL(url).host
      } catch {
        return ''
      }
    })
    // very long tokens (e.g. base64 in e-mail links) are cut
    .replace(/\S{40,}/g, token => `${token.slice(0, 40)}…`)
    .replace(/\s+/g, ' ')
    .trim()
}

function truncate(text, max = 500) {
  const clean = cleanText(text)
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean
}

function slug(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80)
}

/**
 * opendata.swiss currently reports `isopen: false` for every record, so openness is derived from
 * the rights of the distributions (opendefinition.org licences) and the licence fields.
 */
function isOpenRecord(record) {
  if (record.isopen) {
    return true
  }
  const rights = (record.resources ?? []).map(resource => String(resource.rights ?? '')).join(' ')
  const license = String(record.license_id ?? '').toLowerCase()
  return rights.includes('opendefinition.org/licenses') || license.includes('cc-') || license.includes('cc0')
}

function mapLicense(record) {
  const rights = (record.resources ?? []).map(resource => String(resource.rights ?? '')).join(' ')
  const id = String(record.license_id ?? '').toLowerCase()
  if (id.includes('cc-by') || rights.includes('cc-by')) {
    return 'cc-by-4.0'
  }
  if (id.includes('cc-zero') || id.includes('cc0') || rights.includes('cc-zero')) {
    return 'terms_open'
  }
  if (isOpenRecord(record)) {
    return 'terms_by'
  }
  // Publicly visible on opendata.swiss, but no open licence stated
  return 'none'
}

function mapPeriodicity(record) {
  const uri = String(record.accrual_periodicity ?? '')
  const key = uri.split('/').pop()?.toUpperCase() ?? ''
  return FREQUENCY_TO_PERIODICITY[key] ?? 'irregular'
}

/** Simplified MQA-like score from the completeness of the record (0–405) */
function qualityScore(record, mapped) {
  let score = 0
  if (mapped.title.length >= 10) score += 40
  if (mapped.description.length >= 80) score += 60
  if (mapped.themeIds.length) score += 40
  if (mapped.keywords.length >= 2) score += 30
  if (mapped.contactPoint.name || mapped.contactPoint.email) score += 50
  if (mapped.distributions.length) score += 60
  if (mapped.license !== 'none') score += 50
  if (mapped.languages.filter(language => ['de', 'fr', 'it'].includes(language)).length >= 2) score += 20
  if (record.temporals?.length) score += 30
  if (record.spatial) score += 25
  return Math.min(score, 405)
}

/**
 * Title and description in German, French and Italian (opendata.swiss records are multilingual), so that the
 * prototype can show the metadata in the language chosen in the top bar (FR-29, decision E16)
 */
function translationsOf(record) {
  const translations = {}
  for (const language of ['de', 'fr', 'it']) {
    const title = typeof record.title === 'object' ? truncate(record.title?.[language] ?? '', 200) : ''
    if (title) {
      const description = typeof record.description === 'object' ? truncate(record.description?.[language] ?? '', 500) : ''
      translations[language] = { title, description }
    }
  }
  return translations
}

function mapRecord(record) {
  const title = truncate(pickText(record.title), 200)
  const description = truncate(pickText(record.description), 500)
  const organization = record.organization ?? {}
  const organizationName = pickText(organization.title) || organization.name || 'Unknown organisation'

  const themeIds = [...new Set((record.groups ?? [])
    .map(group => GROUP_TO_THEME[group.name])
    .filter(Boolean))]

  const keywords = [...new Set([
    ...(record.keywords?.en ?? []),
    ...(record.keywords?.de ?? []),
    ...(record.tags ?? []).map(tag => tag.display_name ?? tag.name)
  ].filter(Boolean).map(keyword => truncate(keyword, 60)))].slice(0, 8)

  const temporal = record.temporals?.[0]
  const contact = (record.contact_points ?? [])[0] ?? {}

  const distributions = (record.resources ?? [])
    .filter(resource => resource.url)
    .slice(0, 6)
    .map((resource, index) => ({
      id: `d${index + 1}`,
      title: truncate(pickText(resource.name) || resource.format || 'Download', 120),
      format: String(resource.format ?? 'CSV').toUpperCase().slice(0, 12),
      url: resource.url,
      size: resource.byte_size ? `${Math.max(1, Math.round(resource.byte_size / 1024))} KB` : undefined,
      linkStatus: 'unchecked'
    }))

  // External references (geocat.ch permalinks, legal bases …) become "related content" links
  const externalLinks = [
    ...(record.relations ?? []),
    ...(record.see_alsos ?? []).map(url => ({ label: { en: 'See also' }, url }))
  ]
    .filter(relation => relation.url)
    .slice(0, 4)
    .map(relation => ({
      label: truncate(pickText(relation.label) || 'External reference', 80),
      url: relation.url
    }))

  const mapped = {
    id: `odsn-${slug(record.name || record.id)}`,
    type: 'dataset',
    title,
    description,
    publisherId: ORGANIZATION_TO_ID[organization.name] ?? slug(organization.name || organizationName),
    publisherName: organizationName,
    themeIds,
    keywords,
    languages: (record.language ?? ['de']).filter(language => ['de', 'fr', 'it', 'en', 'rm'].includes(language)),
    // Everything on opendata.swiss is publicly visible; whether it is open data depends on the licence
    accessRights: 'public',
    isOpenData: isOpenRecord(record),
    license: mapLicense(record),
    spatial: truncate(record.spatial || 'Switzerland', 80),
    temporal: temporal?.start_date
      ? { start: String(temporal.start_date).slice(0, 10), end: temporal.end_date ? String(temporal.end_date).slice(0, 10) : undefined }
      : undefined,
    periodicity: mapPeriodicity(record),
    issued: String(record.issued ?? record.metadata_created ?? '').slice(0, 10),
    modified: String(record.metadata_modified ?? '').slice(0, 10),
    // Contact without personal data (CLAUDE.md): the organisation as name, the e-mail address only if it is a
    // functional address (not "first.last@…") – the same rule as scripts/import-i14y.mjs
    contactPoint: {
      name: truncate(organizationName, 120),
      email: contact.email && !/^[a-zà-ü-]+\.[a-zà-ü-]+@|^[a-zà-ü]+-[a-zà-ü]+@/i.test(contact.email) ? contact.email : ''
    },
    publicationStatus: 'published',
    distributions,
    externalLinks,
    /** Dataset series from the CKAN field `in_series`, if present */
    seriesTitle: truncate(pickText(record.in_series) || '', 120) || undefined,
    details: { translations: translationsOf(record) }
  }

  return {
    ...mapped,
    qualityScore: qualityScore(record, mapped),
    source: 'harvested',
    views: 0,
    downloads: 0,
    /** Original CKAN identifier, useful for traceability */
    originalId: record.identifier || record.id
  }
}

async function fetchPage(start, organization) {
  const filter = organization ? `&fq=${encodeURIComponent(`organization:${organization}`)}` : ''
  const url = `${API}?rows=${PAGE_SIZE}&start=${start}&sort=metadata_modified%20desc${filter}`
  const response = await undiciFetch(url, {
    headers: { 'User-Agent': USER_AGENT, 'Accept': 'application/json' },
    dispatcher
  })
  if (!response.ok) {
    throw new Error(`opendata.swiss returned ${response.status} for ${url}`)
  }
  const body = await response.json()
  if (!body.success) {
    throw new Error('opendata.swiss returned success=false')
  }
  return body.result
}

/**
 * Organisations to sample from, so that the snapshot covers the Confederation, cantons and cities
 * instead of only the most recently modified records of one office.
 */
const ORGANISATIONS = [
  'bundesamt-fur-statistik-bfs',
  'bundesamt-fur-umwelt-bafu',
  'bundesamt-fur-energie-bfe',
  'bundesamt-fur-landestopografie-swisstopo',
  'bundesamt-fur-gesundheit-bag',
  'bundesamt-fur-meteorologie-und-klimatologie-meteoschweiz',
  'bundesamt_fuer_justiz',
  'stadt-zurich',
  'kanton-bern-2',
  'amt-fuer-geoinformation-des-kantons-bern',
  'kanton-thurgau',
  'canton-geneve',
  'geoinformation-kanton-zuerich',
  'amt-fuer-statistik-fl',
  'agis_service_center',
  'identitas',
  'envidat'
]

/**
 * Records that are always part of the snapshot because curated content refers to them, e.g. the datasets of a
 * showcase with real content (team review, 9 December 2026: showcase "Weg der Vielfalt" of the City of St. Gallen).
 */
const EXTRA_RECORDS = ['weg-der-vielfalt-stadt-st-gallen']

async function fetchRecord(name) {
  const url = `${API.replace('package_search', 'package_show')}?id=${encodeURIComponent(name)}`
  const response = await undiciFetch(url, { headers: { 'User-Agent': USER_AGENT, 'Accept': 'application/json' }, dispatcher })
  if (!response.ok) {
    throw new Error(`opendata.swiss returned ${response.status} for ${url}`)
  }
  return (await response.json()).result
}

async function fetchExtras() {
  const extras = []
  for (const name of EXTRA_RECORDS) {
    extras.push(mapRecord(await fetchRecord(name)))
  }
  return extras
}

function writeSnapshot(list) {
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, `${JSON.stringify({
    source: 'opendata.swiss CKAN API (package_search)',
    importedAt: new Date().toISOString(),
    count: list.length,
    records: list
  }, null, 1)}\n`)
}

if (process.argv.includes('--extra-only')) {
  // Add the extra records to the existing snapshot without fetching it again (the other records stay unchanged)
  const snapshot = existsSync(target) ? JSON.parse(readFileSync(target, 'utf8')) : { records: [] }
  const extras = await fetchExtras()
  const ids = new Set(extras.map(record => record.id))
  writeSnapshot([...snapshot.records.filter(record => !ids.has(record.id)), ...extras])
  console.log(`import-opendata: added ${extras.length} extra record(s) to ${target}`)
  process.exit(0)
}

const records = []
const seen = new Set()
const perOrganization = Math.max(10, Math.ceil(total / ORGANISATIONS.length))

for (const organization of ORGANISATIONS) {
  let fetched = 0
  for (let start = 0; start < perOrganization; start += PAGE_SIZE) {
    const result = await fetchPage(start, organization)
    for (const record of result.results) {
      const mapped = mapRecord(record)
      if (!mapped.title || seen.has(mapped.id)) {
        continue
      }
      seen.add(mapped.id)
      records.push(mapped)
      fetched++
      if (fetched >= perOrganization || records.length >= total) {
        break
      }
    }
    if (result.results.length < PAGE_SIZE || fetched >= perOrganization || records.length >= total) {
      break
    }
  }
  process.stdout.write(`\rfetched ${records.length} of ${total} (${organization})`)
  if (records.length >= total) {
    break
  }
}

for (const extra of await fetchExtras()) {
  if (!seen.has(extra.id)) {
    seen.add(extra.id)
    records.push(extra)
  }
}

writeSnapshot(records)

console.log(`\nimport-opendata: wrote ${records.length} records to ${target}`)
