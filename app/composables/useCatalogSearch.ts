import type { CatalogItem, Format } from '~/types/catalog'
import type { AccessGroup } from '~/data/vocabularies'
import { accessGroups, adminLevels, conceptKinds, qualityRatings, registrationStatuses, resourceTypes } from '~/data/vocabularies'
import type { DatabaseSearchResult } from '~/composables/useCatalogueDatabase'
import { normalizeFormat, normalizeSpatial } from '~/utils/catalogue-facets'
import { interpretQuery } from '~/utils/semantic'
import type { SearchTerm } from '~/utils/search'

// State and results of the catalogue search (prototype A). Everything lives in the URL so that
// test situations can be opened directly, e.g. /search?q=municipality&type=dataset,concept&org=fso

export type FacetKey = 'type' | 'access' | 'theme' | 'org' | 'level' | 'format' | 'space' | 'status' | 'kind' | 'quality'

export interface FacetOption {
  value: string
  label: string
  icon?: string
  /** Colour of the icon in the filter menu (quality levels: traffic-light colours) */
  iconClass?: string
  description?: string
  /** Number of results if this option were selected (other facets applied) */
  count: number
  /** Number of results for the search text and the view only – keeps the order stable */
  total?: number
}

export const FACET_KEYS: FacetKey[] = ['type', 'org', 'theme', 'status', 'kind', 'access', 'format', 'space', 'level', 'quality']

export const facetLabels: Record<FacetKey, string> = {
  type: 'Type',
  access: 'Access',
  theme: 'Theme',
  org: 'Organisation',
  level: 'Administrative level',
  format: 'Format',
  space: 'Area covered',
  status: 'Registration status',
  kind: 'Kind of standard',
  quality: 'Metadata quality'
}

/** Formats that appear in the mock data, in a stable order */
const FORMAT_ORDER: Format[] = ['CSV', 'JSON', 'XLSX', 'XML', 'GeoJSON', 'SHP', 'GeoPackage', 'PDF', 'RDF', 'PX', 'GTFS', 'Parquet', 'HTML', 'API']

const PAGE_SIZE = 10

export function useCatalogSearch() {
  const route = useRoute()
  const router = useRouter()
  const { catalog, themes, organizations, getTheme, getOrganization, getAccessGroup, hasBrokenLink, getQualityRating } = useCatalog()
  const { isOpenDataView } = useCatalogueView()
  const { isAiMode } = useSearchMode()
  const { search: searchDatabase, toCatalogItem } = useCatalogueDatabase()

  function queryValue(key: string) {
    const value = route.query[key]
    return typeof value === 'string' ? value : undefined
  }

  function queryList(key: string) {
    return (queryValue(key) ?? '').split(',').filter(Boolean)
  }

  function updateQuery(changes: Record<string, string | undefined>) {
    router.replace({ query: { ...route.query, ...changes } })
  }

  // --- search text ------------------------------------------------------------------------------
  const activeQuery = computed(() => (queryValue('q') ?? '').trim())

  /** AI mode: how the question was understood (topics, related words, hints); undefined in the keyword search */
  const interpretation = computed(() => isAiMode.value && activeQuery.value ? interpretQuery(activeQuery.value) : undefined)

  /** Search terms; in AI mode the meaningful words of the question plus the related words of its topics */
  const terms = computed<SearchTerm[]>(() => {
    const meaning = interpretation.value
    if (!meaning) {
      return parseQuery(activeQuery.value)
    }
    return [
      ...parseQuery(meaning.words.join(' ')),
      ...meaning.related.map(word => ({ term: word, alternatives: [word], related: true }))
    ]
  })

  function setQuery(value: string) {
    const q = value.trim()
    if (q !== activeQuery.value) {
      updateQuery({ q: q || undefined, page: undefined, sort: undefined })
    }
  }

  // --- filters ----------------------------------------------------------------------------------
  const filters = computed<Record<FacetKey, string[]>>(() => ({
    // Resource types: the four item types plus data models and mapping tables (app/utils/resourceType.ts)
    type: queryList('type').filter(isResourceType),
    access: queryList('access').filter(value => value in accessGroups),
    theme: queryList('theme').filter(value => getTheme(value)),
    org: queryList('org').filter(value => getOrganization(value)),
    level: queryList('level').filter(value => value in adminLevels),
    format: [...new Set(queryList('format').map(normalizeFormat).filter(Boolean))],
    space: [...new Set(queryList('space').map(normalizeSpatial).filter(Boolean))],
    status: queryList('status').filter(value => value in registrationStatuses),
    kind: queryList('kind').filter(value => value in conceptKinds),
    // Metadata quality in three levels (wish of the client, 9 December 2026)
    quality: queryList('quality').filter(value => qualityRatings.some(rating => rating.value === value))
  }))

  // Only entries whose downloads work (USER-RESEARCH finding 6: fewer than half of the download links worked)
  const workingLinksOnly = computed({
    get: () => queryValue('links') === 'working',
    set: value => updateQuery({ links: value ? 'working' : undefined, page: undefined })
  })

  const activeFilterCount = computed(() => FACET_KEYS.reduce((sum, key) => sum + filters.value[key].length, 0)
    + (workingLinksOnly.value ? 1 : 0))

  function setFilter(key: FacetKey, values: string[]) {
    updateQuery({ [key]: values.length ? values.join(',') : undefined, page: undefined })
  }

  function removeFilter(key: FacetKey, value: string) {
    setFilter(key, filters.value[key].filter(v => v !== value))
  }

  function clearFilters() {
    updateQuery({
      type: undefined,
      access: undefined,
      theme: undefined,
      org: undefined,
      level: undefined,
      format: undefined,
      space: undefined,
      status: undefined,
      kind: undefined,
      quality: undefined,
      from: undefined,
      to: undefined,
      links: undefined,
      page: undefined
    })
  }

  function filterLabel(key: FacetKey, value: string) {
    if (key === 'type') {
      return resourceTypes[value as keyof typeof resourceTypes]?.labelPlural ?? value
    }
    if (key === 'access') {
      return accessGroups[value as AccessGroup].label
    }
    if (key === 'theme') {
      return getTheme(value)?.label ?? value
    }
    if (key === 'level') {
      return adminLevels[value as keyof typeof adminLevels].label
    }
    if (key === 'format' || key === 'space') {
      return value
    }
    if (key === 'status') {
      return registrationStatuses[value as keyof typeof registrationStatuses]?.label ?? value
    }
    if (key === 'kind') {
      return conceptKinds[value as keyof typeof conceptKinds]?.label ?? value
    }
    if (key === 'quality') {
      // "Quality: Poor" in the chips – "Poor" alone would not say what is poor
      return `Quality: ${qualityRatings.find(rating => rating.value === value)?.label ?? value}`
    }
    return getOrganization(value)?.name ?? value
  }

  function matchesFacet(item: CatalogItem, key: FacetKey, values: string[]) {
    if (!values.length) {
      return true
    }
    if (key === 'type') {
      return values.includes(getResourceType(item))
    }
    if (key === 'access') {
      return values.includes(getAccessGroup(item))
    }
    if (key === 'theme') {
      return item.themeIds.some(id => values.includes(id))
    }
    if (key === 'level') {
      return values.includes(getOrganization(item.publisherId)?.level ?? '')
    }
    if (key === 'format') {
      return item.distributions.some(distribution => values.includes(normalizeFormat(distribution.format)))
    }
    if (key === 'space') {
      return values.includes(normalizeSpatial(item.spatial))
    }
    if (key === 'status') {
      return values.includes(item.registrationStatus ?? '')
    }
    if (key === 'kind') {
      return values.includes(item.conceptKind ?? '')
    }
    if (key === 'quality') {
      return values.includes(getQualityRating(item.qualityScore).value)
    }
    return values.includes(item.publisherId)
  }

  // --- time range (FR-02: filter by space and time) ---------------------------------------------
  const fromYear = computed(() => {
    const value = Number(queryValue('from'))
    return Number.isFinite(value) && value > 1900 ? value : undefined
  })

  const toYear = computed(() => {
    const value = Number(queryValue('to'))
    return Number.isFinite(value) && value > 1900 ? value : undefined
  })

  function setTimeRange(from?: number, to?: number) {
    updateQuery({
      from: from ? String(from) : undefined,
      to: to ? String(to) : undefined,
      page: undefined
    })
  }

  /** Years that appear in the temporal coverage of the mock data */
  const availableYears = computed(() => {
    const years = new Set<number>()
    catalog.forEach((item) => {
      if (!item.temporal) {
        return
      }
      const start = Number(item.temporal.start.slice(0, 4))
      const end = Number((item.temporal.end ?? new Date().toISOString()).slice(0, 4))
      for (let year = start; year <= end; year++) {
        years.add(year)
      }
    })
    return [...years].sort((a, b) => a - b)
  })

  function matchesTime(item: CatalogItem) {
    if (!fromYear.value && !toYear.value) {
      return true
    }
    if (!item.temporal) {
      return false
    }
    const start = Number(item.temporal.start.slice(0, 4))
    const end = Number((item.temporal.end ?? new Date().toISOString()).slice(0, 4))
    return (!fromYear.value || end >= fromYear.value) && (!toYear.value || start <= toYear.value)
  }

  // --- fallback: in-memory search over the mock data ---------------------------------------------
  // opendata.swiss is a filtered view of the same catalogue: open data only
  const published = computed(() => catalog.filter(item =>
    item.publicationStatus === 'published' && (!isOpenDataView.value || item.isOpenData)
  ))

  const searchHits = computed(() => searchCatalog(published.value, terms.value, { getOrganization, getTheme }, { matchAny: Boolean(interpretation.value) }))

  const hits = computed(() => searchHits.value.filter(hit =>
    FACET_KEYS.every(key => matchesFacet(hit.item, key, filters.value[key]))
    && matchesTime(hit.item)
    && (!workingLinksOnly.value || !hasBrokenLink(hit.item))
  ))

  /** Results if `values` were the selection in facet `key`, with all other facets applied */
  function countFor(key: FacetKey, values: string[]) {
    return searchHits.value.filter(hit =>
      FACET_KEYS.every(k => matchesFacet(hit.item, k, k === key ? values : filters.value[k]))
      && matchesTime(hit.item)
    ).length
  }

  /**
   * Whether an option belongs to the current search at all, ignoring the facet filters.
   * Options that only lose their results because of another filter stay in the list (disabled),
   * so that selecting a filter never makes the other filters disappear.
   */
  function isAvailable(key: FacetKey, value: string) {
    return filters.value[key].includes(value)
      || searchHits.value.some(hit => matchesFacet(hit.item, key, [value]))
  }

  /** Results for the search text only, ignoring all facet filters – keeps the option order stable */
  function totalFor(key: FacetKey, value: string) {
    return searchHits.value.filter(hit => matchesFacet(hit.item, key, [value])).length
  }

  /**
   * Most frequent options first, then alphabetically. The order uses the counts without the facet
   * filters, so that selecting an option never moves it or the other options.
   */
  function sortOptions(options: FacetOption[]) {
    return options.sort((a, b) =>
      (b.total ?? b.count) - (a.total ?? a.count)
      || a.label.localeCompare(b.label, 'en')
    )
  }

  /** Facet counts from the database, keyed by facet */
  function databaseCounts(key: FacetKey): Map<string, number> | undefined {
    const result = databaseResult.value
    if (!result) {
      return undefined
    }
    return new Map(result.facets[key].map(entry => [entry.value, entry.count]))
  }

  /** Values that occur for the search text and the view, ignoring the facet filters */
  function databaseOptions(key: FacetKey): Map<string, number> | undefined {
    const result = databaseResult.value
    if (!result) {
      return undefined
    }
    return new Map(result.options[key].map(entry => [entry.value, entry.count]))
  }

  const facets = computed<Record<FacetKey, FacetOption[]>>(() => {
    const dbType = databaseCounts('type')
    const dbAccess = databaseCounts('access')
    const dbTheme = databaseCounts('theme')
    const dbOrg = databaseCounts('org')
    const dbLevel = databaseCounts('level')
    const dbFormat = databaseCounts('format')
    const dbSpace = databaseCounts('space')
    const dbStatus = databaseCounts('status')
    const dbKind = databaseCounts('kind')
    const dbQuality = databaseCounts('quality')

    const dbTypeOptions = databaseOptions('type')
    const dbThemeOptions = databaseOptions('theme')
    const dbOrgOptions = databaseOptions('org')
    const dbFormatOptions = databaseOptions('format')
    const dbSpaceOptions = databaseOptions('space')
    const dbStatusOptions = databaseOptions('status')
    const dbKindOptions = databaseOptions('kind')

    /** Options that belong to the search text and the view, ignoring the facet filters */
    function available(key: FacetKey, value: string, fromDatabase?: Map<string, number>) {
      if (fromDatabase) {
        return fromDatabase.has(value) || filters.value[key].includes(value)
      }
      return isAvailable(key, value)
    }

    return {
    // Types without results are hidden (e.g. public services in the opendata.swiss view)
      type: RESOURCE_TYPE_ORDER
        .map(type => ({
          value: type,
          label: resourceTypes[type].labelPlural ?? resourceTypes[type].label,
          icon: resourceTypes[type].icon,
          count: dbType ? (dbType.get(type) ?? 0) : countFor('type', [type]),
          total: dbTypeOptions ? (dbTypeOptions.get(type) ?? 0) : totalFor('type', type)
        }))
        .filter(option => available('type', option.value, dbTypeOptions)),
      access: (Object.keys(accessGroups) as AccessGroup[]).map(group => ({
        value: group,
        label: accessGroups[group].label,
        icon: accessGroups[group].icon,
        description: accessGroups[group].description,
        count: dbAccess ? (dbAccess.get(group) ?? 0) : countFor('access', [group])
      })),
      theme: sortOptions(themes
        .filter(theme => available('theme', theme.id, dbThemeOptions))
        .map(theme => ({
          value: theme.id,
          label: theme.label,
          icon: theme.icon,
          count: dbTheme ? (dbTheme.get(theme.id) ?? 0) : countFor('theme', [theme.id]),
          total: dbThemeOptions ? (dbThemeOptions.get(theme.id) ?? 0) : totalFor('theme', theme.id)
        }))),
      org: sortOptions(organizations
        .filter(org => available('org', org.id, dbOrgOptions))
        .map(org => ({
          value: org.id,
          label: org.name,
          count: dbOrg ? (dbOrg.get(org.id) ?? 0) : countFor('org', [org.id]),
          total: dbOrgOptions ? (dbOrgOptions.get(org.id) ?? 0) : totalFor('org', org.id)
        }))),
      level: (Object.keys(adminLevels) as (keyof typeof adminLevels)[]).map(level => ({
        value: level,
        label: adminLevels[level].label,
        count: dbLevel ? (dbLevel.get(level) ?? 0) : countFor('level', [level])
      })),
      format: dbFormat
        ? sortOptions([...(dbFormatOptions ?? dbFormat)].map(([value, total]) => ({
            value,
            label: value,
            count: dbFormat.get(value) ?? 0,
            total
          })))
        : sortOptions(FORMAT_ORDER
            .map((format) => {
              const value = normalizeFormat(format)
              return { value, label: value, count: countFor('format', [value]), total: totalFor('format', value) }
            })
            .filter(option => available('format', option.value))),
      space: sortOptions(dbSpace
        ? [...(dbSpaceOptions ?? dbSpace)].map(([value, total]) => ({
            value,
            label: value,
            count: dbSpace.get(value) ?? 0,
            total
          }))
        : [...new Set(catalog.map(item => normalizeSpatial(item.spatial)))]
            .filter(space => available('space', space))
            .map(space => ({
              value: space,
              label: space,
              count: countFor('space', [space]),
              total: totalFor('space', space)
            }))),
      // Registration status and kind of standard: in the order of the vocabulary (maturity, kind)
      status: (Object.keys(registrationStatuses) as (keyof typeof registrationStatuses)[])
        .filter(status => available('status', status, dbStatusOptions))
        .map(status => ({
          value: status,
          label: registrationStatuses[status].label,
          description: registrationStatuses[status].description,
          count: dbStatus ? (dbStatus.get(status) ?? 0) : countFor('status', [status])
        })),
      // Data models and mapping tables are resource types (tabs) of their own, not kinds of standard
      kind: (Object.keys(conceptKinds) as (keyof typeof conceptKinds)[])
        .filter(kind => kind !== 'datastructure' && kind !== 'mapping')
        .filter(kind => available('kind', kind, dbKindOptions))
        .map(kind => ({
          value: kind,
          label: conceptKinds[kind].label,
          count: dbKind ? (dbKind.get(kind) ?? 0) : countFor('kind', [kind])
        })),
      // Metadata quality: always the three levels, from good to poor (traffic-light order)
      quality: qualityRatings.map(rating => ({
        value: rating.value,
        label: rating.label,
        icon: rating.icon,
        // Also on the highlighted option: Nuxt UI turns the icon of the highlighted option dark (text-default)
        iconClass: {
          success: 'text-success group-data-highlighted:not-group-data-disabled:text-success',
          warning: 'text-warning group-data-highlighted:not-group-data-disabled:text-warning',
          error: 'text-error group-data-highlighted:not-group-data-disabled:text-error'
        }[rating.color],
        description: rating.meaning,
        count: dbQuality ? (dbQuality.get(rating.value) ?? 0) : countFor('quality', [rating.value])
      }))
    }
  })

  // --- sorting and paging -----------------------------------------------------------------------
  const sortItems = computed(() => [
    ...(terms.value.length ? [{ label: 'Relevance', value: 'relevance' }] : []),
    { label: 'Most viewed', value: 'popular' },
    { label: 'Recently updated', value: 'updated' },
    { label: 'Title A–Z', value: 'title' }
  ])

  const defaultSort = computed(() => terms.value.length ? 'relevance' : 'popular')

  const sort = computed({
    get: () => {
      const value = queryValue('sort')
      return value && sortItems.value.some(item => item.value === value) ? value : defaultSort.value
    },
    set: value => updateQuery({ sort: value === defaultSort.value ? undefined : value, page: undefined })
  })

  const fallbackResults = computed(() => [...hits.value]
    .sort((a, b) => {
      if (sort.value === 'relevance') {
        return b.score - a.score || b.item.views - a.item.views
      }
      if (sort.value === 'updated') {
        return b.item.modified.localeCompare(a.item.modified)
      }
      if (sort.value === 'title') {
        return a.item.title.localeCompare(b.item.title, 'en')
      }
      return b.item.views - a.item.views
    })
    .map(hit => hit.item)
  )

  // --- results ----------------------------------------------------------------------------------
  // Two data sources (decision E9 in context/APPROACH.md):
  //   1. the SQLite database via /api/catalogue/search (all entries, including real opendata.swiss data)
  //   2. the in-memory mock data in app/data/ (fallback for the static build)
  const page = computed({
    get: () => Math.max(1, Number(queryValue('page') ?? 1) || 1),
    set: value => updateQuery({ page: value === 1 ? undefined : String(value) })
  })

  const databaseParams = computed(() => ({
    q: activeQuery.value || undefined,
    type: filters.value.type.join(',') || undefined,
    access: filters.value.access.join(',') || undefined,
    theme: filters.value.theme.join(',') || undefined,
    org: filters.value.org.join(',') || undefined,
    level: filters.value.level.join(',') || undefined,
    format: filters.value.format.join(',') || undefined,
    space: filters.value.space.join(',') || undefined,
    status: filters.value.status.join(',') || undefined,
    kind: filters.value.kind.join(',') || undefined,
    quality: filters.value.quality.join(',') || undefined,
    from: fromYear.value,
    to: toYear.value,
    sort: sort.value,
    page: page.value,
    pageSize: PAGE_SIZE,
    openOnly: isOpenDataView.value || undefined,
    links: workingLinksOnly.value ? 'working' : undefined,
    mode: isAiMode.value ? 'ai' : undefined
  }))

  // useAsyncData keeps the result in the payload, so the first render already shows the database
  // results (server-side) and later changes are fetched on the client.
  const { data: databaseResult, refresh: reload } = useAsyncData<DatabaseSearchResult | undefined>(
    'catalogue-search',
    () => searchDatabase(databaseParams.value),
    {
      watch: [databaseParams],
      default: () => undefined
    }
  )

  const usingDatabase = computed(() => Boolean(databaseResult.value))

  /** Results of the current page: from the database when available, otherwise from the mock data */
  const results = computed<CatalogItem[]>(() => {
    const result = databaseResult.value
    if (result) {
      return result.rows.map(toCatalogItem)
    }
    return fallbackResults.value
  })

  /** Total number of matches (database) or of all fallback results */
  const total = computed(() => databaseResult.value?.total ?? fallbackResults.value.length)

  // The database already returns only the current page
  const pageResults = computed(() => databaseResult.value
    ? results.value
    : results.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))

  return {
    PAGE_SIZE,
    activeQuery,
    terms,
    interpretation,
    isAiMode,
    setQuery,
    filters,
    activeFilterCount,
    setFilter,
    removeFilter,
    clearFilters,
    filterLabel,
    facets,
    sortItems,
    sort,
    fromYear,
    toYear,
    setTimeRange,
    availableYears,
    workingLinksOnly,
    page,
    results,
    total,
    pageResults,
    usingDatabase,
    reload
  }
}
