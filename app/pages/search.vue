<script setup lang="ts">
// Prototype A · Find (see context/APPROACH.md, specs/PROTOTYPE_A_FIND.md)
// Step 1: result list with count, sorting and pagination (FR-01, FR-05)
// Step 2: search field with full-text search, synonyms, highlighting and empty state (FR-01, FR-13)
// Step 3: filters for type, theme and organisation with counts, active filters as chips (FR-02)
// Step 4: access as a sidebar filter; "open data only" is chosen with the toggles below the search field
// (FR-03, decision E7 as revised on 30 November 2026)
// Step 5: AI mode (team workshop, November 2026): semantic search, simulated with topics and related words
// (app/utils/semantic.ts); the page shows how the question was understood and offers matching filters

import { itemTypes, resourceTypes } from '~/data/vocabularies'

definePageMeta({ layout: 'portal' })

useSeoMeta({ title: 'Search' })

const {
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
  workingLinksOnly,
  page,
  results,
  total,
  pageResults,
  usingDatabase
} = useCatalogSearch()

const { isOpenDataView, setView } = useCatalogueView()

// --- search field -------------------------------------------------------------------------------
const searchText = ref(activeQuery.value)

watchDebounced(searchText, value => setQuery(value), { debounce: 300 })

// Keep the field in sync when the URL changes (back button, links)
watch(activeQuery, (value) => {
  if (value !== searchText.value.trim()) {
    searchText.value = value
  }
})

function clearSearch() {
  searchText.value = ''
  setQuery('')
}

/** Synonyms that were searched in addition to the typed words (FR-13); AI mode shows its own explanation */
const synonymsUsed = computed(() => interpretation.value ? [] : terms.value.flatMap(term => term.alternatives.slice(1)))

// --- AI mode ------------------------------------------------------------------------------------
/** Filters the question points to ("API", "open data") and that are not applied yet */
const aiSuggestions = computed(() => {
  const meaning = interpretation.value
  if (!meaning) {
    return []
  }
  const suggestions: { label: string, icon?: string, onClick: () => void }[] = []
  if (meaning.type && !filters.value.type.includes(meaning.type)) {
    const type = meaning.type
    suggestions.push({
      label: `Show only ${itemTypes[type].labelPlural ?? itemTypes[type].label}`,
      icon: itemTypes[type].icon,
      onClick: () => setFilter('type', [type])
    })
  }
  if (meaning.openData && !isOpenDataView.value) {
    suggestions.push({ label: 'Search open data only', icon: 'i-lucide-lock-open', onClick: () => setView('opendata') })
  }
  return suggestions
})

/** Up to 10 related words in the explanation, the rest as a number */
const relatedShown = computed(() => interpretation.value?.related.slice(0, 10) ?? [])
const relatedHidden = computed(() => Math.max(0, (interpretation.value?.related.length ?? 0) - relatedShown.value.length))

/** The keyword search found nothing for a question of several words: suggest the AI mode */
const suggestAiMode = computed(() => !isAiMode.value && activeQuery.value.split(/\s+/).length >= 3)

// --- paging -------------------------------------------------------------------------------------
const currentPage = computed({
  get: () => page.value,
  set: (value) => {
    page.value = value
    if (import.meta.client) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }
})

const rangeText = computed(() => {
  const first = (page.value - 1) * PAGE_SIZE + 1
  const last = Math.min(page.value * PAGE_SIZE, total.value)
  return `Showing ${first}–${last} of ${formatNumber(total.value)}`
})

// --- time period ---------------------------------------------------------------------------------
// No longer offered (team workshop, November 2026: no advanced search criteria); a period from an older link or
// saved search is still applied and shown as a chip that can be removed.
const hasTimeFilter = computed(() => Boolean(fromYear.value || toYear.value))

// --- type tabs ----------------------------------------------------------------------------------
/** The six resource types, data models and mapping tables included (team review, 9 December 2026) */
const TAB_TYPES = RESOURCE_TYPE_ORDER

const typeFilterCount = computed(() => filters.value.type.length)

/** The selected tab: one type, or "all" (also when several types come from an older link) */
const typeTab = computed(() => filters.value.type.length === 1 ? filters.value.type[0]! : 'all')

const typeTabs = computed(() => {
  // Counts with all other filters applied; every entry has exactly one type, so "All" is their sum
  const counts = new Map(facets.value.type.map(option => [option.value, option.count]))
  const all = [...counts.values()].reduce((sum, count) => sum + count, 0)
  return [
    { label: `All (${formatNumber(all)})`, value: 'all' },
    ...TAB_TYPES.map(type => ({
      label: `${resourceTypes[type].labelPlural ?? resourceTypes[type].label} (${formatNumber(counts.get(type) ?? 0)})`,
      value: type,
      icon: resourceTypes[type].icon,
      // A type without results for the current search and filters cannot be chosen (unless it is selected)
      disabled: !counts.get(type) && typeTab.value !== type
    }))
  ]
})

// The research variant "quality hidden" (usePrototypeVariants) also hides the quality filter
const { variants: prototypeVariants } = usePrototypeVariants()
const qualityHidden = computed(() => prototypeVariants.value.quality === 'hidden')

function setTypeTab(value: string | number) {
  setFilter('type', value === 'all' ? [] : [String(value)])
}

// --- saved searches (FR-42) ---------------------------------------------------------------------
/** The current search as a query string, without the page and sort (they are not part of a search) */
const currentQueryString = computed(() => {
  const params = new URLSearchParams()
  if (activeQuery.value) {
    params.set('q', activeQuery.value)
  }
  for (const key of FACET_KEYS) {
    const values = filters.value[key]
    if (values.length) {
      params.set(key, values.join(','))
    }
  }
  if (fromYear.value) {
    params.set('from', String(fromYear.value))
  }
  if (toYear.value) {
    params.set('to', String(toYear.value))
  }
  return params.toString()
})

/** Readable label for a facet value, used in the saved-search summary */
function facetValueLabel(key: string, value: string) {
  return filterLabel(key as FacetKey, value)
}
</script>

<template>
  <div>
    <!-- Title and search field in a light band across the page, as on "Search Results" of the design system -->
    <div class="bg-(--ui-bg-band)">
      <UContainer class="py-10 lg:py-14">
        <UPageHeader
          title="Search"
          description="Datasets, APIs, code lists and public services from the Swiss administration."
          :ui="{ root: 'border-none py-0' }"
        />

        <CatalogSearchField
          v-model="searchText"
          class="max-w-3xl pt-6"
          @submit="setQuery"
          @clear="setQuery('')"
        />
      </UContainer>
    </div>

    <UContainer class="pb-16">
      <!-- Type as tabs with counts, as in the I14Y catalogue (team workshop, November 2026) -->
      <UTabs
        :model-value="typeTab"
        :items="typeTabs"
        :content="false"
        variant="link"
        activation-mode="manual"
        aria-label="Type of entry"
        class="pt-6"
        :ui="{ list: 'overflow-x-auto', trigger: 'shrink-0' }"
        @update:model-value="setTypeTab"
      />

      <!-- Filters: horizontal drop-down lists, no advanced search criteria (team workshop, November 2026) -->
      <CatalogFilterBar
        :facets="facets"
        :filters="filters"
        :exclude="qualityHidden ? ['type', 'quality'] : ['type']"
        :active-count="activeFilterCount - typeFilterCount"
        class="pt-6"
        @change="setFilter"
      />

      <div class="min-w-0 pt-6">
        <div class="min-w-0">
          <UAlert
            v-if="isOpenDataView"
            icon="i-lucide-lock-open"
            color="info"
            variant="subtle"
            title="Open data only"
            description="Restricted and non-public entries are hidden. Switch off “Open data only” below the search field to search everything."
            class="mb-6"
          />

          <!-- AI mode: how the question was understood. [Assumption] Showing the interpretation makes the
               results of a search by meaning understandable and lets users correct it -->
          <section
            v-if="interpretation"
            aria-labelledby="ai-interpretation-title"
            class="mb-6 rounded-md bg-elevated p-4 text-sm"
          >
            <p id="ai-interpretation-title" class="flex items-center gap-2 font-bold text-highlighted">
              <UIcon name="i-lucide-sparkles" class="size-4 shrink-0 text-secondary" />
              AI mode: searched by meaning
            </p>
            <dl class="mt-3 grid gap-x-4 gap-y-2 sm:grid-cols-[auto_1fr]">
              <template v-if="interpretation.words.length">
                <dt class="text-muted">
                  Your words
                </dt>
                <dd class="text-default">
                  {{ interpretation.words.join(', ') }}
                </dd>
              </template>
              <template v-if="interpretation.topics.length">
                <dt class="text-muted">
                  Topics recognised
                </dt>
                <dd class="flex flex-wrap gap-1">
                  <UBadge
                    v-for="topic in interpretation.topics"
                    :key="topic"
                    :label="topic"
                    color="neutral"
                    variant="subtle"
                  />
                </dd>
              </template>
              <template v-if="interpretation.places.length">
                <dt class="text-muted">
                  Place
                </dt>
                <dd class="text-default">
                  {{ interpretation.places.join(', ') }}
                </dd>
              </template>
              <template v-if="relatedShown.length">
                <dt class="text-muted">
                  Also searched for
                </dt>
                <dd class="text-default">
                  {{ relatedShown.join(', ') }}<template v-if="relatedHidden">
                    and {{ relatedHidden }} more
                  </template>
                </dd>
              </template>
            </dl>
            <p v-if="!interpretation.topics.length && interpretation.words.length" class="mt-3 text-muted">
              No topic recognised: entries with at least one of your words are shown, those with the most words first.
            </p>
            <div v-if="aiSuggestions.length" class="mt-3 flex flex-wrap gap-2">
              <UButton
                v-for="suggestion in aiSuggestions"
                :key="suggestion.label"
                :label="suggestion.label"
                :icon="suggestion.icon"
                color="neutral"
                variant="outline"
                size="sm"
                @click="suggestion.onClick"
              />
            </div>
            <div class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-default pt-3">
              <p class="text-xs text-muted">
                Prototype: the meaning is simulated with a fixed list of topics and related words.
              </p>
              <UButton
                label="Search exact words instead"
                color="neutral"
                variant="link"
                size="sm"
                class="px-0"
                @click="isAiMode = false"
              />
            </div>
          </section>

          <div class="flex flex-col gap-3 pb-6 sm:flex-row sm:items-start sm:justify-between">
            <div class="flex flex-col gap-1">
              <p class="font-medium text-highlighted" aria-live="polite">
                {{ formatNumber(total) }} {{ total === 1 ? 'entry' : 'entries' }}<template v-if="activeQuery">
                  for “{{ activeQuery }}”
                </template>
              </p>
              <p v-if="usingDatabase" class="flex items-center gap-1 text-xs text-dimmed">
                <UIcon name="i-lucide-database" class="size-3.5" />
                Search in the catalogue database, including data imported from opendata.swiss
              </p>
              <p v-if="synonymsUsed.length && results.length" class="text-sm text-muted">
                Also searched for: {{ synonymsUsed.join(', ') }}
              </p>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
              <CatalogSavedSearches
                :query="currentQueryString"
                :result-count="total"
                :facet-label="facetValueLabel"
              />

              <template v-if="results.length">
                <label for="search-sort" class="sr-only text-sm text-muted sm:not-sr-only">Sort by</label>
                <USelect
                  id="search-sort"
                  v-model="sort"
                  :items="sortItems"
                  class="min-w-0 flex-1 sm:w-48 sm:flex-none"
                />
              </template>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 pb-6">
            <CatalogActiveFilters
              :filters="filters"
              :label="filterLabel"
              :exclude="typeFilterCount === 1 ? ['type'] : []"
              @remove="removeFilter"
              @clear="clearFilters"
            />

            <!-- Older links and saved searches can still carry these two criteria; they are no longer offered -->
            <UButton
              v-if="workingLinksOnly"
              label="Only entries whose downloads work"
              trailing-icon="i-lucide-x"
              color="neutral"
              variant="subtle"
              size="sm"
              aria-label="Remove filter: only entries whose downloads work"
              @click="workingLinksOnly = false"
            />

            <UButton
              v-if="hasTimeFilter"
              :label="`${fromYear ?? '…'} – ${toYear ?? '…'}`"
              trailing-icon="i-lucide-x"
              color="neutral"
              variant="subtle"
              size="sm"
              aria-label="Remove time period filter"
              @click="setTimeRange()"
            />
          </div>

          <div v-if="pageResults.length" class="grid min-w-0 grid-cols-1 gap-4">
            <CatalogResultCard
              v-for="item in pageResults"
              :key="item.id"
              :item="item"
              :terms="terms"
            />
          </div>

          <UEmpty
            v-else-if="activeQuery"
            icon="i-lucide-search-x"
            :title="`No results for “${activeQuery}”`"
            :description="activeFilterCount
              ? 'Check the spelling, try fewer or more general words, or remove a filter.'
              : 'Check the spelling or try fewer or more general words.'"
            :actions="[
              ...(suggestAiMode ? [{ label: 'Try AI mode', icon: 'i-lucide-sparkles', onClick: () => { isAiMode = true } }] : []),
              { label: 'Clear search', icon: 'i-lucide-x', color: 'neutral', variant: 'outline', onClick: clearSearch }
            ]"
            class="py-16"
          />

          <UEmpty
            v-else
            icon="i-lucide-search-x"
            title="No entries found"
            description="No entry matches all selected filters. Remove a filter to see more entries."
            :actions="[{ label: 'Clear all filters', color: 'neutral', variant: 'outline', onClick: clearFilters }]"
            class="py-16"
          />

          <div v-if="total > PAGE_SIZE" class="flex flex-col items-center gap-3 pt-8">
            <UPagination
              v-model:page="currentPage"
              :total="total"
              :items-per-page="PAGE_SIZE"
              :sibling-count="1"
            />
            <p class="text-sm text-muted">
              {{ rangeText }}
            </p>
          </div>
        </div>
      </div>
    </UContainer>
  </div>
</template>
