<script setup lang="ts">
// Prototype A · Find, step 5: home page with search field, task-oriented entry points (FR-04),
// showcases, selected open datasets and recently updated entries (see specs/PROTOTYPE_A_FIND.md)
definePageMeta({ layout: 'portal' })

const { catalog, getFeaturedDatasets } = useCatalog()
const { isOpenDataView } = useCatalogueView()
const { stats, toCatalogItem } = useCatalogueDatabase()
const { published: publishedShowcases } = useShowcases()

// Showcases on the home page (showcases-homepage.html, UX brief: opendata.swiss entry point "inspiration")
const featuredShowcases = computed(() => [...publishedShowcases.value]
  .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || b.views - a.views)
  .slice(0, 3))

// "Selected open datasets" (team workshop, November 2026): an editorial choice in app/data/featuredDatasets.ts.
// All of them are open data, so they are the same in both catalogue views
const featuredDatasets = getFeaturedDatasets()

// Counts come from the database when it is available (includes imported opendata.swiss records)
const { data: databaseStats } = useAsyncData(
  'home-stats',
  () => stats(isOpenDataView.value),
  { watch: [isOpenDataView], default: () => undefined }
)

// opendata.swiss is a filtered view: open data only
const published = computed(() => catalog.filter(item =>
  item.publicationStatus === 'published' && (!isOpenDataView.value || item.isOpenData)
))
const count = (filter: (item: (typeof catalog)[number]) => boolean) => published.value.filter(filter).length

/** Count per type from the database, or from the mock data as fallback */
function countType(type: string) {
  if (databaseStats.value) {
    return databaseStats.value.byType.find(item => item.value === type)?.count ?? 0
  }
  return count(item => item.type === type)
}

/** Number of openly usable datasets, independent of the current catalogue view */
function countOpenDatasets() {
  if (databaseStats.value) {
    return databaseStats.value.openDataByType.find(item => item.value === 'dataset')?.count ?? 0
  }
  return count(item => item.type === 'dataset' && item.isOpenData)
}

/** Number of organisations that publish entries */
const organisationCount = computed(() => databaseStats.value?.organisations
  ?? new Set(published.value.map(item => item.publisherId)).size)

// --- search -------------------------------------------------------------------------------------
const searchText = ref('')

function search(value: string) {
  const q = value.trim()
  navigateTo(q ? { path: '/search', query: { q } } : '/search')
}

const exampleSearches = ['charging stations', 'municipality numbers', 'PLZ', 'company API']

// --- task-oriented entry points (FR-04) ---------------------------------------------------------
const tasks = computed(() => [
  {
    title: 'Download data',
    description: `${formatNumber(countOpenDatasets())} open datasets that you can download and reuse.`,
    icon: 'i-lucide-download',
    to: '/search?type=dataset&access=open'
  },
  {
    title: 'Find APIs',
    description: `${formatNumber(countType('dataservice'))} APIs to retrieve data automatically in your own software.`,
    icon: 'i-lucide-plug',
    to: '/search?type=dataservice'
  },
  {
    title: 'Find standards and code lists',
    description: `${formatNumber(countType('concept'))} code lists, classifications and data structures to reuse.`,
    icon: 'i-lucide-list-tree',
    to: '/search?type=concept'
  },
  {
    title: 'Publish data',
    description: 'For administrative units: describe your data once and publish it, also as open data.',
    icon: 'i-lucide-upload',
    to: '/publish'
  }
])

// --- recently updated --------------------------------------------------------------------------

// "Recently updated" comes from the database when available (includes imported records)
const recentlyUpdated = computed(() => {
  const recent = databaseStats.value?.recent
  if (recent?.length) {
    return recent.map(toCatalogItem)
  }
  return [...published.value]
    .sort((a, b) => b.modified.localeCompare(a.modified) || b.views - a.views)
    .slice(0, 3)
})

// Spacing of the sections comes from app.config.ts (design system "section"); bands get the light background
const sectionUi = {}
const bandUi = { root: 'bg-(--ui-bg-band)' }

// Right column of the hero: the catalogue in figures, each a link to the matching search
const figures = computed(() => [
  { label: 'Datasets', value: countType('dataset'), icon: 'i-lucide-database', to: '/search?type=dataset' },
  { label: 'APIs', value: countType('dataservice'), icon: 'i-lucide-plug', to: '/search?type=dataservice' },
  { label: 'Code lists and standards', value: countType('concept'), icon: 'i-lucide-list-tree', to: '/search?type=concept' },
  { label: 'Public services', value: countType('publicservice'), icon: 'i-lucide-landmark', to: '/search?type=publicservice' },
  { label: 'Organisations', value: organisationCount.value, icon: 'i-lucide-building-2', to: '/organisations' }
].filter(figure => figure.value > 0))
</script>

<template>
  <div>
    <UPageHero
      title="Find and understand data from the Swiss administration"
      :description="`Datasets, APIs, code lists and public services from ${formatNumber(organisationCount)} organisations of the Confederation, cantons and municipalities in one place.`"
      orientation="horizontal"
    >
      <template #links>
        <div class="flex w-full max-w-2xl flex-col gap-3">
          <CatalogSearchField
            v-model="searchText"
            submit-button
            @submit="search"
          />

          <div class="flex flex-wrap items-center gap-x-1 gap-y-1 text-sm text-muted">
            <span class="me-1">Try:</span>
            <UButton
              v-for="example in exampleSearches"
              :key="example"
              :label="example"
              :to="{ path: '/search', query: { q: example } }"
              color="neutral"
              variant="soft"
              size="xs"
            />
          </div>
        </div>
      </template>

      <!-- Right column of the hero (an image in the design system): the catalogue in figures -->
      <UCard :ui="{ body: 'p-0 sm:p-0' }">
        <template #header>
          <h2 class="font-bold text-highlighted">
            The catalogue in figures
          </h2>
        </template>
        <ul class="divide-y divide-default">
          <li v-for="figure in figures" :key="figure.label">
            <ULink
              :to="figure.to"
              raw
              class="group/card flex items-center gap-3 px-4 py-3 transition-colors hover:bg-elevated/60 sm:px-6"
            >
              <UIcon :name="figure.icon" class="size-5 shrink-0 text-muted" />
              <span class="flex-1 text-toned">{{ figure.label }}</span>
              <span class="font-bold text-highlighted tabular-nums">{{ formatNumber(figure.value) }}</span>
              <UIcon name="i-lucide-arrow-right" class="size-4 shrink-0 text-primary" />
            </ULink>
          </li>
        </ul>
      </UCard>
    </UPageHero>

    <!-- Sections alternate between white and a light band, as on the homepage of the design system -->
    <UPageSection title="What do you want to do?" :ui="bandUi">
      <UPageGrid class="lg:grid-cols-4">
        <UPageCard
          v-for="task in tasks"
          :key="task.title"
          :title="task.title"
          :description="task.description"
          :icon="task.icon"
          :to="task.to"
          :ui="{ container: 'h-full', footer: 'mt-auto pt-4 w-full flex' }"
        >
          <template #footer>
            <CardArrow />
          </template>
        </UPageCard>
      </UPageGrid>
    </UPageSection>

    <UPageSection
      title="What others built with the data"
      description="Applications, visualisations and stories that reuse data from the catalogue."
      :links="[{ label: 'All showcases', to: '/showcases', trailingIcon: 'i-lucide-arrow-right', color: 'neutral', variant: 'outline' }]"
      :ui="sectionUi"
    >
      <UPageGrid class="lg:grid-cols-3">
        <ShowcaseCard v-for="showcase in featuredShowcases" :key="showcase.id" :showcase="showcase" />
      </UPageGrid>
    </UPageSection>

    <UPageSection
      title="Selected open datasets"
      description="Chosen by the metadata.swiss team: open data that you can download and reuse right away."
      :links="[{ label: 'All open datasets', to: '/search?type=dataset&access=open', trailingIcon: 'i-lucide-arrow-right', color: 'neutral', variant: 'outline' }]"
      :ui="bandUi"
    >
      <UPageGrid class="lg:grid-cols-3">
        <CatalogFeaturedCard
          v-for="entry in featuredDatasets"
          :key="entry.item.id"
          :item="entry.item"
          :teaser="entry.teaser"
        />
      </UPageGrid>
    </UPageSection>

    <UPageSection
      title="Recently updated"
      :links="[{ label: 'Show all by update date', to: '/search?sort=updated', trailingIcon: 'i-lucide-arrow-right', color: 'neutral', variant: 'outline' }]"
      :ui="sectionUi"
    >
      <div class="flex flex-col gap-4">
        <CatalogResultCard v-for="item in recentlyUpdated" :key="item.id" :item="item" />
      </div>
    </UPageSection>
  </div>
</template>
