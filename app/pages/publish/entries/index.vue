<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { CatalogItem, PublicationStatus, RegistrationStatus } from '~/types/catalog'
import { itemTypes, publicationLevels, publicationStatuses, registrationStatuses } from '~/data/vocabularies'

// My entries: all entries of my organisation with status, quality and filters (FR-19, FR-30).
// Reference: context/sources/Layouts/my-mds.html, section "My resources"
useSeoMeta({ title: 'My entries' })

const route = useRoute()
const router = useRouter()
const { organization, canManageOrganisation } = usePrototype()
const { getOrganizationItems, getQualityRating, hasBrokenLink, getTypeLabel, getTypeIcon } = useCatalog()
const { withEdits, save: saveEdit } = useEntryEdits()

const orgId = computed(() => organization.value?.id)

// Entry edits live in the browser, so they are applied after mounting (avoids hydration mismatches)
const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})

// Changes made in the entry editor are applied, so that the list shows the current state
const items = computed(() => orgId.value
  ? getOrganizationItems(orgId.value, { includeChildren: true, includeUnpublished: true }).map(item => isMounted.value ? withEdits(item) : item)
  : [])

// --- filters (kept in the URL so that links from the dashboard work) ----------------------------
const statusFilter = computed({
  get: () => (typeof route.query.status === 'string' ? route.query.status : 'all'),
  set: value => router.replace({ query: { ...route.query, status: value === 'all' ? undefined : value } })
})

const typeFilter = computed({
  get: () => (typeof route.query.type === 'string' ? route.query.type : 'all'),
  set: value => router.replace({ query: { ...route.query, type: value === 'all' ? undefined : value } })
})

const statusOptions = [
  { label: 'All statuses', value: 'all' },
  ...(Object.keys(publicationStatuses) as PublicationStatus[]).map(status => ({ label: publicationStatuses[status].label, value: status }))
]

const typeOptions = computed(() => [
  { label: 'All types', value: 'all' },
  ...Object.entries(itemTypes).map(([value, entry]) => ({ label: entry.labelPlural ?? entry.label, value }))
])

const filtered = computed(() => items.value.filter(item =>
  (statusFilter.value === 'all' || item.publicationStatus === statusFilter.value)
  && (typeFilter.value === 'all' || item.type === typeFilter.value)
))

// --- bulk actions (FR-19) -----------------------------------------------------------------------
// Changes are saved as entry edits (useEntryEdits, md- prefix), so that they also appear on the detail page
// and the dashboard, and "Reset demo data" clears them.

const selected = ref<Record<string, boolean>>({})
// A selection only applies to the rows that are visible: changing a filter clears it
watch([statusFilter, typeFilter], () => {
  selected.value = {}
})
const selectedIds = computed(() => filtered.value.map(item => item.id).filter(id => selected.value[id]))
const selectedCount = computed(() => selectedIds.value.length)

const allSelected = computed({
  get: () => filtered.value.length > 0 && filtered.value.every(item => selected.value[item.id]),
  set: (value: boolean) => {
    const next: Record<string, boolean> = { ...selected.value }
    filtered.value.forEach((item) => {
      next[item.id] = value
    })
    selected.value = next
  }
})

const rows = filtered

const toast = useToast()

function applyBulk(change: { publicationStatus?: PublicationStatus, registrationStatus?: RegistrationStatus }, label: string) {
  selectedIds.value.forEach((id) => {
    saveEdit(id, change)
  })
  toast.add({
    title: `${label} for ${selectedCount.value} ${selectedCount.value === 1 ? 'entry' : 'entries'}`,
    description: 'The change is stored in this browser only. In the real platform it would be saved in the catalogue.',
    icon: 'i-lucide-check',
    color: 'success'
  })
  selected.value = {}
}

const bulkStatusOptions = (Object.keys(publicationStatuses) as PublicationStatus[])
  .map(status => ({ label: publicationStatuses[status].label, value: status }))

const bulkRegistrationOptions = (Object.keys(registrationStatuses) as (keyof typeof registrationStatuses)[])
  .map(status => ({ label: registrationStatuses[status].label, value: status }))

/** Labels for the toast after a bulk change */
function statusLabel(status: PublicationStatus) {
  return publicationStatuses[status]?.label ?? status
}

function registrationLabel(status: string) {
  return registrationStatuses[status as keyof typeof registrationStatuses]?.label ?? status
}

const columns = computed<TableColumn<CatalogItem>[]>(() => [
  {
    id: 'select',
    header: () => h(resolveComponent('UCheckbox'), {
      'modelValue': allSelected.value,
      'onUpdate:modelValue': (value: boolean) => {
        allSelected.value = value
      },
      'aria-label': 'Select all entries'
    }),
    cell: ({ row }) => h(resolveComponent('UCheckbox'), {
      'modelValue': Boolean(selected.value[row.original.id]),
      'onUpdate:modelValue': (value: boolean) => {
        selected.value = { ...selected.value, [row.original.id]: value }
      },
      'aria-label': `Select ${row.original.title}`
    })
  },
  {
    accessorKey: 'title',
    header: 'Title',
    cell: ({ row }) => h('div', { class: 'flex items-start justify-between gap-2' }, [
      h('div', { class: 'flex min-w-0 flex-col gap-0.5' }, [
        h(resolveComponent('ULink'), { to: `/catalogue/${row.original.id}`, class: 'font-medium text-highlighted hover:underline' }, () => row.original.title),
        h('span', { class: 'flex items-center gap-1 text-xs text-muted' }, [
          h(resolveComponent('UIcon'), { 'name': getTypeIcon(row.original), 'class': 'size-3.5 shrink-0', 'aria-hidden': 'true' }),
          getTypeLabel(row.original)
        ])
      ]),
      h(resolveComponent('UButton'), {
        'label': 'Edit',
        'icon': 'i-lucide-pencil',
        'to': `/publish/entries/${row.original.id}`,
        'color': 'neutral',
        'variant': 'ghost',
        'size': 'xs',
        'aria-label': `Edit ${row.original.title}`
      })
    ])
  },
  {
    accessorKey: 'publicationStatus',
    header: 'Status',
    cell: ({ row }) => h(resolveComponent('UBadge'), {
      label: publicationStatuses[row.original.publicationStatus].label,
      color: publicationStatuses[row.original.publicationStatus].color,
      variant: 'subtle',
      size: 'sm'
    })
  },
  {
    id: 'registration',
    header: 'Registration',
    cell: ({ row }) => row.original.registrationStatus
      ? h(resolveComponent('UBadge'), {
          label: registrationStatuses[row.original.registrationStatus].label,
          color: registrationStatuses[row.original.registrationStatus].color,
          variant: 'subtle',
          size: 'sm'
        })
      : h('span', { class: 'text-dimmed' }, '–')
  },
  {
    id: 'publicationLevel',
    header: 'Visibility',
    cell: ({ row }) => h(resolveComponent('UBadge'), {
      label: publicationLevels[row.original.publicationLevel ?? 'public'].label,
      icon: publicationLevels[row.original.publicationLevel ?? 'public'].icon,
      color: publicationLevels[row.original.publicationLevel ?? 'public'].color,
      variant: 'subtle',
      size: 'sm'
    })
  },
  {
    id: 'quality',
    header: 'Quality',
    cell: ({ row }) => {
      const rating = getQualityRating(row.original.qualityScore)
      return h('div', { class: 'flex flex-col gap-0.5' }, [
        h('span', { class: 'text-sm text-toned' }, `${row.original.qualityScore} of 405`),
        h('span', { class: 'text-xs text-muted' }, rating.label)
      ])
    }
  },
  {
    id: 'issues',
    header: 'Issues',
    cell: ({ row }) => hasBrokenLink(row.original)
      ? h(resolveComponent('UBadge'), { label: 'Broken link', icon: 'i-lucide-circle-x', color: 'error', variant: 'subtle', size: 'sm' })
      : h('span', { class: 'text-dimmed' }, '–')
  },
  {
    accessorKey: 'modified',
    header: 'Last modified',
    cell: ({ row }) => h('span', { class: 'text-sm text-muted' }, formatDate(row.original.modified))
  }
])
</script>

<template>
  <UDashboardPanel id="publish-entries">
    <template #header>
      <UDashboardNavbar title="My entries">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
        <template #right>
          <UButton
            label="New entry"
            icon="i-lucide-square-plus"
            to="/publish/new"
            size="sm"
          />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-col gap-6">
        <div>
          <h1 class="text-xl font-semibold text-highlighted">
            Entries of {{ organization?.name ?? 'your organisation' }}
          </h1>
          <p class="mt-1 text-sm text-muted">
            {{ items.length }} {{ items.length === 1 ? 'entry' : 'entries' }}, including drafts and entries in review.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <USelect
            v-model="statusFilter"
            :items="statusOptions"
            icon="i-lucide-filter"
            class="w-48"
            aria-label="Filter by status"
          />
          <USelect
            v-model="typeFilter"
            :items="typeOptions"
            icon="i-lucide-shapes"
            class="w-48"
            aria-label="Filter by type"
          />
          <span class="text-sm text-muted">
            {{ filtered.length }} {{ filtered.length === 1 ? 'entry' : 'entries' }}
          </span>
        </div>

        <div v-if="selectedCount" class="flex flex-wrap items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 p-3">
          <span class="text-sm font-medium text-toned">
            {{ selectedCount }} selected
          </span>

          <USelect
            :items="bulkStatusOptions"
            placeholder="Set status…"
            size="sm"
            class="w-44"
            aria-label="Set publication status for the selected entries"
            @update:model-value="(value: PublicationStatus) => applyBulk({ publicationStatus: value }, `Status set to ${statusLabel(value)}`)"
          />
          <!-- Registration status: decided by the local data steward; submitters propose changes instead (FR-49) -->
          <USelect
            v-if="canManageOrganisation"
            :items="bulkRegistrationOptions"
            placeholder="Set registration…"
            size="sm"
            class="w-48"
            aria-label="Set registration status for the selected entries"
            @update:model-value="(value: string) => applyBulk({ registrationStatus: value as RegistrationStatus }, `Registration set to ${registrationLabel(value)}`)"
          />
          <UButton
            label="Clear selection"
            color="neutral"
            variant="ghost"
            size="sm"
            @click="selected = {}"
          />
        </div>

        <UTable
          v-if="rows.length"
          tabindex="0"
          :data="rows"
          :columns="columns"
          class="rounded-lg border border-default"
        />

        <UEmpty
          v-else
          icon="i-lucide-database"
          title="No entries match the filters"
          description="Choose another status or type to see entries."
          variant="naked"
          class="py-12"
        />
      </div>
    </template>
  </UDashboardPanel>
</template>
