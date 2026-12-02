<script setup lang="ts">
import { itemTypes } from '~/data/vocabularies'

// Usage of the entries of my organisation (FR-30). Reference: context/sources/Layouts/my-ogd-lds.html,
// panel "Organisation resources" (counts per type, most viewed and most downloaded entries).
// Views and downloads are the fictional counters of the mock data. The trend of the wireframe spreads them over
// the last 12 months (app/utils/trends.ts, fictional and marked as such on the page).
useSeoMeta({ title: 'Usage of my entries' })

const { organization } = usePrototype()
const { getOrganizationItems, getShowcasesForOrganization } = useCatalog()

const items = computed(() => organization.value
  ? getOrganizationItems(organization.value.id, { includeChildren: true })
  : [])

const showcases = computed(() => {
  if (!organization.value) {
    return 0
  }
  const { own, byUsers } = getShowcasesForOrganization(organization.value.id)
  return own.length + byUsers.length
})

const totals = computed(() => [
  { label: 'Published entries', value: items.value.length, icon: 'i-lucide-database' },
  { label: 'Views', value: items.value.reduce((sum, item) => sum + item.views, 0), icon: 'i-lucide-eye' },
  { label: 'Downloads', value: items.value.reduce((sum, item) => sum + item.downloads, 0), icon: 'i-lucide-download' },
  { label: 'Showcases with your data', value: showcases.value, icon: 'i-lucide-gallery-vertical-end' }
])

// Trends over 12 months, spread from the totals (FR-30)
const trends = computed(() => {
  const seed = organization.value?.id ?? 'none'
  return {
    views: spreadOverMonths(totals.value[1]!.value, `${seed}-views`, DEMO_MONTH),
    downloads: spreadOverMonths(totals.value[2]!.value, `${seed}-downloads`, DEMO_MONTH)
  }
})

const byType = computed(() => (Object.keys(itemTypes) as (keyof typeof itemTypes)[])
  .map(type => ({ type, label: itemTypes[type].labelPlural ?? itemTypes[type].label, icon: itemTypes[type].icon!, count: items.value.filter(item => item.type === type).length }))
  .filter(entry => entry.count > 0))

function top(key: 'views' | 'downloads') {
  const sorted = [...items.value].sort((a, b) => b[key] - a[key]).slice(0, 5)
  const max = sorted[0]?.[key] || 1
  return sorted.map(item => ({ item, value: item[key], percent: item[key] ? Math.max(2, Math.round(item[key] / max * 100)) : 0 }))
}

const rankings = computed(() => [
  { key: 'views', title: 'Most viewed', unit: 'views', rows: top('views') },
  { key: 'downloads', title: 'Most downloaded', unit: 'downloads', rows: top('downloads') }
])
</script>

<template>
  <UDashboardPanel id="publish-usage">
    <template #header>
      <UDashboardNavbar title="Usage of my entries">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-col gap-6">
        <div>
          <h1 class="text-xl font-semibold text-highlighted">
            Usage of my entries
          </h1>
          <p class="mt-1 text-sm text-muted">
            {{ organization?.name }}, including sub-units · published entries only. Prototype: all figures are fictional.
          </p>
        </div>

        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <UCard v-for="total in totals" :key="total.label">
            <p class="flex items-center gap-1.5 text-sm text-muted">
              <UIcon :name="total.icon" class="size-4 shrink-0" />
              {{ total.label }}
            </p>
            <p class="text-2xl font-semibold text-highlighted">
              {{ formatNumber(total.value) }}
            </p>
          </UCard>
        </div>

        <UCard>
          <template #header>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 class="font-semibold text-highlighted">
                Use over the last 12 months
              </h2>
              <UBadge
                label="Fictional monthly values"
                icon="i-lucide-flask-conical"
                color="neutral"
                variant="subtle"
                size="sm"
              />
            </div>
          </template>
          <div class="grid gap-8 lg:grid-cols-2">
            <TrendChart title="Views per month" :data="trends.views" unit="views" />
            <TrendChart title="Downloads per month" :data="trends.downloads" unit="downloads" />
          </div>
        </UCard>

        <div class="grid gap-6 lg:grid-cols-2">
          <UCard v-for="ranking in rankings" :key="ranking.key">
            <template #header>
              <h2 class="font-semibold text-highlighted">
                {{ ranking.title }}
              </h2>
            </template>
            <ol class="flex flex-col gap-3">
              <li v-for="(row, index) in ranking.rows" :key="row.item.id">
                <div class="flex items-baseline justify-between gap-3 text-sm">
                  <ULink :to="`/catalogue/${row.item.id}`" class="min-w-0 truncate text-toned hover:underline">
                    {{ index + 1 }}. {{ row.item.title }}
                  </ULink>
                  <span class="shrink-0 text-muted">{{ formatNumber(row.value) }} {{ ranking.unit }}</span>
                </div>
                <!-- Single series: one hue, value shown as text next to the bar -->
                <div class="mt-1 h-2 rounded-full bg-elevated" aria-hidden="true">
                  <div class="h-2 rounded-full bg-primary" :style="{ width: `${row.percent}%` }" />
                </div>
              </li>
            </ol>
          </UCard>
        </div>

        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              Entries by type
            </h2>
          </template>
          <ul class="flex flex-wrap gap-x-8 gap-y-3">
            <li v-for="entry in byType" :key="entry.type" class="flex items-center gap-2 text-sm">
              <UIcon :name="entry.icon" class="size-4 text-muted" />
              <span class="text-toned">{{ entry.label }}</span>
              <span class="font-semibold text-highlighted">{{ formatNumber(entry.count) }}</span>
            </li>
          </ul>
        </UCard>
      </div>
    </template>
  </UDashboardPanel>
</template>
