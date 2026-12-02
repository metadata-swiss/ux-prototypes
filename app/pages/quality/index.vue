<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { CatalogItem, Organization } from '~/types/catalog'
import { adminLevels, QUALITY_MAX } from '~/data/vocabularies'

// Catalogue quality: MQA scores, broken links and harvesting problems per organisation (FR-21).
// Reference: context/sources/Layouts/my-mds.html, "Quality dashboard"
useSeoMeta({ title: 'Catalogue quality' })

const { catalog, organizations, harvestSources, getQualityRating, hasBrokenLink } = useCatalog()

const published = computed(() => catalog.filter(item => item.publicationStatus === 'published'))

interface OrganizationQuality {
  organization: Organization
  count: number
  average: number
  rating: ReturnType<typeof getQualityRating>
  brokenLinks: number
  harvestingProblems: number
}

const rows = computed<OrganizationQuality[]>(() => organizations
  .map((organization) => {
    const items = published.value.filter(item => item.publisherId === organization.id)
    const average = items.length
      ? Math.round(items.reduce((sum, item) => sum + item.qualityScore, 0) / items.length)
      : 0
    return {
      organization,
      count: items.length,
      average,
      rating: getQualityRating(average),
      brokenLinks: items.filter(item => hasBrokenLink(item)).length,
      harvestingProblems: harvestSources.filter(source => source.organizationId === organization.id && source.status !== 'ok').length
    }
  })
  .filter(row => row.count > 0)
  .sort((a, b) => a.average - b.average))

const overallAverage = computed(() => published.value.length
  ? Math.round(published.value.reduce((sum, item) => sum + item.qualityScore, 0) / published.value.length)
  : 0)

const overallRating = computed(() => getQualityRating(overallAverage.value))

// Trends over 12 months (FR-30): fictional, they end with today's values (app/utils/trends.ts)
const qualityTrend = computed(() => approachOverMonths(overallAverage.value, 'platform-quality', DEMO_MONTH))
const brokenTrend = computed(() => approachOverMonths(brokenLinkItems.value.length, 'platform-broken', DEMO_MONTH, { start: 1.8 }))

const brokenLinkItems = computed(() => published.value.filter(item => hasBrokenLink(item)))

const harvestingProblems = computed(() => harvestSources.filter(source => source.status !== 'ok'))

const worstItems = computed(() => [...published.value]
  .sort((a, b) => a.qualityScore - b.qualityScore)
  .slice(0, 8))

const columns: TableColumn<OrganizationQuality>[] = [
  {
    id: 'organization',
    header: 'Organisation',
    cell: ({ row }) => h('div', { class: 'flex flex-col gap-0.5' }, [
      h(resolveComponent('ULink'), { to: `/organisations/${row.original.organization.id}`, class: 'font-medium text-highlighted hover:underline' }, () => row.original.organization.name),
      h('span', { class: 'text-xs text-muted' }, adminLevels[row.original.organization.level].label)
    ])
  },
  {
    accessorKey: 'count',
    header: 'Entries',
    cell: ({ row }) => h('span', { class: 'text-sm text-muted' }, formatNumber(row.original.count))
  },
  {
    id: 'average',
    header: 'Average quality',
    cell: ({ row }) => h('div', { class: 'flex flex-col gap-0.5' }, [
      h('span', { class: 'text-sm text-toned' }, `${row.original.average} of ${QUALITY_MAX}`),
      h('span', { class: 'text-xs text-muted' }, row.original.rating.label)
    ])
  },
  {
    id: 'brokenLinks',
    header: 'Broken links',
    cell: ({ row }) => row.original.brokenLinks
      ? h(resolveComponent('UBadge'), { label: String(row.original.brokenLinks), color: 'error', variant: 'subtle', size: 'sm' })
      : h('span', { class: 'text-dimmed' }, '–')
  },
  {
    id: 'harvesting',
    header: 'Harvesting',
    cell: ({ row }) => row.original.harvestingProblems
      ? h(resolveComponent('UBadge'), { label: String(row.original.harvestingProblems), color: 'warning', variant: 'subtle', size: 'sm' })
      : h('span', { class: 'text-dimmed' }, '–')
  }
]

const itemColumns: TableColumn<CatalogItem>[] = [
  {
    accessorKey: 'title',
    header: 'Entry',
    cell: ({ row }) => h(resolveComponent('ULink'), { to: `/catalogue/${row.original.id}`, class: 'font-medium text-highlighted hover:underline' }, () => row.original.title)
  },
  {
    id: 'publisher',
    header: 'Organisation',
    cell: ({ row }) => h('span', { class: 'text-sm text-muted' }, organizations.find(org => org.id === row.original.publisherId)?.shortName ?? '–')
  },
  {
    id: 'quality',
    header: 'Quality',
    cell: ({ row }) => {
      const rating = getQualityRating(row.original.qualityScore)
      return h('div', { class: 'flex flex-col gap-0.5' }, [
        h('span', { class: 'text-sm text-toned' }, `${row.original.qualityScore} of ${QUALITY_MAX}`),
        h('span', { class: 'text-xs text-muted' }, rating.label)
      ])
    }
  }
]
</script>

<template>
  <UDashboardPanel id="quality">
    <template #header>
      <UDashboardNavbar title="Catalogue quality">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-col gap-6">
        <div>
          <h1 class="text-xl font-semibold text-highlighted">
            Catalogue quality
          </h1>
          <p class="mt-1 text-sm text-muted">
            Metadata quality according to MQA, broken links and harvesting problems across all organisations.
          </p>
        </div>

        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <UCard>
            <p class="text-sm text-muted">
              Published entries
            </p>
            <p class="text-2xl font-semibold text-highlighted">
              {{ formatNumber(published.length) }}
            </p>
          </UCard>
          <UCard>
            <p class="text-sm text-muted">
              Average quality
            </p>
            <div class="flex items-baseline gap-2">
              <p class="text-2xl font-semibold text-highlighted">
                {{ formatNumber(overallAverage) }}
              </p>
              <UBadge
                :label="overallRating.label"
                :color="overallRating.color"
                variant="subtle"
                size="sm"
              />
            </div>
          </UCard>
          <UCard>
            <p class="text-sm text-muted">
              Entries with broken links
            </p>
            <p class="text-2xl font-semibold text-highlighted">
              {{ formatNumber(brokenLinkItems.length) }}
            </p>
          </UCard>
          <UCard>
            <p class="text-sm text-muted">
              Harvesting problems
            </p>
            <p class="text-2xl font-semibold text-highlighted">
              {{ formatNumber(harvestingProblems.length) }}
            </p>
          </UCard>
        </div>

        <UCard>
          <template #header>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 class="font-semibold text-highlighted">
                Quality over the last 12 months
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
            <TrendChart
              :title="`Average metadata quality (of ${QUALITY_MAX} points)`"
              :data="qualityTrend"
              unit="points"
              :zero-based="false"
            />
            <TrendChart title="Entries with broken links" :data="brokenTrend" unit="entries" />
          </div>
        </UCard>

        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              Quality per organisation
            </h2>
          </template>

          <p class="mb-4 text-sm text-muted">
            Sorted by average quality, lowest first – these organisations need support first.
          </p>

          <UTable
            tabindex="0"
            :data="rows"
            :columns="columns"
            class="rounded-lg border border-default"
          />
        </UCard>

        <div class="grid gap-6 lg:grid-cols-2">
          <UCard>
            <template #header>
              <h2 class="font-semibold text-highlighted">
                Lowest metadata quality ({{ worstItems.length }})
              </h2>
            </template>

            <UTable
              tabindex="0"
              :data="worstItems"
              :columns="itemColumns"
              class="rounded-lg border border-default"
            />
          </UCard>

          <UCard>
            <template #header>
              <h2 class="font-semibold text-highlighted">
                Broken links ({{ brokenLinkItems.length }})
              </h2>
            </template>

            <ul v-if="brokenLinkItems.length" class="divide-y divide-default">
              <li v-for="item in brokenLinkItems" :key="item.id" class="py-2">
                <ULink :to="`/catalogue/${item.id}`" class="font-medium text-toned hover:underline">
                  {{ item.title }}
                </ULink>
                <p class="text-sm text-muted">
                  {{ organizations.find(org => org.id === item.publisherId)?.shortName }} ·
                  {{ item.distributions.filter(distribution => distribution.linkStatus === 'broken').length }}
                  {{ item.distributions.filter(distribution => distribution.linkStatus === 'broken').length === 1 ? 'download' : 'downloads' }}
                  not working
                </p>
              </li>
            </ul>

            <p v-else class="text-sm text-muted">
              All download links work.
            </p>
          </UCard>
        </div>

        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              Harvesting problems ({{ harvestingProblems.length }})
            </h2>
          </template>

          <ul v-if="harvestingProblems.length" class="divide-y divide-default">
            <li v-for="source in harvestingProblems" :key="source.id" class="flex flex-col gap-1 py-3 sm:flex-row sm:items-start sm:justify-between">
              <div class="min-w-0">
                <p class="font-medium text-toned">
                  {{ source.name }}
                </p>
                <p class="text-sm text-muted">
                  {{ organizations.find(org => org.id === source.organizationId)?.name }} · {{ source.schedule }}
                </p>
                <p v-if="source.message" class="text-sm text-warning">
                  {{ source.message }}
                </p>
              </div>
              <UBadge
                :label="source.status === 'error' ? 'Error' : 'Warning'"
                :color="source.status === 'error' ? 'error' : 'warning'"
                variant="subtle"
              />
            </li>
          </ul>

          <p v-else class="text-sm text-muted">
            All harvesters run without problems.
          </p>
        </UCard>
      </div>
    </template>
  </UDashboardPanel>
</template>
