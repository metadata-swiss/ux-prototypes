<script setup lang="ts">
import type { FacetKey, FacetOption } from '~/composables/useCatalogSearch'

// Horizontal filters of the search (team workshop, November 2026: "keep the horizontal display with chips, no
// advanced search criteria"; layout as in the I14Y catalogue): a "Filter" button that shows and hides a grid of
// drop-down lists, one per facet, with multiple selection. The type is chosen with the tabs above (search.vue),
// the selected values appear as chips below (CatalogActiveFilters). Replaces the sidebar of checkboxes.
const props = defineProps<{
  facets: Record<FacetKey, FacetOption[]>
  filters: Record<FacetKey, string[]>
  /** Facets that are shown elsewhere (the type as tabs) */
  exclude?: FacetKey[]
  /** Number of active filters, shown on the button */
  activeCount?: number
}>()

const emit = defineEmits<{
  change: [key: FacetKey, values: string[]]
}>()

/**
 * Whether the drop-down lists are shown. 'auto' (until the button is used): shown from 640 px, hidden on phones,
 * where eight lists would push the results far down. Done with CSS so that server and client render the same.
 */
const open = ref<'auto' | boolean>('auto')

const panelId = useId()

// aria-expanded needs the real state, which depends on the screen width in 'auto': only known after mounting
const isWide = useMediaQuery('(min-width: 640px)')
const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})
const expanded = computed(() => open.value === 'auto' ? isWide.value : open.value)

function toggle() {
  open.value = !expanded.value
}

const panelClass = computed(() => open.value === 'auto' ? 'hidden sm:contents' : open.value ? 'contents' : 'hidden')

/** Facets with options for the current search; empty facets (e.g. "Kind of standard" for datasets) are hidden */
const keys = computed(() => FACET_KEYS.filter(key =>
  !props.exclude?.includes(key) && (props.facets[key].length > 0 || props.filters[key].length > 0)
))

function items(key: FacetKey) {
  return props.facets[key].map(option => ({
    label: option.label,
    value: option.value,
    count: option.count,
    // Only coloured icons are shown (quality levels: traffic-light colours, as on the entries)
    icon: option.iconClass ? option.icon : undefined,
    ui: option.iconClass ? { itemLeadingIcon: option.iconClass } : undefined,
    // Options without results for the other filters stay visible, disabled (FR-02)
    disabled: option.count === 0 && !props.filters[key].includes(option.value)
  }))
}

/** Long lists get a search field in the menu */
const SEARCHABLE_FROM = 8
</script>

<template>
  <div class="grid grid-cols-1 items-start gap-3 sm:grid-cols-2 lg:grid-cols-4">
    <div>
      <UButton
        label="Filter"
        icon="i-lucide-filter"
        color="neutral"
        variant="outline"
        :aria-expanded="isMounted ? expanded : undefined"
        :aria-controls="panelId"
        @click="toggle"
      >
        <template v-if="activeCount" #trailing>
          <UBadge :label="String(activeCount)" color="secondary" size="sm" />
        </template>
      </UButton>
    </div>

    <!-- display: contents keeps the drop-down lists in the same grid as the button -->
    <div
      :id="panelId"
      role="group"
      aria-label="Filters"
      :class="panelClass"
    >
      <USelectMenu
        v-for="key in keys"
        :key="key"
        :model-value="filters[key]"
        :items="items(key)"
        value-key="value"
        multiple
        :search-input="facets[key].length >= SEARCHABLE_FROM ? { placeholder: `Search ${facetLabels[key].toLowerCase()} …` } : false"
        :aria-label="filters[key].length ? `${facetLabels[key]} (${filters[key].length}) selected` : facetLabels[key]"
        class="w-full min-w-0"
        :ui="{ content: 'min-w-72' }"
        @update:model-value="(values: string[]) => emit('change', key, values)"
      >
        <template #default>
          <span v-if="filters[key].length" class="truncate text-default">
            {{ facetLabels[key] }} ({{ filters[key].length }})
          </span>
          <span v-else class="truncate text-muted">{{ facetLabels[key] }}</span>
        </template>

        <template #item-trailing="{ item }">
          <span class="text-xs text-muted tabular-nums">{{ formatNumber(item.count) }}</span>
        </template>
      </USelectMenu>
    </div>
  </div>
</template>
