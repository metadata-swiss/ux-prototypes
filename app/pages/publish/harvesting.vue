<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { HarvestSource } from '~/types/catalog'

import { STORAGE_PREFIX } from '~/composables/usePrototype'
import { harvestStatuses } from '~/data/vocabularies'

// Harvesting: automatically imported catalogues with schedule, last run and error messages (FR-20, FR-30).
// Managed by the local data steward of an organisation and by the platform administration (permission matrix).
// Reference: context/sources/Layouts/my-mds.html ("Harvester") and my-ogd-lds.html (job history, "Reharvest").
useSeoMeta({ title: 'Harvesting' })

const { organization, role } = usePrototype()
const { catalog, harvestSources, getOrganizationItems, getOrganization } = useCatalog()
const toast = useToast()

const orgId = computed(() => organization.value?.id)
const isPlatform = computed(() => role.value === 'jim')

// The platform administrator sees every harvester; a local data steward the ones of the own organisation
const sources = computed(() => isPlatform.value
  ? harvestSources
  : orgId.value
    ? harvestSources.filter(source => source.organizationId === orgId.value || getOrganization(source.organizationId)?.parentId === orgId.value)
    : [])

// --- job history and manual runs (simulated) -----------------------------------------------------
interface HarvestJob {
  sourceId: string
  started: string
  durationSeconds: number
  result: HarvestSource['status']
  created: number
  updated: number
  skipped: number
  message?: string
}

const manualRuns = useLocalStorage<HarvestJob[]>(`${STORAGE_PREFIX}harvest-runs`, [])
const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})

/** The last scheduled runs, derived from the last run of the source (fictional) */
function scheduledJobs(source: HarvestSource): HarvestJob[] {
  const step = source.schedule.startsWith('Weekly') ? 7 : 1
  return Array.from({ length: 5 }, (_, index) => {
    const started = new Date(new Date(source.lastRun).getTime() - index * step * 86_400_000).toISOString()
    const latest = index === 0
    return {
      sourceId: source.id,
      started,
      durationSeconds: latest && source.status === 'error' ? 60 : 40 + ((source.itemCount + index * 17) % 90),
      result: latest ? source.status : 'ok',
      created: latest && source.status === 'error' ? 0 : (index * 3 + source.itemCount) % 4,
      updated: latest && source.status === 'error' ? 0 : (source.itemCount + index * 7) % 25,
      skipped: latest && source.status === 'warning' ? 3 : 0,
      message: latest ? source.message : undefined
    }
  })
}

function jobsOf(source: HarvestSource) {
  const manual = isMounted.value ? manualRuns.value.filter(job => job.sourceId === source.id) : []
  return [...manual, ...scheduledJobs(source)].sort((a, b) => b.started.localeCompare(a.started)).slice(0, 6)
}

const running = ref<string>()

async function reharvest(source: HarvestSource) {
  running.value = source.id
  await new Promise(resolve => setTimeout(resolve, 1200))
  running.value = undefined
  // The prototype does not call the source: a source with an error fails again, the others succeed
  const job: HarvestJob = {
    sourceId: source.id,
    started: new Date().toISOString(),
    durationSeconds: source.status === 'error' ? 60 : 35,
    result: source.status === 'error' ? 'error' : 'ok',
    created: 0,
    updated: source.status === 'error' ? 0 : 2,
    skipped: source.status === 'warning' ? 3 : 0,
    message: source.status === 'error' ? source.message : undefined
  }
  manualRuns.value = [job, ...manualRuns.value]
  toast.add({
    title: job.result === 'error' ? 'Import failed again' : 'Import finished',
    description: job.result === 'error' ? 'The source still does not respond. Contact the operator of the source.' : `${job.updated} entries updated.`,
    icon: job.result === 'error' ? 'i-lucide-circle-x' : 'i-lucide-circle-check',
    color: job.result === 'error' ? 'error' : 'success'
  })
}

const jobColumns: TableColumn<HarvestJob>[] = [
  { id: 'started', header: 'Started', cell: ({ row }) => h('span', { class: 'text-toned' }, formatDateTime(row.original.started)) },
  { id: 'duration', header: 'Duration', cell: ({ row }) => h('span', { class: 'text-muted' }, duration(row.original.durationSeconds)) },
  {
    id: 'result',
    header: 'Result',
    cell: ({ row }) => h(resolveComponent('UBadge'), { label: statusLabels[row.original.result].label, color: statusLabels[row.original.result].color, variant: 'subtle', size: 'sm' })
  },
  { id: 'counts', header: 'New · updated · skipped', cell: ({ row }) => h('span', { class: 'text-muted' }, `${row.original.created} · ${row.original.updated} · ${row.original.skipped}`) }
]

function duration(seconds: number) {
  return seconds >= 60 ? `${Math.floor(seconds / 60)} min ${seconds % 60} s` : `${seconds} s`
}

// Imported entries of the sources shown (for the platform administrator: of all sources)
const importedCount = computed(() => {
  if (isPlatform.value) {
    return catalog.filter(item => item.source === 'harvested').length
  }
  return orgId.value
    ? getOrganizationItems(orgId.value, { includeChildren: true, includeUnpublished: true })
      .filter(item => item.source === 'harvested').length
    : 0
})

const statusLabels = harvestStatuses

const columns: TableColumn<HarvestSource>[] = [
  {
    accessorKey: 'name',
    header: 'Source',
    cell: ({ row }) => h('div', { class: 'flex flex-col gap-0.5' }, [
      h('span', { class: 'font-medium text-highlighted' }, row.original.name),
      h('span', { class: 'text-xs text-muted' }, row.original.url)
    ])
  },
  {
    id: 'organisation',
    header: 'Organisation',
    cell: ({ row }) => h('span', { class: 'text-sm text-muted' }, getOrganization(row.original.organizationId)?.shortName ?? '–')
  },
  { accessorKey: 'type', header: 'Format' },
  { accessorKey: 'schedule', header: 'Schedule' },
  {
    accessorKey: 'lastRun',
    header: 'Last run',
    cell: ({ row }) => h('span', { class: 'text-sm text-muted' }, formatDateTime(row.original.lastRun))
  },
  {
    accessorKey: 'itemCount',
    header: 'Entries',
    cell: ({ row }) => h('span', { class: 'text-sm text-muted' }, formatNumber(row.original.itemCount))
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => h(resolveComponent('UBadge'), {
      label: statusLabels[row.original.status].label,
      color: statusLabels[row.original.status].color,
      variant: 'subtle',
      size: 'sm'
    })
  }
]
</script>

<template>
  <UDashboardPanel id="publish-harvesting">
    <template #header>
      <UDashboardNavbar title="Harvesting">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-col gap-6">
        <div>
          <h1 class="text-xl font-semibold text-highlighted">
            Harvesting
          </h1>
          <p class="mt-1 text-sm text-muted">
            Catalogues that are imported automatically into metadata.swiss. Changes are made in the source catalogue and appear here after the next import.
          </p>
        </div>

        <UAlert
          v-if="!sources.length"
          icon="i-lucide-info"
          color="neutral"
          variant="subtle"
          title="No harvester for this organisation"
          description="Entries of this organisation are recorded manually. Harvesting is set up by the platform administration."
        />

        <template v-else>
          <div class="grid gap-4 sm:grid-cols-3">
            <UCard>
              <p class="text-sm text-muted">
                Harvesters
              </p>
              <p class="text-2xl font-semibold text-highlighted">
                {{ sources.length }}
              </p>
            </UCard>
            <UCard>
              <p class="text-sm text-muted">
                Imported entries
              </p>
              <p class="text-2xl font-semibold text-highlighted">
                {{ formatNumber(importedCount) }}
              </p>
            </UCard>
            <UCard>
              <p class="text-sm text-muted">
                With problems
              </p>
              <p class="text-2xl font-semibold text-highlighted">
                {{ sources.filter(source => source.status !== 'ok').length }}
              </p>
            </UCard>
          </div>

          <UTable
            tabindex="0"
            :data="sources"
            :columns="columns"
            class="rounded-lg border border-default"
          />

          <h2 class="text-lg font-semibold text-highlighted">
            Job history
          </h2>

          <UCard v-for="source in sources" :key="`${source.id}-jobs`">
            <template #header>
              <div class="flex flex-wrap items-center gap-2">
                <UIcon
                  :name="source.status === 'ok' ? 'i-lucide-circle-check' : source.status === 'error' ? 'i-lucide-circle-x' : 'i-lucide-triangle-alert'"
                  class="size-4"
                  :class="source.status === 'ok' ? 'text-success' : source.status === 'error' ? 'text-error' : 'text-warning'"
                />
                <h3 class="font-semibold text-highlighted">
                  {{ source.name }}
                </h3>
                <span class="text-sm text-muted">{{ source.type }} · {{ source.schedule }}</span>
                <UButton
                  label="Run the import now"
                  icon="i-lucide-refresh-cw"
                  :loading="running === source.id"
                  color="neutral"
                  variant="outline"
                  size="sm"
                  class="ms-auto"
                  @click="reharvest(source)"
                />
              </div>
            </template>

            <UAlert
              v-if="source.message"
              class="mb-4"
              :color="source.status === 'error' ? 'error' : 'warning'"
              variant="subtle"
              :icon="source.status === 'error' ? 'i-lucide-circle-x' : 'i-lucide-triangle-alert'"
              :title="source.message"
              description="Entries that were imported earlier stay visible in the catalogue. The platform administration has been informed."
            />

            <UTable
              tabindex="0"
              role="region"
              :aria-label="`Job history of ${source.name}`"
              :data="jobsOf(source)"
              :columns="jobColumns"
            />
          </UCard>
        </template>
      </div>
    </template>
  </UDashboardPanel>
</template>
