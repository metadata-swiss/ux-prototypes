<script setup lang="ts">
import type { BreadcrumbItem } from '@nuxt/ui'
import { adminLevels, QUALITY_MAX, resourceTypes } from '~/data/vocabularies'

// Organisation detail page: description, sub-units, parent and the published resources (FR-31).
// Team review, 9 December 2026: the logo of the organisation, the six resource types (data models and mapping
// tables included) and a link to the filtered search instead of a list of all entries (as in the wireframe
// metadata-swiss-organisation-detail.html: "34 Datensätze anzeigen – opens the search with the organisation filter").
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

const localItems = computed(() => getOrganizationItems(organization.id, { includeChildren: true })
  .filter(item => !isOpenDataView.value || item.isOpenData))

/** Entries for the counts: from the database (with imported records) or the curated entries */
const items = computed(() => databaseRows.value ? databaseRows.value.map(toCatalogItem) : localItems.value)

/** The search with the organisation filter (sub-units included) */
const searchLink = computed(() => `/search?org=${publisherIds.value.join(',')}`)

const ownCount = computed(() => items.value.filter(item => item.publisherId === organization.id).length)

// All six resource types, also those without entries (team review: "display all 6 kinds of resources")
const typeCounts = computed(() => RESOURCE_TYPE_ORDER
  .map((type) => {
    const count = items.value.filter(item => getResourceType(item) === type).length
    return {
      type,
      label: resourceTypes[type].labelPlural ?? resourceTypes[type].label,
      icon: resourceTypes[type].icon!,
      count,
      to: count ? `${searchLink.value}&type=${type}` : undefined
    }
  }))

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
      <!-- Logo of the organisation (plain image: UAvatar would crop it to a circle); without one the neutral sample
           picture fills the box (project owner, 10 December 2026) -->
      <div v-if="organization.logo" class="flex h-24 w-48 shrink-0 items-center justify-center rounded-md bg-default p-2 shadow-sm ring ring-default">
        <img :src="assetPath(organization.logo)" :alt="`Logo: ${organization.name}`" class="max-h-full max-w-full object-contain">
      </div>
      <div v-else class="h-24 w-48 shrink-0 overflow-hidden rounded-md shadow-sm">
        <img :src="assetPath(SAMPLE_IMAGE)" alt="" class="size-full object-cover">
      </div>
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

    <div class="grid grid-cols-1 gap-8 pt-8 lg:grid-cols-3 lg:items-start">
      <div class="flex min-w-0 flex-col gap-8 lg:col-span-2">
        <section aria-labelledby="org-resources-title" class="flex flex-col gap-4">
          <div class="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="org-resources-title" class="text-lg font-semibold text-highlighted">
                Published resources
              </h2>
              <p class="text-sm text-muted">
                The entries are in the search, with the filter “Organisation” already set{{ children.length ? ' (sub-units included)' : '' }}.
              </p>
            </div>
            <UButton
              v-if="items.length"
              :label="`Show all ${formatNumber(items.length)} entries`"
              trailing-icon="i-lucide-arrow-right"
              :to="searchLink"
              class="w-full justify-center sm:w-auto"
            />
          </div>
          <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <template v-for="entry in typeCounts" :key="entry.type">
              <UPageCard
                v-if="entry.to"
                :title="formatNumber(entry.count)"
                :description="entry.label"
                :icon="entry.icon"
                :to="entry.to"
                variant="outline"
                :ui="{ title: 'text-2xl' }"
              />
              <!-- Resource types without entries stay visible, without a link -->
              <UPageCard
                v-else
                title="0"
                :description="`${entry.label} – none yet`"
                :icon="entry.icon"
                variant="soft"
                :ui="{ title: 'text-2xl text-muted', description: 'text-muted', leadingIcon: 'text-dimmed' }"
              />
            </template>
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
