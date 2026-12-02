// Which part of the catalogue is searched: the whole catalogue or open data only.
// "Open data only" is a filter of metadata.swiss, not a site of its own: one brand, one logo (project owner,
// 30 November 2026; before, opendata.swiss was shown as a separate view, see context/CONTEXT.md §2).
// The choice is kept in a cookie so that it is already known during server rendering.

export type CatalogueView = 'metadata' | 'opendata'

interface ViewDefinition {
  label: string
  description: string
  icon: string
  home: string
}

export const catalogueViews: Record<CatalogueView, ViewDefinition> = {
  metadata: {
    label: 'Whole catalogue',
    description: 'Datasets, APIs, code lists, public services, series and showcases – open or not.',
    icon: 'i-lucide-database-zap',
    home: '/'
  },
  opendata: {
    label: 'Open data only',
    description: 'Only the part of the catalogue that is published as Open Government Data.',
    icon: 'i-lucide-lock-open',
    home: '/'
  }
}

export function useCatalogueView() {
  const viewCookie = useCookie<CatalogueView>('md-view', { default: () => 'metadata', sameSite: 'lax' })
  // Unknown values (e.g. an outdated cookie) fall back to the full catalogue
  const view = useState<CatalogueView>('md-view', () => viewCookie.value in catalogueViews ? viewCookie.value : 'metadata')

  const viewDefinition = computed(() => catalogueViews[view.value])
  const isOpenDataView = computed(() => view.value === 'opendata')

  function setView(newView: CatalogueView) {
    view.value = newView
    viewCookie.value = newView
  }

  /** True if an entry is part of the current view (opendata.swiss shows open data only) */
  function isVisible(item: { isOpenData: boolean }) {
    return !isOpenDataView.value || item.isOpenData
  }

  return {
    view,
    viewDefinition,
    isOpenDataView,
    setView,
    isVisible
  }
}
