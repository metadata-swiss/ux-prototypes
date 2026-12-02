// Imports real records from the I14Y interoperability platform into server/data/i14y-import.json.
// Source: the I14Y MCP server (https://mcp.i14y.d.c.bfs.admin.ch/mcp, see context/SOURCES.md §4), called with
// plain JSON-RPC over HTTP. The snapshot is committed so that the database can be rebuilt without network access
// and the prototype never calls I14Y at runtime (CLAUDE.md, decision E9).
//
// Usage: npm run import:i14y
//
// Step 1 (19 November 2026): concepts (code lists and data elements, with a sample of codes) and data services
// (APIs). Step 2 (30 November 2026): datasets with their data structure (SHACL), a sample per publisher; datasets
// that are already in the opendata.swiss snapshot only get their structure ("enrichments"). Public services,
// non-public datasets and organisations follow in later steps.
//
// Privacy: I14Y records contain names of data owners and phone numbers/addresses of contact points. None of that
// is copied: only organisations are kept as contacts, and e-mail addresses only if they are functional mailboxes.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ENDPOINT = 'https://mcp.i14y.d.c.bfs.admin.ch/mcp'
const CODE_SAMPLE_SIZE = 6
/** Datasets with a data structure per I14Y publisher (all others: every record); keeps the snapshot small */
const STRUCTURE_SAMPLE = { CH1: 25, CH_BFE: 12, CH_KT_BL: 10 }

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const target = resolve(root, 'server/data/i14y-import.json')
const opendataSnapshot = resolve(root, 'server/data/opendata-import.json')

// --- minimal MCP client (streamable HTTP, JSON-RPC) ---------------------------------------------------------
let sessionId
let requestId = 0

async function rpc(method, params, { notification = false } = {}) {
  const body = notification
    ? { jsonrpc: '2.0', method, params }
    : { jsonrpc: '2.0', id: ++requestId, method, params }
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json, text/event-stream',
      ...(sessionId ? { 'mcp-session-id': sessionId } : {})
    },
    body: JSON.stringify(body)
  })
  if (!response.ok) {
    throw new Error(`I14Y MCP server returned ${response.status} for ${method}`)
  }
  sessionId ??= response.headers.get('mcp-session-id') ?? undefined
  if (notification) {
    return undefined
  }
  const text = await response.text()
  // Responses come as server-sent events ("data: {…}") or as plain JSON
  const payload = text.split('\n').find(line => line.startsWith('data: '))?.slice(6) ?? text
  const message = JSON.parse(payload)
  if (message.error) {
    throw new Error(`${method}: ${message.error.message}`)
  }
  return message.result
}

async function connect() {
  await rpc('initialize', {
    protocolVersion: '2025-03-26',
    capabilities: {},
    clientInfo: { name: 'metadata-swiss-prototype-import', version: '1.0' }
  })
  await rpc('notifications/initialized', {}, { notification: true })
}

/** Calls a tool and returns its structured result; retries once on a network or server error */
async function callTool(name, args) {
  for (let attempt = 1; ; attempt++) {
    try {
      const result = await rpc('tools/call', { name, arguments: args })
      if (result.isError) {
        throw new Error(result.content?.[0]?.text ?? `${name} failed`)
      }
      return result.structuredContent ?? JSON.parse(result.content[0].text)
    } catch (error) {
      if (attempt >= 2) {
        throw error
      }
      await new Promise(done => setTimeout(done, 1000))
    }
  }
}

/** Calls a tool whose result is a list of JSON-LD nodes, one per content item (get_dataset_structure) */
async function callToolNodes(name, args) {
  for (let attempt = 1; ; attempt++) {
    try {
      const result = await rpc('tools/call', { name, arguments: args })
      if (result.isError) {
        throw new Error(result.content?.[0]?.text ?? `${name} failed`)
      }
      return (result.content ?? []).filter(item => item.type === 'text').map(item => JSON.parse(item.text))
    } catch (error) {
      if (attempt >= 2) {
        throw error
      }
      await new Promise(done => setTimeout(done, 1000))
    }
  }
}

// --- mapping helpers ------------------------------------------------------------------------------------------

/** I14Y agent identifier → organisation id of the prototype (app/data/organizations.ts) */
const AGENT_TO_ID = {
  CH1: 'fso',
  CH_BFS_POKU: 'fso-poku',
  CH_SWISSTOPO: 'swisstopo',
  CH_BFE: 'sfoe',
  CH_BAG: 'foph',
  CH_BAFU: 'foen',
  CH_METEOSCHWEIZ: 'meteoswiss',
  CH_ASTRA: 'fedro',
  CH_BAV: 'fot',
  CH_ESTV: 'fta',
  CH_BJ: 'foj',
  CH_KT_ZH_JUS_STAT: 'canton-zh',
  // Demo publisher of the prototype: the bilingual Canton of Bern (decision E16)
  CH_KT_BE: 'canton-be',
  CH_KT_BERN: 'canton-be',
  CH_GDE_ZURICH: 'city-zurich',
  CH_KT_TG: 'canton-tg',
  CH_KT_GE: 'canton-ge',
  FL_STAT: 'canton-fl',
  CH_IDENTITAS: 'identitas'
}

/** Theme of the prototype (app/data/themes.ts) from words in the I14Y theme names */
const THEME_RULES = [
  [/statist/, 'statistical-basis'],
  [/econom|trade|industr/, 'national-economy'],
  [/energ/, 'energy'],
  [/health/, 'health'],
  [/populat/, 'population'],
  [/educat|science|research/, 'education'],
  [/mobil|transport|traffic/, 'mobility'],
  [/environment|territor|spatial|nature/, 'territory'],
  [/agricult|forest/, 'agriculture'],
  [/financ|tax/, 'finances'],
  [/legislat|law|justice/, 'legislation'],
  [/crime/, 'crime'],
  [/work|employ/, 'work'],
  [/social/, 'social-security'],
  [/cultur|media|sport/, 'culture'],
  [/politic/, 'politics'],
  [/geograph/, 'geography'],
  [/construct|housing/, 'construction'],
  [/administrat|government|public sector/, 'administration']
]

const REGISTRATION = {
  Initial: 'initial',
  Candidate: 'candidate',
  Recorded: 'recorded',
  Qualified: 'qualified',
  Standard: 'standard',
  PreferredStandard: 'preferred-standard',
  Superseded: 'superseded',
  Retired: 'withdrawn'
}

const ACCESS = { PUBLIC: 'public', RESTRICTED: 'restricted', NON_PUBLIC: 'non-public', CONFIDENTIAL: 'non-public' }
const LICENSES = new Set(['terms_open', 'terms_by', 'terms_ask', 'terms_by_ask'])

function pickText(value) {
  if (!value) {
    return ''
  }
  if (typeof value === 'string') {
    return value
  }
  for (const language of ['en', 'de', 'fr', 'it']) {
    if (value[language]?.trim()) {
      return value[language]
    }
  }
  return ''
}

function clean(text, max) {
  const value = String(text ?? '')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
  return value.length > max ? `${value.slice(0, max - 1)}…` : value
}

function slug(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 70)
}

/** Official languages (and English) in which the title or description is filled in */
function languagesOf(...values) {
  const found = new Set()
  for (const value of values) {
    for (const language of ['de', 'fr', 'it', 'en']) {
      if (value?.[language]?.trim()) {
        found.add(language)
      }
    }
  }
  return found.size ? [...found] : ['de']
}

function themesOf(record) {
  const names = (record.themes ?? []).map(theme => pickText(theme.name).toLowerCase())
  const ids = new Set()
  for (const name of names) {
    const rule = THEME_RULES.find(([pattern]) => pattern.test(name))
    if (rule) {
      ids.add(rule[1])
    }
  }
  return ids.size ? [...ids] : ['administration']
}

function publisherOf(record) {
  const agent = record.publisher ?? {}
  const identifier = agent.identifier ?? 'unknown'
  const name = pickText(agent.name) || identifier
  let level = 'other'
  if (/^CH_KT_/.test(identifier)) {
    level = 'cantonal'
  } else if (/^CH_GDE_/.test(identifier)) {
    level = 'communal'
  } else if (agent.classification?.code === '0220' || identifier === 'CH1') {
    level = 'federal'
  }
  return {
    publisherId: AGENT_TO_ID[identifier] ?? `i14y-${slug(identifier)}`,
    publisherName: clean(name, 120),
    publisherLevel: level,
    publisherWebsite: agent.homePage ?? ''
  }
}

/**
 * Contact without personal data: the organisation as name, the e-mail address only if it is a functional
 * mailbox (no "first.last@" address). Phone numbers and postal addresses are never copied.
 */
function contactOf(record, publisherName) {
  const contact = (record.contactPoints ?? []).find(entry => entry.kind === 'Organization')
  const email = String(contact?.hasEmail ?? '')
  const personal = /^[a-zà-ü-]+\.[a-zà-ü-]+@|^[a-zà-ü]+-[a-zà-ü]+@/i.test(email)
  return {
    name: clean(pickText(contact?.fn) || publisherName, 120),
    email: email && !personal ? email : ''
  }
}

/**
 * Title and description in German, French and Italian, so that the prototype can show the metadata in the language
 * chosen in the top bar (FR-29, decision E16)
 */
function translationsOf(title, description) {
  const translations = {}
  for (const language of ['de', 'fr', 'it']) {
    const text = clean(title?.[language], 200)
    if (text) {
      translations[language] = { title: text, description: clean(description?.[language], 500) }
    }
  }
  return translations
}

/** Titles in the other languages, so that the search also finds "Kantone" or "cantons" (FR-13) */
function altTitlesOf(...values) {
  const titles = new Set()
  for (const value of values) {
    for (const language of ['de', 'fr', 'it']) {
      const text = clean(value?.[language], 160)
      if (text) {
        titles.add(text)
      }
    }
  }
  return [...titles]
}

function keywordsOf(record) {
  return [...new Set((record.keywords ?? []).map(keyword => clean(pickText(keyword.label), 60)).filter(Boolean))].slice(0, 8)
}

function dateOf(...values) {
  return String(values.find(value => value && !String(value).startsWith('0001')) ?? '').slice(0, 10)
}

/** Simple completeness score in the range of the MQA (0–405), like the opendata.swiss import */
function qualityScore(mapped, extra = 0) {
  let score = 0
  if (mapped.title.length >= 10) score += 40
  if (mapped.description.length >= 80) score += 60
  if (mapped.themeIds.length && mapped.themeIds[0] !== 'administration') score += 40
  if (mapped.keywords.length >= 2) score += 30
  if (mapped.contactPoint.name) score += 30
  if (mapped.contactPoint.email) score += 20
  if (mapped.license !== 'none') score += 50
  if (mapped.languages.filter(language => ['de', 'fr', 'it'].includes(language)).length >= 2) score += 40
  return Math.min(405, score + extra)
}

// --- concepts --------------------------------------------------------------------------------------------------

async function codeSample(concept) {
  const result = await callTool('get_codelist_entries', { concept_id: concept.id, page_size: CODE_SAMPLE_SIZE })
  return {
    codeCount: result.pagination?.total_rows ?? result.data?.length ?? 0,
    codeSample: (result.data ?? []).map(entry => ({
      code: clean(entry.code, 40),
      label: clean(pickText(entry.name) || (entry.annotations ?? []).find(annotation => annotation.type === 'SHORT_LABEL')?.title || entry.code, 120)
    }))
  }
}

async function mapConcept(concept) {
  const identifier = concept.identifiers?.[0] ?? concept.id
  const publisher = publisherOf(concept)
  const isCodeList = concept.conceptType === 'CodeList'
  const mapped = {
    id: `i14y-${slug(identifier)}-${slug(concept.version ?? '1')}`,
    type: 'concept',
    conceptKind: isCodeList ? 'codelist' : 'dataelement',
    title: clean(pickText(concept.name), 200) || identifier,
    description: clean(pickText(concept.description), 500),
    ...publisher,
    themeIds: themesOf(concept),
    keywords: keywordsOf(concept),
    languages: languagesOf(concept.name, concept.description),
    accessRights: 'public',
    isOpenData: false,
    license: 'none',
    spatial: 'Switzerland',
    periodicity: 'irregular',
    issued: dateOf(concept.validFrom, concept.system?.createdAt),
    modified: dateOf(concept.system?.modifiedAt, concept.system?.createdAt, concept.validFrom),
    contactPoint: contactOf(concept, publisher.publisherName),
    registrationStatus: REGISTRATION[concept.registrationStatus] ?? 'initial',
    version: concept.version,
    distributions: [],
    externalLinks: concept.iri ? [{ label: 'Linked data record (LINDAS register)', url: concept.iri }] : [],
    originalId: concept.iri ?? identifier,
    details: { ...(isCodeList ? await codeSample(concept) : {}), altTitles: altTitlesOf(concept.name), translations: translationsOf(concept.name, concept.description) }
  }
  return { ...mapped, qualityScore: qualityScore(mapped, mapped.registrationStatus === 'standard' || mapped.registrationStatus === 'preferred-standard' ? 60 : 30) }
}

// --- data services (APIs) ------------------------------------------------------------------------------------

function apiTypeOf(url) {
  const value = String(url ?? '').toLowerCase()
  if (value.includes('sparql')) return 'SPARQL'
  if (/wms|wfs|wmts/.test(value)) return 'OGC (WMS/WFS)'
  if (/soap|wsdl/.test(value)) return 'SOAP'
  if (value.includes('mcp')) return 'MCP'
  return 'REST'
}

function mapDataservice(service) {
  const identifier = service.identifiers?.[0] ?? service.id
  const publisher = publisherOf(service)
  const accessRights = ACCESS[service.accessRights?.code] ?? 'public'
  const licenseCode = service.license?.code
  const license = LICENSES.has(licenseCode) ? licenseCode : String(licenseCode ?? '').startsWith('cc-by') ? 'cc-by-4.0' : 'none'
  const endpointUrl = service.endpointUrls?.[0]?.uri
  const isOpenData = accessRights === 'public' && license !== 'none'
  const mapped = {
    id: `i14y-api-${slug(identifier)}`,
    type: 'dataservice',
    title: clean(pickText(service.title), 200) || identifier,
    description: clean(pickText(service.description), 500),
    ...publisher,
    themeIds: themesOf(service),
    keywords: keywordsOf(service),
    languages: languagesOf(service.title, service.description),
    accessRights,
    isOpenData,
    license: isOpenData ? license : 'none',
    spatial: 'Switzerland',
    periodicity: 'irregular',
    issued: dateOf(service.issued, service.system?.createdAt),
    modified: dateOf(service.system?.modifiedAt, service.issued, service.system?.createdAt),
    contactPoint: contactOf(service, publisher.publisherName),
    registrationStatus: REGISTRATION[service.registrationStatus] ?? 'initial',
    version: service.version,
    distributions: [],
    externalLinks: [
      ...(service.landingPages ?? []).slice(0, 2).map(page => ({ label: clean(pickText(page.label) || 'Website', 80), url: page.uri })),
      ...(service.iri ? [{ label: 'Linked data record (LINDAS register)', url: service.iri }] : [])
    ].filter(link => link.url),
    originalId: service.iri ?? identifier,
    details: {
      endpointUrl,
      apiType: apiTypeOf(endpointUrl),
      documentationUrl: service.documentation?.[0]?.uri ?? service.endpointDescriptions?.[0]?.uri,
      landingPage: service.landingPages?.[0]?.uri,
      altTitles: altTitlesOf(service.title),
      translations: translationsOf(service.title, service.description)
    }
  }
  return { ...mapped, qualityScore: qualityScore(mapped, endpointUrl ? 45 : 0) }
}

// --- datasets with a data structure (step 2) ---------------------------------------------------------------

const SHACL = 'http://www.w3.org/ns/shacl#'
const RDFS_LABEL = 'http://www.w3.org/2000/01/rdf-schema#label'

/** XML Schema data type → data type of the prototype (StructureAttribute['dataType']) */
const XSD_TYPES = {
  string: 'Text',
  normalizedString: 'Text',
  langString: 'Text',
  integer: 'Integer',
  int: 'Integer',
  long: 'Integer',
  short: 'Integer',
  nonNegativeInteger: 'Integer',
  positiveInteger: 'Integer',
  decimal: 'Decimal',
  double: 'Decimal',
  float: 'Decimal',
  date: 'Date',
  dateTime: 'Date and time',
  time: 'Date and time',
  gYear: 'Year',
  gYearMonth: 'Date',
  boolean: 'Boolean',
  anyURI: 'Identifier'
}

const FREQUENCY = {
  ANNUAL: 'yearly',
  ANNUAL_2: 'yearly',
  MONTHLY: 'monthly',
  WEEKLY: 'weekly',
  DAILY: 'daily',
  QUARTERLY: 'quarterly',
  CONTINUOUS: 'realtime',
  UPDATE_CONT: 'realtime',
  IRREG: 'irregular',
  IRREGULAR: 'irregular'
}

/** JSON-LD language values ([{ @language, @value }]) → { de, fr, … } */
function languageMap(values) {
  const map = {}
  for (const value of values ?? []) {
    if (value['@value']) {
      map[value['@language'] ?? 'de'] = value['@value']
    }
  }
  return map
}

function literal(node, predicate) {
  return node[predicate]?.[0]?.['@value']
}

/**
 * SHACL shapes of a dataset → attributes of the prototype. I14Y keeps one node shape per table and one property
 * shape per column (name, data type, min/max count, order, sometimes a description); code lists are not linked yet.
 */
function mapStructure(nodes) {
  const nodeShapes = nodes.filter(node => node['@type']?.includes(`${SHACL}NodeShape`))
  const properties = nodes.filter(node => node['@type']?.includes(`${SHACL}PropertyShape`))
  const attributes = properties
    .map((node) => {
      const path = decodeURIComponent(String(node[`${SHACL}path`]?.[0]?.['@id'] ?? node['@id'] ?? '').split('/').pop() ?? '')
      const names = languageMap(node[`${SHACL}name`])
      const xsd = String(node[`${SHACL}datatype`]?.[0]?.['@id'] ?? '').split('#').pop() ?? ''
      return {
        order: Number(literal(node, `${SHACL}order`) ?? 999),
        attribute: {
          name: clean(path || pickText(names), 60),
          label: clean(pickText(names) || path, 120),
          dataType: XSD_TYPES[xsd] ?? 'Text',
          required: Number(literal(node, `${SHACL}minCount`) ?? 0) >= 1,
          ...(pickText(languageMap(node[`${SHACL}description`])) ? { description: clean(pickText(languageMap(node[`${SHACL}description`])), 300) } : {})
        }
      }
    })
    .sort((a, b) => a.order - b.order)
    .map(entry => entry.attribute)
  return {
    structure: attributes,
    structureTitle: clean(pickText(languageMap(nodeShapes[0]?.[RDFS_LABEL])), 200) || undefined
  }
}

function distributionsOf(record) {
  return (record.distributions ?? [])
    .map((distribution, index) => ({
      id: `d${index + 1}`,
      title: clean(pickText(distribution.title) || distribution.format?.code || 'Download', 120),
      format: String(distribution.format?.code ?? 'HTML').toUpperCase().slice(0, 12),
      url: distribution.downloadUrl?.uri ?? distribution.accessUrl?.uri ?? '',
      linkStatus: 'unchecked'
    }))
    .filter(distribution => distribution.url)
    .slice(0, 6)
}

function mapDataset(record, structure) {
  const identifier = record.identifiers?.[0] ?? record.id
  const publisher = publisherOf(record)
  const accessRights = ACCESS[record.accessRights?.code] ?? 'public'
  const licenseCode = (record.distributions ?? []).map(distribution => distribution.license?.code).find(Boolean)
  const license = LICENSES.has(licenseCode) ? licenseCode : String(licenseCode ?? '').startsWith('cc-by') ? 'cc-by-4.0' : 'none'
  const isOpenData = accessRights === 'public' && license !== 'none'
  const temporal = (record.temporalCoverage ?? record.temporal ?? [])[0]
  const mapped = {
    id: `i14y-ds-${slug(identifier)}`,
    type: 'dataset',
    title: clean(pickText(record.title), 200) || identifier,
    description: clean(pickText(record.description), 500),
    ...publisher,
    themeIds: themesOf(record),
    keywords: keywordsOf(record),
    languages: languagesOf(record.title, record.description),
    accessRights,
    isOpenData,
    license: isOpenData ? license : 'none',
    spatial: 'Switzerland',
    ...(temporal?.start ? { temporal: { start: dateOf(temporal.start), ...(temporal.end ? { end: dateOf(temporal.end) } : {}) } } : {}),
    periodicity: FREQUENCY[record.frequency?.code] ?? 'irregular',
    issued: dateOf(record.issued, record.system?.createdAt),
    modified: dateOf(record.system?.modifiedAt, record.issued, record.system?.createdAt),
    contactPoint: contactOf(record, publisher.publisherName),
    registrationStatus: REGISTRATION[record.registrationStatus] ?? 'initial',
    distributions: distributionsOf(record),
    // Only addresses that I14Y returns (no portal URLs built by hand, instructions of the I14Y MCP server)
    externalLinks: (record.landingPages ?? []).slice(0, 2)
      .map(page => ({ label: clean(pickText(page.label) || 'Website', 80), url: page.uri }))
      .filter(link => link.url),
    originalId: identifier,
    details: {
      ...structure,
      altTitles: altTitlesOf(record.title),
      translations: translationsOf(record.title, record.description)
    }
  }
  return { ...mapped, qualityScore: qualityScore(mapped, structure.structure.length ? 60 : 0) }
}

/**
 * A sample of the datasets with a data structure: per publisher the most recently changed ones (STRUCTURE_SAMPLE),
 * without the Canton of Basel-Stadt (E16). Datasets that are already in the opendata.swiss snapshot only add their
 * structure to that record, so that the same dataset does not appear twice.
 */
async function importStructures() {
  const opendataIds = new Map()
  if (existsSync(opendataSnapshot)) {
    for (const record of JSON.parse(readFileSync(opendataSnapshot, 'utf8')).records ?? []) {
      if (record.originalId) {
        opendataIds.set(record.originalId, record.id)
      }
    }
  }

  const all = (await callTool('list_datasets', { with_structure: true, fetch_all: true, page_size: 100 })).data ?? []
  const candidates = all
    .filter(record => record.publisher?.identifier !== 'CH_KT_BS')
    .sort((a, b) => String(b.system?.modifiedAt ?? '').localeCompare(String(a.system?.modifiedAt ?? '')))
  const perPublisher = {}
  const selected = candidates.filter((record) => {
    if (opendataIds.has(record.identifier)) {
      return true
    }
    const publisher = record.publisher?.identifier ?? 'unknown'
    perPublisher[publisher] = (perPublisher[publisher] ?? 0) + 1
    return perPublisher[publisher] <= (STRUCTURE_SAMPLE[publisher] ?? Infinity)
  })

  const datasets = []
  const enrichments = []
  for (const [index, listed] of selected.entries()) {
    process.stdout.write(`\rdatasets with a structure ${index + 1} of ${selected.length}`)
    const structure = mapStructure(await callToolNodes('get_dataset_structure', { dataset_id: listed.id }))
    if (!structure.structure.length) {
      continue
    }
    const existingId = opendataIds.get(listed.identifier)
    if (existingId) {
      enrichments.push({ id: existingId, details: structure })
      continue
    }
    const record = (await callTool('get_dataset', { dataset_id: listed.id })).data ?? listed
    datasets.push(mapDataset(record, structure))
  }
  process.stdout.write('\n')
  return { datasets, enrichments }
}

// --- run ---------------------------------------------------------------------------------------------------------

await connect()

const concepts = (await callTool('list_concepts', { fetch_all: true, page_size: 100 })).data ?? []
const records = []
for (const [index, concept] of concepts.entries()) {
  records.push(await mapConcept(concept))
  process.stdout.write(`\rconcepts ${index + 1} of ${concepts.length}`)
}

const services = (await callTool('list_dataservices', { fetch_all: true, page_size: 100 })).data ?? []
records.push(...services.map(mapDataservice))
process.stdout.write(`\nAPIs ${services.length}\n`)

const { datasets, enrichments } = await importStructures()
records.push(...datasets)

// The same identifier can appear twice (e.g. two equal versions): keep the first. Records of the Canton of
// Basel-Stadt are left out: the demo publisher is the Canton of Bern (decision E16, 20 November 2026)
const seen = new Set()
const unique = records.filter(record => record.title && !/basel-stadt|^i14y-ch-kt-bs/i.test(`${record.publisherName} ${record.publisherId}`)
  && !seen.has(record.id) && seen.add(record.id))

mkdirSync(dirname(target), { recursive: true })
writeFileSync(target, `${JSON.stringify({
  source: 'I14Y MCP server (list_concepts, get_codelist_entries, list_dataservices, list_datasets, get_dataset, get_dataset_structure)',
  importedAt: new Date().toISOString(),
  count: unique.length,
  records: unique,
  // Data structures of datasets that are already in the opendata.swiss snapshot (added to those records by db:build)
  enrichments
}, null, 1)}\n`)

console.log(`import-i14y: wrote ${unique.length} records (${unique.filter(r => r.type === 'concept').length} concepts, ${unique.filter(r => r.type === 'dataservice').length} APIs, ${unique.filter(r => r.type === 'dataset').length} datasets with a data structure) and ${enrichments.length} structures for opendata.swiss records to ${target}`)
