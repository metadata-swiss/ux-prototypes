// Validates the fictional demo data in app/data/ (references, consistency, icons).
// Read-only, no dependencies. Run from the project root: npm run validate:data
// Exits with 1 and lists every problem if something is inconsistent.
import { existsSync, readFileSync } from 'node:fs'
import { catalog } from '../app/data/catalog.ts'
import { organizations } from '../app/data/organizations.ts'
import { themes } from '../app/data/themes.ts'
import { users, currentPublisherId } from '../app/data/users.ts'
import { questions } from '../app/data/questions.ts'
import { harvestSources } from '../app/data/harvestSources.ts'
import { series } from '../app/data/series.ts'
import { showcases } from '../app/data/showcases.ts'
import { featuredDatasets } from '../app/data/featuredDatasets.ts'
import { statusProposals } from '../app/data/proposals.ts'
import { personas } from '../app/data/personas.ts'
import { scenarios } from '../app/data/scenarios.ts'
import * as vocab from '../app/data/vocabularies.ts'

const failures = []
const fail = message => failures.push(message)

const byId = list => new Map(list.map(entry => [entry.id, entry]))
const items = byId(catalog)
const orgs = byId(organizations)
const themeMap = byId(themes)
const userMap = byId(users)
const sources = byId(harvestSources)
const seriesMap = byId(series)

const isDate = value => !Number.isNaN(new Date(value).getTime())
const storedRelationTypes = ['usesConcept', 'servedBy', 'related', 'replaces']

// --- unique ids ------------------------------------------------------------------------------
for (const [name, list] of Object.entries({ catalog, organizations, themes, users, questions, harvestSources, series, showcases, statusProposals })) {
  const seen = new Set()
  list.forEach((entry) => {
    if (seen.has(entry.id)) fail(`${name}: duplicate id "${entry.id}"`)
    seen.add(entry.id)
  })
}

// --- catalog entries -------------------------------------------------------------------------
catalog.forEach((item) => {
  const at = `catalog "${item.id}"`

  if (!orgs.has(item.publisherId)) fail(`${at}: unknown publisherId "${item.publisherId}"`)
  item.themeIds.forEach(id => !themeMap.has(id) && fail(`${at}: unknown themeId "${id}"`))
  if (item.themeIds.length === 0) fail(`${at}: no theme`)

  if (item.qualityScore < 0 || item.qualityScore > vocab.QUALITY_MAX) fail(`${at}: qualityScore outside 0–${vocab.QUALITY_MAX}`)
  if (!isDate(item.issued) || !isDate(item.modified)) fail(`${at}: invalid date`)
  else if (item.modified < item.issued) fail(`${at}: modified is before issued`)

  if (item.isOpenData && item.accessRights !== 'public') fail(`${at}: OGD must be public`)
  if (item.isOpenData && item.license === 'none') fail(`${at}: OGD needs terms of use`)
  if (!item.isOpenData && item.license !== 'none') fail(`${at}: non-OGD should have license "none"`)
  if (item.type === 'dataset' && item.isOpenData && item.distributions.length === 0) fail(`${at}: OGD dataset without distribution`)

  if ((item.type === 'concept') !== Boolean(item.conceptKind)) fail(`${at}: conceptKind only (and always) for concepts`)
  if (item.seriesId && !seriesMap.has(item.seriesId)) fail(`${at}: unknown seriesId "${item.seriesId}"`)

  // Data structures, mapping tables, versions and standards (detail page per type)
  if (item.structure && item.conceptKind !== 'datastructure') fail(`${at}: structure only for data structures`)
  item.structure?.forEach((attribute) => {
    if (attribute.conceptId && items.get(attribute.conceptId)?.type !== 'concept') fail(`${at}: attribute "${attribute.name}" refers to unknown code list "${attribute.conceptId}"`)
  })
  if (item.mappingSample && item.conceptKind !== 'mapping') fail(`${at}: mappingSample only for mapping tables`)
  item.conformsTo?.forEach(id => items.get(id)?.type !== 'concept' && fail(`${at}: conformsTo refers to unknown standard "${id}"`))
  item.versionHistory?.forEach((entry, index, list) => {
    if (!isDate(entry.date)) fail(`${at}: version "${entry.version}" has an invalid date`)
    if (index > 0 && entry.date > list[index - 1].date) fail(`${at}: version history must be sorted newest first`)
  })
  if (item.versionHistory?.length && item.version && item.versionHistory[0].version !== item.version) fail(`${at}: current version "${item.version}" is not the first entry of the version history`)
  item.distributions.forEach((distribution) => {
    if (distribution.issued && !isDate(distribution.issued)) fail(`${at}: distribution "${distribution.id}" has an invalid issued date`)
  })

  // Federal metadata must be available in at least two official languages (Leitfaden ch. 7.4)
  const publisher = orgs.get(item.publisherId)
  const officialLanguages = item.languages.filter(language => ['de', 'fr', 'it'].includes(language))
  if (publisher?.level === 'federal' && officialLanguages.length < 2) {
    fail(`${at}: federal entries need at least two official languages, found ${officialLanguages.length}`)
  }
  if (item.publicationLevel === 'internal' && item.publicationStatus === 'published') fail(`${at}: internal entries must not be published`)
  if (item.governance?.confidentiality && !(item.governance.confidentiality in vocab.confidentialityLevels)) fail(`${at}: unknown confidentiality`)
  if (item.type === 'dataservice' && (!item.endpointUrl || !item.apiType)) fail(`${at}: API without endpointUrl/apiType`)
  if (item.type === 'publicservice' && !item.serviceUrl) fail(`${at}: public service without serviceUrl`)

  if (item.source === 'harvested') {
    const source = sources.get(item.harvestSourceId)
    if (!source) fail(`${at}: unknown harvestSourceId "${item.harvestSourceId}"`)
    else if (source.organizationId !== item.publisherId) fail(`${at}: harvesting source belongs to "${source.organizationId}", not to "${item.publisherId}"`)
  } else if (item.harvestSourceId) {
    fail(`${at}: harvestSourceId set, but source is "manual"`)
  }

  const distIds = new Set()
  item.distributions.forEach((dist) => {
    if (distIds.has(dist.id)) fail(`${at}: duplicate distribution "${dist.id}"`)
    distIds.add(dist.id)
    if (dist.linkStatus !== 'unchecked' && !dist.lastChecked) fail(`${at}/${dist.id}: lastChecked missing`)
  })

  if (item.mapPreview) {
    if (!item.mapPreview.points.length) fail(`${at}: mapPreview without points`)
    item.mapPreview.points.forEach((point) => {
      if (point.lat < 45 || point.lat > 48 || point.lon < 5 || point.lon > 11) {
        fail(`${at}: map point "${point.label}" is outside Switzerland`)
      }
    })
  }

  if (item.preview) {
    const keys = item.preview.columns.map(column => column.key)
    item.preview.rows.forEach((row, index) => {
      const rowKeys = Object.keys(row)
      if (rowKeys.length !== keys.length || rowKeys.some(key => !keys.includes(key))) fail(`${at}: preview row ${index + 1} does not match the columns`)
    })
  }

  item.relations.forEach((relation) => {
    const target = items.get(relation.targetId)
    if (!storedRelationTypes.includes(relation.type)) fail(`${at}: relation "${relation.type}" is derived and must not be stored`)
    if (!target) return fail(`${at}: relation to unknown "${relation.targetId}"`)
    if (target.id === item.id) fail(`${at}: relation to itself`)
    if (relation.type === 'usesConcept' && target.type !== 'concept') fail(`${at}: usesConcept points to "${target.type}"`)
    if (relation.type === 'servedBy' && target.type !== 'dataservice') fail(`${at}: servedBy points to "${target.type}"`)
  })
})

// --- other collections -----------------------------------------------------------------------
users.forEach(user => user.organizationId && !orgs.has(user.organizationId) && fail(`users "${user.id}": unknown organizationId`))

organizations.forEach((org) => {
  if (org.parentId && !orgs.has(org.parentId)) fail(`organizations "${org.id}": unknown parentId "${org.parentId}"`)
  if (org.parentId === org.id) fail(`organizations "${org.id}": is its own parent`)
})
if (!userMap.has(currentPublisherId)) fail(`unknown currentPublisherId "${currentPublisherId}"`)

questions.forEach((question) => {
  if (!items.has(question.itemId)) fail(`questions "${question.id}": unknown itemId`)
  if (question.answer && !userMap.has(question.answer.authorId)) fail(`questions "${question.id}": unknown answer.authorId`)
  if ((question.status === 'answered') !== Boolean(question.answer)) fail(`questions "${question.id}": status does not match the answer`)
})

harvestSources.forEach(source => !orgs.has(source.organizationId) && fail(`harvestSources "${source.id}": unknown organizationId`))

series.forEach((entry) => {
  if (!orgs.has(entry.publisherId)) fail(`series "${entry.id}": unknown publisherId "${entry.publisherId}"`)
  entry.themeIds.forEach(id => !themeMap.has(id) && fail(`series "${entry.id}": unknown themeId "${id}"`))
})

statusProposals.forEach((proposal) => {
  if (!items.has(proposal.itemId)) fail(`proposals "${proposal.id}": unknown itemId "${proposal.itemId}"`)
  if (!(proposal.from in vocab.registrationStatuses)) fail(`proposals "${proposal.id}": unknown from status`)
  if (!(proposal.to in vocab.registrationStatuses)) fail(`proposals "${proposal.id}": unknown to status`)
})

// "Selected open datasets" on the home page: published open datasets only
featuredDatasets.forEach(({ itemId }) => {
  const item = catalog.find(entry => entry.id === itemId)
  if (!item) fail(`featuredDatasets: unknown itemId "${itemId}"`)
  else if (item.type !== 'dataset' || !item.isOpenData || item.publicationStatus !== 'published') fail(`featuredDatasets: "${itemId}" is not a published open dataset`)
})

// Real showcases may use real records of the opendata.swiss snapshot (ids "odsn-…", decision E9)
const opendataSnapshotIds = new Set(existsSync(new URL('../server/data/opendata-import.json', import.meta.url))
  ? JSON.parse(readFileSync(new URL('../server/data/opendata-import.json', import.meta.url), 'utf8')).records.map(record => record.id)
  : [])
showcases.forEach((showcase) => {
  showcase.itemIds.forEach(id => !items.has(id) && !opendataSnapshotIds.has(id) && fail(`showcases "${showcase.id}": unknown itemId "${id}"`))
  const media = [showcase.image?.src, ...(showcase.gallery ?? []).map(entry => entry.src), showcase.video?.src, showcase.video?.poster].filter(Boolean)
  media.forEach(src => src.startsWith('/') && !existsSync(new URL(`../public${src}`, import.meta.url)) && fail(`showcases "${showcase.id}": missing file public${src}`))
  if (showcase.organizationId && !orgs.has(showcase.organizationId)) fail(`showcases "${showcase.id}": unknown organizationId "${showcase.organizationId}"`)
  showcase.themeIds.forEach(id => !themeMap.has(id) && fail(`showcases "${showcase.id}": unknown themeId "${id}"`))
  if (!isDate(showcase.published)) fail(`showcases "${showcase.id}": invalid date`)
})

// --- icons exist in the locally installed Lucide set -----------------------------------------
const lucide = JSON.parse(readFileSync(new URL('../node_modules/@iconify-json/lucide/icons.json', import.meta.url), 'utf8'))
const iconNames = new Set([...Object.keys(lucide.icons), ...Object.keys(lucide.aliases ?? {})])
const icons = [
  ...themes.map(theme => theme.icon),
  ...Object.values(vocab).flatMap(entry => typeof entry === 'object' && entry !== null ? Object.values(entry).map(value => value?.icon) : [])
].filter(Boolean)
icons.forEach((icon) => {
  if (!icon.startsWith('i-lucide-') || !iconNames.has(icon.replace('i-lucide-', ''))) fail(`Icon "${icon}" does not exist in Lucide`)
})

// --- personas --------------------------------------------------------------------------------
// The persona page reads app/data/personas.ts; the mock accounts and the scenarios must match.
const personaIds = new Set(personas.map(persona => persona.id))
personas.forEach((persona) => {
  const at = `personas "${persona.id}"`

  if (persona.mockAccount) {
    const user = userMap.get(persona.mockAccount.id)
    if (!user) {
      fail(`${at}: unknown mock account "${persona.mockAccount.id}"`)
    } else if (user.persona !== persona.id) {
      fail(`${at}: mock account "${user.id}" belongs to persona "${user.persona}"`)
    } else if (persona.avatar.src && persona.avatar.src !== user.avatar) {
      fail(`${at}: photo "${persona.avatar.src}" differs from the photo of the mock account "${user.avatar}"`)
    }
  }
  if (persona.prototypeRole && !['public', 'christina', 'luna', 'denise', 'jim'].includes(persona.prototypeRole)) {
    fail(`${at}: unknown prototype role "${persona.prototypeRole}"`)
  }
  if (!persona.quotes.length) fail(`${at}: no quote`)
  if (!persona.goals.business.length) fail(`${at}: no business goal`)
  if (!persona.painPoints.length) fail(`${at}: no pain points`)
  persona.prototype.pages.forEach(page => !page.to.startsWith('/') && fail(`${at}: page "${page.to}" is not a path`))
})

scenarios.forEach((scenario) => {
  scenario.personas.forEach((id) => {
    if (!personaIds.has(id)) fail(`scenarios "${scenario.id}": unknown persona "${id}"`)
  })
})

// --- result ----------------------------------------------------------------------------------
// --- I14Y import snapshot (server/data/i14y-import.json): no personal data, valid types -------------------
// CLAUDE.md: real records must not bring personal data into the project (names of data owners, phone numbers,
// personal e-mail addresses). The import script removes them; this check makes sure it stays that way.
const i14yPath = new URL('../server/data/i14y-import.json', import.meta.url)
let i14yCount = 0
if (existsSync(i14yPath)) {
  const raw = readFileSync(i14yPath, 'utf8')
  const snapshot = JSON.parse(raw)
  i14yCount = snapshot.records.length
  if (/\+41[\s\d]{9,}/.test(raw)) fail('i14y-import.json: contains a phone number')
  if (/dataOwner|hasTelephone|hasAddress/.test(raw)) fail('i14y-import.json: contains personal contact fields')
  const seenIds = new Set()
  for (const record of snapshot.records) {
    const at = `i14y-import.json "${record.id}"`
    if (!record.id?.startsWith('i14y-')) fail(`${at}: id must start with "i14y-"`)
    if (seenIds.has(record.id)) fail(`${at}: duplicate id`)
    seenIds.add(record.id)
    if (items.has(record.id)) fail(`${at}: id is also used by a curated entry`)
    if (!['dataset', 'dataservice', 'concept', 'publicservice'].includes(record.type)) fail(`${at}: unknown type "${record.type}"`)
    if (record.registrationStatus && !vocab.registrationStatuses[record.registrationStatus]) fail(`${at}: unknown registration status "${record.registrationStatus}"`)
    if (record.conceptKind && !vocab.conceptKinds[record.conceptKind]) fail(`${at}: unknown concept kind "${record.conceptKind}"`)
    if (record.contactPoint?.email && /^[a-zà-ü-]+\.[a-zà-ü-]+@|^[a-zà-ü]+-[a-zà-ü]+@/i.test(record.contactPoint.email)) fail(`${at}: personal e-mail address`)
    record.themeIds?.forEach(id => !themeMap.has(id) && fail(`${at}: unknown themeId "${id}"`))
  }
}

// --- opendata.swiss import snapshot: no personal contact data (same rule as the I14Y snapshot) ----------------
const opendataPath = new URL('../server/data/opendata-import.json', import.meta.url)
if (existsSync(opendataPath)) {
  for (const record of JSON.parse(readFileSync(opendataPath, 'utf8')).records) {
    if (record.contactPoint?.email && /^[a-zà-ü-]+\.[a-zà-ü-]+@|^[a-zà-ü]+-[a-zà-ü]+@/i.test(record.contactPoint.email)) fail(`opendata-import.json "${record.id}": personal e-mail address`)
    if (record.contactPoint?.name && record.contactPoint.name !== record.publisherName) fail(`opendata-import.json "${record.id}": contact name must be the organisation`)
  }
}

if (failures.length) {
  console.error(`validate-data: ${failures.length} problem(s)\n- ${failures.join('\n- ')}`)
  process.exit(1)
}
const count = type => catalog.filter(item => item.type === type).length
console.log(`validate-data: OK – ${catalog.length} catalogue entries (${count('dataset')} datasets, ${count('dataservice')} APIs, ${count('concept')} code lists/standards, ${count('publicservice')} public services), ${organizations.length} organisations, ${questions.length} questions, ${series.length} series, ${showcases.length} showcases, ${personas.length} personas${i14yCount ? `; I14Y snapshot: ${i14yCount} records without personal data` : ''}`)
