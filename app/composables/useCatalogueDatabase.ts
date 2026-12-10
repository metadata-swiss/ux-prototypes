// Client access to the catalogue database (server/api/catalogue/search.get.ts).
// The database is optional: when it is not built (static build, `npx nuxt generate`), the search
// falls back to the in-memory mock data in app/data/. See context/APPROACH.md, decision E9.
import type { CatalogItem, CatalogItemType, ConceptKind, Format, Language, License, Periodicity, AccessRights, RegistrationStatus } from '~/types/catalog'

export interface DatabaseSearchRow {
  id: string
  type: CatalogItemType
  title: string
  description: string
  publisherId: string
  publisherName: string
  themeIds: string[]
  keywords: string[]
  languages: Language[]
  accessRights: AccessRights
  isOpenData: boolean
  license: License
  accessNote: string | null
  spatial: string
  temporalStart: string | null
  temporalEnd: string | null
  periodicity: Periodicity
  issued: string
  modified: string
  contactName: string
  contactEmail: string
  qualityScore: number
  views: number
  downloads: number
  origin: 'mock' | 'opendata.swiss' | 'i14y'
  formats: Format[]
  hasBrokenLink: boolean
  hasApi: boolean
  externalLinks: { label: string, url: string }[]
  conceptKind: ConceptKind | null
  registrationStatus: RegistrationStatus | null
  version: string | null
  /** Type-specific fields of imported records (see scripts/import-i14y.mjs) */
  details: ImportedDetails | null
  score: number
}

/** Fields of imported I14Y records that have no column of their own */
export interface ImportedDetails {
  codeCount?: number
  codeSample?: { code: string, label: string }[]
  endpointUrl?: string
  documentationUrl?: string
  apiType?: CatalogItem['apiType']
  landingPage?: string
  serviceUrl?: string
  /** Title and description in German, French or Italian (FR-29) */
  translations?: CatalogItem['translations']
  /** Data structure of a dataset (I14Y, SHACL): attributes and the name of the structure */
  structure?: CatalogItem['structure']
  structureTitle?: string
}

export interface DatabaseDistribution {
  id: string
  title: string
  format: Format
  url: string
  size: string | null
  linkStatus: 'ok' | 'broken' | 'redirect' | 'unchecked'
  lastChecked: string | null
}

export interface DatabaseFacetValue {
  value: string
  count: number
}

export interface DatabaseSearchResult {
  total: number
  page: number
  pageSize: number
  rows: DatabaseSearchRow[]
  /** Counts with the other facet filters applied */
  facets: Record<'type' | 'access' | 'theme' | 'org' | 'level' | 'format' | 'space' | 'status' | 'kind' | 'quality', DatabaseFacetValue[]>
  /** Values that occur for the search text and the view, ignoring the facet filters */
  options: Record<'type' | 'access' | 'theme' | 'org' | 'level' | 'format' | 'space' | 'status' | 'kind' | 'quality', DatabaseFacetValue[]>
  fromDatabase: true
}

export interface CatalogueStats {
  total: number
  byType: DatabaseFacetValue[]
  openDataByType: DatabaseFacetValue[]
  byTheme: DatabaseFacetValue[]
  byOrganization: DatabaseFacetValue[]
  byLevel: DatabaseFacetValue[]
  organisations: number
  /** Most recently modified entries, for the home page */
  recent: DatabaseSearchRow[]
  fromDatabase: true
}

export function useCatalogueDatabase() {
  // Request-scoped state: a module-level ref would leak between SSR requests and keep the
  // fallback active after the database becomes available again.
  const databaseAvailable = useState<boolean | undefined>('md-database-available', () => undefined)

  /**
   * Converts a database row into the shape the components expect.
   * Fields that only exist in the curated mock data (preview, relations, series) stay empty.
   */
  function toCatalogItem(row: DatabaseSearchRow & { distributions?: DatabaseDistribution[] }): CatalogItem {
    return {
      id: row.id,
      type: row.type,
      title: row.title,
      description: row.description,
      publisherId: row.publisherId,
      themeIds: row.themeIds,
      keywords: row.keywords,
      languages: row.languages,
      accessRights: row.accessRights,
      isOpenData: row.isOpenData,
      license: row.license,
      accessNote: row.accessNote ?? undefined,
      spatial: row.spatial,
      temporal: row.temporalStart
        ? { start: row.temporalStart, end: row.temporalEnd ?? undefined }
        : undefined,
      periodicity: row.periodicity,
      issued: row.issued,
      modified: row.modified,
      contactPoint: { name: row.contactName, email: row.contactEmail },
      publicationStatus: 'published',
      publicationLevel: 'public',
      distributions: (row.distributions ?? row.formats.map((format, index) => ({
        id: `d${index + 1}`,
        title: format,
        format,
        url: '',
        size: null,
        linkStatus: row.hasBrokenLink ? 'broken' as const : 'unchecked' as const,
        lastChecked: null
      }))).map(distribution => ({
        id: distribution.id,
        title: distribution.title,
        format: distribution.format,
        url: distribution.url,
        size: distribution.size ?? undefined,
        linkStatus: distribution.linkStatus,
        lastChecked: distribution.lastChecked ?? undefined
      })),
      // External references become "related content" links on the detail page
      relations: [],
      externalLinks: row.externalLinks ?? [],
      conceptKind: row.conceptKind ?? undefined,
      registrationStatus: row.registrationStatus ?? undefined,
      version: row.version ?? undefined,
      codeCount: row.details?.codeCount,
      codeSample: row.details?.codeSample,
      endpointUrl: row.details?.endpointUrl,
      documentationUrl: row.details?.documentationUrl,
      apiType: row.details?.apiType,
      landingPage: row.details?.landingPage,
      serviceUrl: row.details?.serviceUrl,
      translations: row.details?.translations,
      structure: row.details?.structure,
      structureTitle: row.details?.structureTitle,
      importedFrom: row.origin === 'mock' ? undefined : row.origin,
      publisherName: row.publisherName || undefined,
      qualityScore: row.qualityScore,
      source: row.origin === 'mock' ? 'manual' : 'harvested',
      views: row.views,
      downloads: row.downloads
    }
  }

  async function search(params: Record<string, string | number | boolean | undefined>): Promise<DatabaseSearchResult | undefined> {
    if (databaseAvailable.value === false) {
      return undefined
    }

    const query = Object.entries(params)
      .filter(([, value]) => value !== undefined && value !== '' && value !== false)
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
      .join('&')

    try {
      const result = await $fetch<DatabaseSearchResult>(`/api/catalogue/search?${query}`)
      databaseAvailable.value = true
      return result
    } catch {
      // 503 when the database has not been built, or no server at all in the static build
      databaseAvailable.value = false
      return undefined
    }
  }

  /** One entry from the database, including its downloads */
  async function getItem(id: string): Promise<(DatabaseSearchRow & { distributions: DatabaseDistribution[] }) | undefined> {
    if (databaseAvailable.value === false) {
      return undefined
    }
    try {
      const result = await $fetch<DatabaseSearchRow & { distributions: DatabaseDistribution[] }>('/api/catalogue/item', {
        query: { id }
      })
      databaseAvailable.value = true
      return result
    } catch {
      return undefined
    }
  }

  /** Counts per theme, organisation and type (home page, /organisations) */
  async function stats(openOnly = false): Promise<CatalogueStats | undefined> {
    if (databaseAvailable.value === false) {
      return undefined
    }
    try {
      const result = await $fetch<CatalogueStats>('/api/catalogue/stats', { query: { openOnly } })
      databaseAvailable.value = true
      return result
    } catch {
      databaseAvailable.value = false
      return undefined
    }
  }

  return {
    databaseAvailable,
    search,
    getItem,
    stats,
    toCatalogItem
  }
}
