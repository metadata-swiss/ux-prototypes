<script setup lang="ts">
import type { Showcase } from '~/types/catalog'
import { showcaseAuthorTypes, showcaseContentTypes } from '~/data/vocabularies'

// Showcases: applications, visualisations and stories built with catalogue data (FR-25).
// Reference: context/sources/Layouts/showcase/showcases-homepage.html (search, quick filters, popular,
// "in focus") and showcase–overview.html (filters for category, type and author, sorting, pagination,
// "why list your reuse").
definePageMeta({ layout: 'portal' })

useSeoMeta({ title: 'Showcases', description: 'Applications, visualisations and stories built with data from metadata.swiss.' })

const route = useRoute()
const router = useRouter()
const { themes } = useCatalog()
const { published } = useShowcases()

// --- filters, kept in the URL so that a filtered list can be shared ------------------------------
function queryRef(key: string, fallback = '') {
  return computed({
    get: () => typeof route.query[key] === 'string' ? route.query[key] as string : fallback,
    set: (value: string) => router.replace({ query: { ...route.query, [key]: value && value !== fallback ? value : undefined, page: undefined } })
  })
}

const search = queryRef('q')
const type = queryRef('type', 'all')
const theme = queryRef('theme', 'all')
const author = queryRef('author', 'all')
const sort = queryRef('sort', 'newest')
const page = computed({
  get: () => Number(route.query.page) || 1,
  set: (value: number) => router.replace({ query: { ...route.query, page: value > 1 ? String(value) : undefined } })
})

const PAGE_SIZE = 9

const usedThemes = computed(() => themes.filter(entry => published.value.some(showcase => showcase.themeIds.includes(entry.id))))
const themeOptions = computed(() => [{ label: 'All themes', value: 'all' }, ...usedThemes.value.map(entry => ({ label: entry.label, value: entry.id }))])
const authorOptions = [{ label: 'All authors', value: 'all' }, ...Object.entries(showcaseAuthorTypes).map(([value, entry]) => ({ label: entry.label, value }))]
const sortOptions = [
  { label: 'Newest first', value: 'newest' },
  { label: 'Oldest first', value: 'oldest' },
  { label: 'Most viewed', value: 'views' }
]

function matches(showcase: Showcase, text: string) {
  const haystack = [showcase.title, showcase.subtitle, showcase.authorName, ...showcase.keywords].join(' ').toLowerCase()
  return text.toLowerCase().split(/\s+/).filter(Boolean).every(word => haystack.includes(word))
}

const filtered = computed(() => published.value
  .filter(showcase => (type.value === 'all' || showcase.contentType === type.value)
    && (theme.value === 'all' || showcase.themeIds.includes(theme.value))
    && (author.value === 'all' || showcase.authorType === author.value)
    && (!search.value.trim() || matches(showcase, search.value)))
  .sort((a, b) => {
    if (sort.value === 'views') {
      return b.views - a.views
    }
    return sort.value === 'oldest' ? a.published.localeCompare(b.published) : b.published.localeCompare(a.published)
  }))

const visible = computed(() => filtered.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))
const isFiltered = computed(() => Boolean(search.value.trim()) || type.value !== 'all' || theme.value !== 'all' || author.value !== 'all')

// Sections of the showcase home page, only shown without filters
const popular = computed(() => [...published.value].sort((a, b) => b.views - a.views).slice(0, 4))
const featured = computed(() => published.value.filter(showcase => showcase.featured).slice(0, 3))

const usedItems = computed(() => new Set(published.value.flatMap(showcase => showcase.itemIds)).size)
const organisations = computed(() => new Set(published.value.filter(showcase => showcase.authorType === 'organisation').map(showcase => showcase.authorName)).size)

function resetFilters() {
  router.replace({ query: {} })
}
</script>

<template>
  <UContainer class="pb-16">
    <UPageHeader
      title="Showcases"
      description="Applications, visualisations and stories that show how data from metadata.swiss is reused."
      :links="[{ label: 'Submit a showcase', icon: 'i-lucide-plus', to: '/showcases/submit', color: 'primary', variant: 'solid' }]"
    >
      <template #headline>
        <span class="inline-flex items-center gap-0.5">
          What is a showcase?
          <CatalogTermHelp term="showcase" />
        </span>
      </template>
    </UPageHeader>

    <div class="flex flex-wrap items-center gap-x-6 gap-y-2 py-6 text-sm text-muted">
      <span class="flex items-center gap-1.5">
        <UIcon name="i-lucide-gallery-vertical-end" class="size-4" />
        {{ formatNumber(published.length) }} showcases
      </span>
      <span class="flex items-center gap-1.5">
        <UIcon name="i-lucide-database" class="size-4" />
        {{ formatNumber(usedItems) }} datasets used
      </span>
      <span class="flex items-center gap-1.5">
        <UIcon name="i-lucide-building-2" class="size-4" />
        {{ formatNumber(organisations) }} organisations
      </span>
    </div>

    <div class="flex flex-col gap-3">
      <UInput
        v-model="search"
        icon="i-lucide-search"
        placeholder="Search showcases by title, keyword or author"
        size="lg"
        class="w-full"
        aria-label="Search showcases"
      />
      <div class="flex flex-wrap gap-2" role="group" aria-label="Type of content">
        <UButton
          label="All types"
          :color="type === 'all' ? 'primary' : 'neutral'"
          :variant="type === 'all' ? 'soft' : 'outline'"
          size="sm"
          :aria-pressed="type === 'all'"
          @click="type = 'all'"
        />
        <UButton
          v-for="(entry, value) in showcaseContentTypes"
          :key="value"
          :label="entry.label"
          :icon="entry.icon"
          :color="type === value ? 'primary' : 'neutral'"
          :variant="type === value ? 'soft' : 'outline'"
          size="sm"
          :aria-pressed="type === value"
          @click="type = value"
        />
      </div>
      <div class="grid gap-3 sm:grid-cols-3">
        <USelect
          v-model="theme"
          :items="themeOptions"
          icon="i-lucide-layout-grid"
          aria-label="Theme"
          class="w-full"
        />
        <USelect
          v-model="author"
          :items="authorOptions"
          icon="i-lucide-user"
          aria-label="Author"
          class="w-full"
        />
        <USelect
          v-model="sort"
          :items="sortOptions"
          icon="i-lucide-arrow-down-wide-narrow"
          aria-label="Sort"
          class="w-full"
        />
      </div>
    </div>

    <template v-if="!isFiltered">
      <section v-if="featured.length" aria-labelledby="featured-title" class="pt-10">
        <h2 id="featured-title" class="text-lg font-semibold text-highlighted">
          In focus
        </h2>
        <p class="text-sm text-muted">
          Chosen by the editorial team.
        </p>
        <div class="mt-4 grid gap-6 md:grid-cols-3">
          <ShowcaseCard v-for="showcase in featured" :key="showcase.id" :showcase="showcase" />
        </div>
      </section>

      <section v-if="popular.length" aria-labelledby="popular-title" class="pt-10">
        <h2 id="popular-title" class="text-lg font-semibold text-highlighted">
          Popular showcases
        </h2>
        <div class="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <ShowcaseCard
            v-for="(showcase, index) in popular"
            :key="showcase.id"
            :showcase="showcase"
            :rank="index + 1"
          />
        </div>
      </section>
    </template>

    <section aria-labelledby="all-title" class="pt-10">
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="all-title" class="text-lg font-semibold text-highlighted">
          {{ isFiltered ? `${formatNumber(filtered.length)} ${filtered.length === 1 ? 'showcase' : 'showcases'} found` : 'All showcases' }}
        </h2>
        <UButton
          v-if="isFiltered"
          label="Reset filters"
          icon="i-lucide-x"
          color="neutral"
          variant="link"
          size="sm"
          @click="resetFilters"
        />
      </div>

      <div v-if="visible.length" class="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <ShowcaseCard v-for="showcase in visible" :key="showcase.id" :showcase="showcase" />
      </div>

      <UEmpty
        v-else
        icon="i-lucide-gallery-vertical-end"
        title="No showcases found"
        description="Try other words or remove a filter."
        :actions="[{ label: 'Reset filters', icon: 'i-lucide-x', color: 'neutral', variant: 'outline', onClick: resetFilters }]"
        variant="naked"
        class="py-16"
      />

      <div v-if="filtered.length > PAGE_SIZE" class="mt-8 flex justify-center">
        <UPagination v-model:page="page" :total="filtered.length" :items-per-page="PAGE_SIZE" />
      </div>
    </section>

    <UPageCTA
      class="mt-16"
      title="Did you build something with the data?"
      description="List your application, visualisation or story. It inspires others, shows the data providers that their data is used, and makes your work visible. The editorial team checks every submission before publication."
      variant="subtle"
      :links="[{ label: 'Submit a showcase', icon: 'i-lucide-plus', to: '/showcases/submit' }]"
    />
  </UContainer>
</template>
