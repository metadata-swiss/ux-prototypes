<script setup lang="ts">
import type { CatalogItem } from '~/types/catalog'
import { accessGroups, accessRights, periodicities, publicationStatuses, registrationStatuses } from '~/data/vocabularies'

// Side-by-side comparison of up to three entries (FR-43).
// Helps data users decide between similar datasets and lets data providers check consistency.
definePageMeta({ layout: 'portal' })

useSeoMeta({ title: 'Compare entries', description: 'Compare datasets, APIs and code lists side by side.' })

const { getItem, getOrganization, getTheme, getQualityRating, getAccessGroup, getTypeLabel, getTypeIcon } = useCatalog()
const { ids, remove, clear } = useCompare()
// Titles and descriptions in the content language of the top bar (FR-29)
const { localized } = useContentLanguage()
const { getItem: getDatabaseItem, toCatalogItem } = useCatalogueDatabase()

// The selection lives in localStorage, so it is only read after mounting
const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})

// Imported entries are not in app/data/, so they are loaded from the database
const databaseItems = ref<Record<string, CatalogItem>>({})

watch([isMounted, ids], async () => {
  if (!isMounted.value) {
    return
  }
  const missing = ids.value.filter(id => !getItem(id) && !databaseItems.value[id])
  for (const id of missing) {
    const row = await getDatabaseItem(id).catch(() => undefined)
    if (row) {
      databaseItems.value[id] = toCatalogItem(row)
    }
  }
}, { immediate: true, deep: true })

const items = computed(() => (isMounted.value ? ids.value : [])
  .map(id => getItem(id) ?? databaseItems.value[id])
  .filter((item): item is CatalogItem => Boolean(item)))

/** Rows of the comparison table; `values` returns one cell per entry */
interface CompareRow {
  label: string
  icon?: string
  values: (item: CatalogItem) => string
  /** Highlight differences between the entries */
  differs?: boolean
}

const { variants } = usePrototypeVariants()

const rows = computed<CompareRow[]>(() => [
  {
    label: 'Type',
    icon: 'i-lucide-shapes',
    values: item => getTypeLabel(item)
  },
  {
    label: 'Organisation',
    icon: 'i-lucide-building-2',
    values: item => getOrganization(item.publisherId)?.name ?? item.publisherId
  },
  {
    label: 'Access',
    icon: 'i-lucide-lock',
    values: item => accessRights[item.accessRights].label,
    differs: true
  },
  {
    label: 'Open data',
    icon: 'i-lucide-lock-open',
    values: item => item.isOpenData ? 'Yes' : 'No',
    differs: true
  },
  {
    label: 'Licence',
    icon: 'i-lucide-scale',
    values: item => item.license,
    differs: true
  },
  {
    label: 'Themes',
    icon: 'i-lucide-layout-grid',
    values: item => item.themeIds.map(id => getTheme(id)?.label ?? id).join(', ') || '–'
  },
  {
    label: 'Languages',
    icon: 'i-lucide-languages',
    values: item => item.languages.map(code => code.toUpperCase()).join(', ') || '–',
    differs: true
  },
  {
    label: 'Area covered',
    icon: 'i-lucide-map-pin',
    values: item => item.spatial || '–',
    differs: true
  },
  {
    label: 'Time period',
    icon: 'i-lucide-calendar-range',
    values: item => item.temporal
      ? `${formatDate(item.temporal.start)}${item.temporal.end ? ` – ${formatDate(item.temporal.end)}` : ''}`
      : '–',
    differs: true
  },
  {
    label: 'Update rhythm',
    icon: 'i-lucide-refresh-cw',
    values: item => periodicities[item.periodicity]?.label ?? item.periodicity,
    differs: true
  },
  {
    label: 'Last updated',
    icon: 'i-lucide-history',
    values: item => formatDate(item.modified),
    differs: true
  },
  {
    label: 'Publication status',
    icon: 'i-lucide-circle-dot',
    values: item => publicationStatuses[item.publicationStatus]?.label ?? item.publicationStatus,
    differs: true
  },
  {
    label: 'Registration',
    icon: 'i-lucide-clipboard-check',
    values: item => item.registrationStatus ? registrationStatuses[item.registrationStatus].label : '–',
    differs: true
  },
  // Research question "does a quality score help?" (usePrototypeVariants): points, level only, or hidden
  ...(variants.value.quality === 'hidden'
    ? []
    : [{
        label: 'Metadata quality',
        icon: 'i-lucide-gauge',
        values: (item: CatalogItem) => variants.value.quality === 'points'
          ? `${item.qualityScore} of 405 (${getQualityRating(item.qualityScore).label})`
          : getQualityRating(item.qualityScore).label,
        differs: true
      }]),
  {
    label: 'Downloads',
    icon: 'i-lucide-download',
    values: item => item.distributions.length
      ? `${item.distributions.length} (${[...new Set(item.distributions.map(d => d.format))].join(', ')})`
      : '–',
    differs: true
  },
  {
    label: 'Preview',
    icon: 'i-lucide-table',
    values: item => item.preview ? `${item.preview.columns.length} columns` : '–',
    differs: true
  },
  {
    label: 'Keywords',
    icon: 'i-lucide-tag',
    values: item => item.keywords.slice(0, 5).join(', ') || '–'
  }
])

/** A row is highlighted when the entries differ in it */
function differs(row: CompareRow) {
  if (!row.differs || items.value.length < 2) {
    return false
  }
  return new Set(items.value.map(item => row.values(item))).size > 1
}

/** Badge colour of the access group (typed for the UBadge prop) */
function accessColor(item: CatalogItem): 'success' | 'neutral' | 'warning' {
  return accessGroups[getAccessGroup(item)].color as 'success' | 'neutral' | 'warning'
}
</script>

<template>
  <UContainer class="pb-16">
    <UPageHeader
      title="Compare entries"
      description="Put up to three entries side by side. Rows that differ between the entries are highlighted."
      :links="items.length
        ? [{ label: 'Clear comparison', icon: 'i-lucide-x', color: 'neutral', variant: 'outline', onClick: clear }]
        : []"
    />

    <UEmpty
      v-if="isMounted && !items.length"
      icon="i-lucide-columns-3"
      title="Nothing to compare yet"
      description="Open an entry and use “Compare” to add it here. You can compare up to three entries."
      :actions="[{ label: 'Search the catalogue', icon: 'i-lucide-search', to: '/search' }]"
      class="py-16"
    />

    <div v-else-if="items.length" class="pt-8">
      <!-- Headers and table scroll together, so the columns stay aligned on small screens -->
      <div
        class="overflow-x-auto pb-2"
        tabindex="0"
        role="region"
        aria-label="Comparison, scrollable"
      >
        <div class="min-w-3xl">
          <div
            class="grid gap-3"
            :style="{ gridTemplateColumns: `minmax(8rem, 11rem) repeat(${items.length}, minmax(0, 1fr))` }"
          >
            <div />
            <UCard v-for="item in items" :key="item.id" :ui="{ body: 'p-4 sm:p-4' }">
              <div class="flex flex-col gap-2">
                <div class="flex items-start justify-between gap-2">
                  <UBadge
                    :label="getTypeLabel(item)"
                    :icon="getTypeIcon(item)"
                    color="neutral"
                    variant="subtle"
                    size="sm"
                  />
                  <UButton
                    icon="i-lucide-x"
                    color="neutral"
                    variant="ghost"
                    size="xs"
                    :aria-label="`Remove ${item.title} from the comparison`"
                    @click="remove(item.id)"
                  />
                </div>
                <ULink :to="`/catalogue/${item.id}`" class="font-medium text-highlighted hover:underline">
                  <span :lang="localized(item).lang">{{ localized(item).title }}</span>
                </ULink>
                <p class="line-clamp-3 text-sm text-muted" :lang="localized(item).lang">
                  {{ localized(item).description }}
                </p>
                <UBadge
                  :label="accessRights[item.accessRights].label"
                  :color="accessColor(item)"
                  variant="subtle"
                  size="sm"
                  class="self-start"
                />
              </div>
            </UCard>
          </div>

          <div class="mt-4 rounded-lg border border-default">
            <table class="w-full border-collapse text-sm">
              <caption class="sr-only">
                Comparison of {{ items.length }} entries
              </caption>
              <tbody>
                <tr
                  v-for="row in rows"
                  :key="row.label"
                  :class="differs(row) ? 'bg-warning/5' : ''"
                  class="border-b border-default last:border-b-0"
                >
                  <th scope="row" class="w-32 bg-elevated/40 p-3 text-start align-top font-medium text-toned sm:w-44">
                    <span class="flex items-center gap-1.5">
                      <UIcon v-if="row.icon" :name="row.icon" class="size-4 shrink-0 text-dimmed" />
                      {{ row.label }}
                    </span>
                  </th>
                  <td
                    v-for="item in items"
                    :key="item.id"
                    class="p-3 align-top text-toned"
                    :class="differs(row) ? 'font-medium text-highlighted' : ''"
                  >
                    {{ row.values(item) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <p class="mt-3 flex items-center gap-1.5 text-xs text-muted">
        <UIcon name="i-lucide-info" class="size-4 shrink-0" />
        Highlighted rows differ between the entries. Scroll sideways on small screens.
      </p>
    </div>
  </UContainer>
</template>
