<script setup lang="ts">
import type { BreadcrumbItem } from '@nuxt/ui'
import { adminLevels, itemTypes, QUALITY_MAX } from '~/data/vocabularies'

// Organisation detail page: description, sub-units, parent and all published entries (FR-31).
// Reference: context/sources/Layouts/odsn-org-detail-page.png and metadata-swiss-organisation-detail (2).html:
// count tiles per type that link to the filtered search, metadata quality in five dimensions, showcases
// (own and by data users) and the organisation data.
definePageMeta({ layout: 'portal' })

const route = useRoute()
const { getOrganization, getChildOrganizations, getParentOrganization, getOrganizationItems, getShowcasesForOrganization, getQualityRating } = useCatalog()
const { isOpenDataView } = useCatalogueView()
const { search: searchDatabase, toCatalogItem } = useCatalogueDatabase()

const organization = getOrganization(String(route.params.id))
if (!organization) {
  throw createError({ statusCode: 404, statusMessage: 'Organisation not found' })
}

const parent = computed(() => getParentOrganization(organization.id))
const children = computed(() => getChildOrganizations(organization.id))

const publisherIds = computed(() => [organization.id, ...children.value.map(child => child.id)])

async function loadDatabaseItems() {
  const results = await Promise.all(publisherIds.value.map(async (publisherId) => {
    const firstPage = await searchDatabase({
      org: publisherId,
      openOnly: isOpenDataView.value || undefined,
      page: 1,
      pageSize: 100,
      sort: 'updated'
    })
    if (!firstPage) {
      return undefined
    }

    const rows = [...firstPage.rows]
    const pageCount = Math.ceil(firstPage.total / firstPage.pageSize)
    for (let page = 2; page <= pageCount; page++) {
      const result = await searchDatabase({
        org: publisherId,
        openOnly: isOpenDataView.value || undefined,
        page,
        pageSize: firstPage.pageSize,
        sort: 'updated'
      })
      if (!result) {
        return undefined
      }
      rows.push(...result.rows)
    }
    return rows
  }))

  return results.some(result => result === undefined)
    ? undefined
    : results.flatMap(result => result ?? [])
}

const { data: databaseRows } = useAsyncData(
  `organisation-items-${organization.id}`,
  loadDatabaseItems,
  { watch: [isOpenDataView], default: () => undefined }
)

const PAGE_SIZE = 10
const currentPage = ref(1)

const localItems = computed(() => getOrganizationItems(organization.id, { includeChildren: true })
  .filter(item => !isOpenDataView.value || item.isOpenData)
  .sort((a, b) => b.modified.localeCompare(a.modified)))

const items = computed(() => (databaseRows.value
  ? databaseRows.value.map(toCatalogItem)
  : localItems.value)
  .sort((a, b) => b.modified.localeCompare(a.modified)))

const pageItems = computed(() => items.value.slice((currentPage.value - 1) * PAGE_SIZE, currentPage.value * PAGE_SIZE))
const rangeText = computed(() => {
  const first = (currentPage.value - 1) * PAGE_SIZE + 1
  const last = Math.min(currentPage.value * PAGE_SIZE, items.value.length)
  return `Showing ${first}–${last} of ${formatNumber(items.value.length)}`
})

watch([isOpenDataView, databaseRows], () => {
  currentPage.value = 1
})

const ownCount = computed(() => items.value.filter(item => item.publisherId === organization.id).length)

const typeCounts = computed(() => (Object.keys(itemTypes) as (keyof typeof itemTypes)[])
  .map(type => ({
    type,
    label: itemTypes[type].labelPlural ?? itemTypes[type].label,
    icon: itemTypes[type].icon!,
    count: items.value.filter(item => item.type === type).length,
    to: `/search?org=${publisherIds.value.join(',')}&type=${type}`
  }))
  .filter(entry => entry.count > 0))

// Metadata quality: average of the published entries and the five MQA dimensions (curated entries, which
// carry the quality details; the database records only have a total score)
const qualityItems = computed(() => localItems.value)
const averageQuality = computed(() => items.value.length
  ? Math.round(items.value.reduce((sum, item) => sum + item.qualityScore, 0) / items.value.length)
  : 0)
const qualityRating = computed(() => getQualityRating(averageQuality.value))
const qualityDims = computed(() => averageBreakdown(qualityItems.value, () => organization.level === 'federal'))

const orgShowcases = computed(() => getShowcasesForOrganization(organization.id))

/** Contact for questions about the data: the most frequent contact point of the entries */
const contact = computed(() => {
  const counts = new Map<string, { name: string, email: string, n: number }>()
  localItems.value.forEach((item) => {
    const entry = counts.get(item.contactPoint.email) ?? { ...item.contactPoint, n: 0 }
    entry.n++
    counts.set(item.contactPoint.email, entry)
  })
  return [...counts.values()].sort((a, b) => b.n - a.n)[0]
})

const breadcrumb = computed<BreadcrumbItem[]>(() => [
  { label: 'Organisations', icon: 'i-lucide-building-2', to: '/organisations' },
  ...(parent.value ? [{ label: parent.value.shortName, to: `/organisations/${parent.value.id}` }] : []),
  { label: organization.shortName }
])

useSeoMeta({ title: organization.name, description: organization.description })
</script>

<template>
  <UContainer class="pb-16">
    <UBreadcrumb :items="breadcrumb" class="pt-6" :ui="{ list: 'flex-wrap' }" />

    <div class="flex flex-col gap-4 pt-4 sm:flex-row sm:items-start">
      <UAvatar :alt="organization.initials ?? organization.shortName" :text="organization.initials ?? organization.shortName" size="3xl" />
      <div class="min-w-0 flex-1">
        <h1 class="text-2xl font-bold text-highlighted sm:text-3xl">
          {{ organization.name }}
        </h1>
        <p class="mt-1 text-sm text-muted">
          {{ adminLevels[organization.level].label }}<template v-if="organization.canton">
            · Canton {{ organization.canton }}
          </template>
        </p>
        <p v-if="organization.description" class="mt-3 text-toned">
          {{ organization.description }}
        </p>
        <div class="mt-4 flex flex-wrap gap-2">
          <UButton
            label="Website"
            icon="i-lucide-external-link"
            :to="organization.website"
            target="_blank"
            color="neutral"
            variant="outline"
            size="sm"
          />
        </div>
      </div>
    </div>

    <div class="grid gap-8 pt-8 lg:grid-cols-3 lg:items-start">
      <div class="flex min-w-0 flex-col gap-8 lg:col-span-2">
        <section v-if="typeCounts.length" aria-labelledby="org-resources-title" class="flex flex-col gap-4">
          <h2 id="org-resources-title" class="text-lg font-semibold text-highlighted">
            Published resources
          </h2>
          <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <UPageCard
              v-for="entry in typeCounts"
              :key="entry.type"
              :title="formatNumber(entry.count)"
              :description="entry.label"
              :icon="entry.icon"
              :to="entry.to"
              variant="outline"
              :ui="{ title: 'text-2xl' }"
            />
          </div>
        </section>

        <section v-if="orgShowcases.own.length || orgShowcases.byUsers.length" aria-labelledby="org-showcases-title" class="flex flex-col gap-4">
          <h2 id="org-showcases-title" class="flex items-center gap-1 text-lg font-semibold text-highlighted">
            Showcases
            <CatalogTermHelp term="showcase" />
          </h2>
          <div v-if="orgShowcases.own.length" class="flex flex-col gap-3">
            <h3 class="font-medium text-toned">
              By {{ organization.shortName }}
            </h3>
            <div class="grid gap-4 sm:grid-cols-2">
              <ShowcaseCard v-for="showcase in orgShowcases.own" :key="showcase.id" :showcase="showcase" />
            </div>
          </div>
          <div v-if="orgShowcases.byUsers.length" class="flex flex-col gap-3">
            <h3 class="font-medium text-toned">
              By data users, with data of {{ organization.shortName }}
            </h3>
            <div class="grid gap-4 sm:grid-cols-2">
              <ShowcaseCard v-for="showcase in orgShowcases.byUsers" :key="showcase.id" :showcase="showcase" />
            </div>
          </div>
        </section>

        <section aria-labelledby="org-entries-title" class="flex flex-col gap-4">
          <h2 id="org-entries-title" class="text-lg font-semibold text-highlighted">
            Entries ({{ formatNumber(items.length) }})
          </h2>

          <div v-if="pageItems.length" class="flex flex-col gap-4">
            <CatalogResultCard v-for="item in pageItems" :key="item.id" :item="item" />
          </div>

          <div v-if="items.length > PAGE_SIZE" class="flex flex-col items-center gap-3 pt-2">
            <UPagination
              v-model:page="currentPage"
              :total="items.length"
              :items-per-page="PAGE_SIZE"
              :sibling-count="1"
            />
            <p class="text-sm text-muted">
              {{ rangeText }}
            </p>
          </div>

          <UEmpty
            v-if="!items.length"
            icon="i-lucide-database"
            title="No entries"
            description="This organisation has no published entries in the current view."
            variant="naked"
            class="py-12"
          />
        </section>
      </div>

      <div class="flex flex-col gap-6">
        <UCard v-if="qualityItems.length">
          <template #header>
            <h2 class="flex items-center gap-1 font-semibold text-highlighted">
              Metadata quality
              <CatalogTermHelp term="metadata-quality" />
            </h2>
          </template>
          <div class="flex flex-wrap items-center gap-2">
            <UBadge :label="qualityRating.label" :color="qualityRating.color" variant="subtle" />
            <span class="text-sm text-muted">{{ formatNumber(averageQuality) }} of {{ QUALITY_MAX }} points on average</span>
          </div>
          <QualityDimensions :breakdown="qualityDims" class="mt-4" />
        </UCard>

        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              Organisation data
            </h2>
          </template>

          <dl class="grid grid-cols-1 gap-x-4 gap-y-3 text-sm sm:grid-cols-[auto_1fr] lg:grid-cols-1 xl:grid-cols-[auto_1fr]">
            <dt class="font-medium text-toned">
              Administrative level
            </dt>
            <dd class="text-muted">
              {{ adminLevels[organization.level].label }}
            </dd>

            <dt class="font-medium text-toned">
              Entries of this unit
            </dt>
            <dd class="text-muted">
              {{ formatNumber(ownCount) }}
            </dd>

            <template v-if="parent">
              <dt class="font-medium text-toned">
                Part of
              </dt>
              <dd>
                <ULink :to="`/organisations/${parent.id}`" class="text-muted underline-offset-2 hover:underline">
                  {{ parent.name }}
                </ULink>
              </dd>
            </template>

            <dt class="font-medium text-toned">
              Identifier
            </dt>
            <dd class="font-mono text-muted">
              {{ organization.id }}
            </dd>

            <template v-if="organization.canton">
              <dt class="font-medium text-toned">
                Canton
              </dt>
              <dd class="text-muted">
                {{ organization.canton }}
              </dd>
            </template>

            <template v-if="contact">
              <dt class="font-medium text-toned">
                Contact for data questions
              </dt>
              <dd class="min-w-0 text-muted">
                {{ contact.name }}<br>
                <ULink :to="`mailto:${contact.email}`" class="break-all text-primary underline underline-offset-2 hover:decoration-2">{{ contact.email }}</ULink>
              </dd>
            </template>
          </dl>
        </UCard>

        <UCard v-if="children.length">
          <template #header>
            <h2 class="font-semibold text-highlighted">
              Sub-units ({{ children.length }})
            </h2>
          </template>

          <ul class="flex flex-col gap-1">
            <li v-for="child in children" :key="child.id">
              <ULink
                :to="`/organisations/${child.id}`"
                class="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-elevated/50"
              >
                <span class="truncate text-toned">{{ child.name }}</span>
                <UIcon name="i-lucide-arrow-right" class="size-3.5 shrink-0 text-dimmed" />
              </ULink>
            </li>
          </ul>
        </UCard>
      </div>
    </div>
  </UContainer>
</template>
