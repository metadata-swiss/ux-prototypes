import type { CatalogItem } from '~/types/catalog'

// The entry a sub-resource page belongs to (team workshop, November 2026: distribution, data structure, codes,
// mapping relations and channels each get an "embedded subpage" of the entry, `/catalogue/<id>/…`).
// Same rules as the detail page: curated entries from app/data/, imported records from the database (decision E9),
// unpublished entries only for the own organisation (FR-28), editor changes only after mounting.
export async function useSubresourceEntry(notFoundMessage = 'Page not found') {
  const route = useRoute()
  const id = String(route.params.id)
  const { getItem } = useCatalog()
  const { getItem: getDatabaseItem, toCatalogItem } = useCatalogueDatabase()
  const { isOwnOrganisation } = usePrototype()
  const { withEdits } = useEntryEdits()

  // Registered before the first await, so that the hook belongs to the page
  const isMounted = ref(false)
  onMounted(() => {
    isMounted.value = true
  })

  const mockItem = getItem(id)
  const baseItem: CatalogItem | undefined = mockItem ?? await getDatabaseItem(id).then(row => row ? toCatalogItem(row) : undefined)
  if (!baseItem || (baseItem.publicationStatus !== 'published' && !isOwnOrganisation(baseItem.publisherId))) {
    throw createError({ statusCode: 404, statusMessage: notFoundMessage })
  }

  const item = computed(() => isMounted.value ? withEdits(baseItem) : baseItem)

  return { item, baseItem, mockItem, isMounted }
}
