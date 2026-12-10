<script setup lang="ts">
// Organisations: list with hierarchy (federal / cantonal / communal / other).
// Reference: context/sources/Layouts/opendata-organisationen.html and odsn-orglist.png (FR-31): name search,
// level filter, list or network, quality and number of showcases per organisation.
import { adminLevels } from '~/data/vocabularies'

definePageMeta({ layout: 'portal' })

useSeoMeta({ title: 'Organisations', description: 'Organisations that publish data on metadata.swiss.' })

const { organizations, getOrganizationItems, getShowcasesForOrganization, getQualityRating } = useCatalog()
const { isOpenDataView } = useCatalogueView()
const { stats } = useCatalogueDatabase()

// Counts come from the database when it is available (includes imported opendata.swiss records)
const { data: databaseStats } = useAsyncData(
  'organisation-stats',
  () => stats(isOpenDataView.value),
  { watch: [isOpenDataView], default: () => undefined }
)

const databaseCounts = computed(() => databaseStats.value
  ? new Map(databaseStats.value.byOrganization.map(entry => [entry.value, entry.count]))
  : undefined)

const levelFilter = ref<string>('all')
const nameFilter = ref('')

/** Average quality of the curated entries of an organisation and its sub-units (undefined without entries) */
function qualityOf(id: string) {
  const items = getOrganizationItems(id, { includeChildren: true })
  if (!items.length) {
    return undefined
  }
  const average = Math.round(items.reduce((sum, item) => sum + item.qualityScore, 0) / items.length)
  return { average, rating: getQualityRating(average) }
}

function showcaseCount(id: string) {
  const { own, byUsers } = getShowcasesForOrganization(id)
  return own.length + byUsers.length
}

// List or network view (wireframe: "☰ Liste" / "◎ Netzwerk")
const view = ref<'list' | 'network'>('list')

const levelOptions = [
  { label: 'All levels', value: 'all' },
  { label: 'Confederation', value: 'federal' },
  { label: 'Cantons', value: 'cantonal' },
  { label: 'Municipalities', value: 'communal' },
  { label: 'Other', value: 'other' }
]

/** Number of published entries per organisation, respecting the catalogue view */
function countFor(id: string) {
  const counts = databaseCounts.value
  if (counts) {
    return counts.get(id) ?? 0
  }
  return getOrganizationItems(id).filter(item => !isOpenDataView.value || item.isOpenData).length
}

// Organisations that only appear in the imported records are added from the database counts
const allOrganizations = computed(() => {
  const counts = databaseCounts.value
  if (!counts) {
    return organizations
  }
  const known = new Set(organizations.map(org => org.id))
  const extra = [...counts.keys()]
    .filter(id => !known.has(id))
    .map(id => ({
      id,
      name: id,
      shortName: id,
      level: 'other' as const,
      website: '',
      description: undefined as string | undefined,
      parentId: undefined as string | undefined,
      initials: id.slice(0, 2).toUpperCase(),
      logo: undefined as string | undefined
    }))
  return [...organizations, ...extra]
})

const roots = computed(() => allOrganizations.value.filter(org => !org.parentId))

const groups = computed(() => {
  const byLevel = levelFilter.value === 'all'
    ? roots.value
    : roots.value.filter(org => org.level === levelFilter.value)
  // The name search also finds an organisation through one of its sub-units
  const term = nameFilter.value.trim().toLowerCase()
  const filtered = term
    ? byLevel.filter(org => [org, ...allOrganizations.value.filter(child => child.parentId === org.id)]
        .some(entry => `${entry.name} ${entry.shortName}`.toLowerCase().includes(term)))
    : byLevel

  return filtered
    .map(org => ({
      ...org,
      count: countFor(org.id),
      quality: qualityOf(org.id),
      showcases: showcaseCount(org.id),
      children: allOrganizations.value
        .filter(child => child.parentId === org.id)
        .map(child => ({ ...child, count: countFor(child.id) }))
    }))
    .filter(org => org.count > 0 || org.children.some(child => child.count > 0))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'en'))
})

const totalOrganisations = computed(() => databaseStats.value?.organisations
  ?? allOrganizations.value.filter(org => countFor(org.id) > 0).length)
const totalEntries = computed(() => databaseStats.value?.total
  ?? allOrganizations.value.reduce((sum, org) => sum + countFor(org.id), 0))
</script>

<template>
  <UContainer class="pb-16">
    <UPageHeader
      title="Organisations"
      description="All organisations that publish data on metadata.swiss – from federal offices to cantons and municipalities."
    />

    <div class="flex flex-wrap items-center gap-x-6 gap-y-2 py-6 text-sm text-muted">
      <span class="flex items-center gap-1.5">
        <UIcon name="i-lucide-building-2" class="size-4" />
        {{ formatNumber(totalOrganisations) }} organisations
      </span>
      <span class="flex items-center gap-1.5">
        <UIcon name="i-lucide-database" class="size-4" />
        {{ formatNumber(totalEntries) }} entries
      </span>
    </div>

    <div class="flex flex-wrap items-center gap-3 pb-6">
      <UInput
        v-model="nameFilter"
        icon="i-lucide-search"
        placeholder="Search by name"
        class="w-full sm:w-64"
        aria-label="Search organisations by name"
      />
      <USelect
        v-model="levelFilter"
        :items="levelOptions"
        icon="i-lucide-filter"
        class="w-56"
        aria-label="Filter by administrative level"
      />

      <UFieldGroup size="sm" aria-label="View: list or network">
        <UButton
          label="List"
          icon="i-lucide-list"
          v-bind="toggleButtonProps(view === 'list')"
          :aria-pressed="view === 'list'"
          @click="view = 'list'"
        />
        <UButton
          label="Network"
          icon="i-lucide-network"
          v-bind="toggleButtonProps(view === 'network')"
          :aria-pressed="view === 'network'"
          @click="view = 'network'"
        />
      </UFieldGroup>
    </div>

    <OrganisationNetwork v-if="view === 'network' && groups.length" :groups="groups" class="pb-8" />

    <div v-if="groups.length && view === 'list'" class="flex flex-col gap-4">
      <UCard v-for="org in groups" :key="org.id">
        <div class="flex flex-col gap-4">
          <div class="flex items-start gap-3">
            <!-- Logo (team review, 9 December 2026); without one the neutral sample picture (10 December 2026) -->
            <div class="flex h-12 w-24 shrink-0 items-center justify-center overflow-hidden rounded-sm">
              <img
                v-if="org.logo"
                :src="assetPath(org.logo)"
                alt=""
                class="max-h-full max-w-full object-contain"
              >
              <img
                v-else
                :src="assetPath(SAMPLE_IMAGE)"
                alt=""
                class="size-full object-cover"
              >
            </div>
            <div class="min-w-0 flex-1">
              <ULink :to="`/organisations/${org.id}`" class="font-semibold text-highlighted hover:underline">
                {{ org.name }}
              </ULink>
              <p class="text-sm text-muted">
                {{ adminLevels[org.level].label }} · {{ formatNumber(org.count) }} {{ org.count === 1 ? 'entry' : 'entries' }}<template v-if="org.showcases">
                  · {{ org.showcases }} {{ org.showcases === 1 ? 'showcase' : 'showcases' }}
                </template>
              </p>
              <UBadge
                v-if="org.quality"
                :label="`Quality: ${org.quality.rating.label} (${org.quality.average})`"
                :color="org.quality.rating.color"
                variant="subtle"
                size="sm"
                class="mt-1"
              />
              <p v-if="org.description" class="mt-1 text-sm text-toned">
                {{ org.description }}
              </p>
            </div>
            <UButton
              label="Open"
              trailing-icon="i-lucide-arrow-right"
              :to="`/organisations/${org.id}`"
              color="neutral"
              variant="outline"
              size="sm"
              class="shrink-0"
            />
          </div>

          <div v-if="org.children.length" class="border-t border-default pt-3">
            <p class="mb-2 text-xs font-medium uppercase tracking-wide text-dimmed">
              Sub-units
            </p>
            <ul class="flex flex-col gap-1">
              <li v-for="child in org.children" :key="child.id">
                <ULink
                  :to="`/organisations/${child.id}`"
                  class="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-elevated/50"
                >
                  <span class="flex min-w-0 items-center gap-2">
                    <UIcon name="i-lucide-corner-down-right" class="size-3.5 shrink-0 text-dimmed" />
                    <span class="truncate text-toned">{{ child.name }}</span>
                  </span>
                  <span class="shrink-0 text-muted">{{ formatNumber(child.count) }}</span>
                </ULink>
              </li>
            </ul>
          </div>
        </div>
      </UCard>
    </div>

    <UEmpty
      v-else-if="!groups.length"
      icon="i-lucide-building-2"
      title="No organisations found"
      description="Choose another administrative level or search for another name."
      variant="naked"
      class="py-16"
    />
  </UContainer>
</template>
