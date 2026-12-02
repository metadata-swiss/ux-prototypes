<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { MappingRow } from '~/types/catalog'
import { conceptKinds, registrationStatuses } from '~/data/vocabularies'

// Sub-resource page "Mapping relations" of a mapping table (team workshop, November 2026: mapping relations get an
// "embedded subpage" like the distribution). All mappings the prototype knows (old value → new value, kind of
// change, valid from), with a filter by text and by kind of change. The prototype has an extract (`mappingSample`).
definePageMeta({ layout: 'portal' })

const { getRelations } = useCatalog()
const { item } = await useSubresourceEntry('Mapping table not found')

if (!item.value.mappingSample?.length) {
  throw createError({ statusCode: 404, statusMessage: 'This entry has no mapping relations' })
}

const mappings = computed(() => item.value.mappingSample ?? [])
const total = computed(() => item.value.codeCount ?? mappings.value.length)
const status = computed(() => item.value.registrationStatus ? registrationStatuses[item.value.registrationStatus] : undefined)

useSeoMeta({ title: () => `Mapping relations – ${item.value.title}` })

const filter = ref('')
const ALL = 'all'
const reason = ref(ALL)
const reasons = computed(() => [
  { label: 'All kinds of change', value: ALL },
  ...[...new Set(mappings.value.map(row => row.reason).filter(Boolean))].map(value => ({ label: value!, value: value! }))
])

const shown = computed(() => {
  const term = filter.value.trim().toLowerCase()
  return mappings.value.filter(row =>
    (reason.value === ALL || row.reason === reason.value)
    && (!term || `${row.from.code} ${row.from.label} ${row.to.code} ${row.to.label}`.toLowerCase().includes(term))
  )
})

const columns: TableColumn<MappingRow>[] = [
  {
    id: 'from',
    header: 'Old value',
    cell: ({ row }) => h('span', { class: 'text-toned' }, [h('span', { class: 'font-mono' }, row.original.from.code), ` ${row.original.from.label}`])
  },
  {
    id: 'arrow',
    header: () => h('span', { class: 'sr-only' }, 'becomes'),
    cell: () => h(resolveComponent('UIcon'), { 'name': 'i-lucide-arrow-right', 'class': 'size-4 text-muted', 'aria-label': 'becomes' })
  },
  {
    id: 'to',
    header: 'New value',
    cell: ({ row }) => h('span', { class: 'text-toned' }, [h('span', { class: 'font-mono' }, row.original.to.code), ` ${row.original.to.label}`])
  },
  { accessorKey: 'reason', header: 'Change', cell: ({ row }) => h('span', { class: 'text-muted' }, row.original.reason ?? '–') },
  {
    id: 'validFrom',
    header: 'Valid from',
    cell: ({ row }) => h('span', { class: 'text-muted' }, row.original.validFrom ? formatDate(row.original.validFrom) : '–')
  }
]

/** The code lists whose versions are mapped */
const lists = computed(() => getRelations(item.value).filter(relation => relation.type === 'usesConcept').map(relation => relation.item))
</script>

<template>
  <CatalogSubpage
    :item="item"
    :title="`Mapping relations of ${item.title}`"
    description="Which old value becomes which new value, why, and from when."
    :icon="conceptKinds.mapping.icon!"
    kind="Mapping relations"
    back-anchor="content"
  >
    <section aria-labelledby="mapping-title" class="flex flex-col gap-3">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <h2 id="mapping-title" class="text-lg font-semibold text-highlighted">
          Mapping relations
        </h2>
        <div class="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <USelect
            v-model="reason"
            :items="reasons"
            aria-label="Kind of change"
            class="w-full sm:w-52"
          />
          <UInput
            v-model="filter"
            icon="i-lucide-list-filter"
            placeholder="Filter by code or name …"
            aria-label="Filter mapping relations"
            class="w-full sm:w-64"
          />
        </div>
      </div>
      <p class="text-sm text-muted" aria-live="polite">
        <template v-if="filter || reason !== ALL">
          {{ shown.length }} of {{ mappings.length }} relations shown.
        </template>
        <template v-if="total > mappings.length">
          The prototype shows an extract of {{ mappings.length }} of {{ formatNumber(total) }} relations.
        </template>
      </p>
      <UTable
        v-if="shown.length"
        tabindex="0"
        role="region"
        aria-label="Mapping relations"
        :data="shown"
        :columns="columns"
        class="rounded-lg border border-default"
      />
      <p v-else class="rounded-lg border border-dashed border-accented p-4 text-sm text-muted">
        No relation matches the filter.
      </p>
    </section>

    <template #aside>
      <section aria-labelledby="mapping-facts" class="flex flex-col gap-3 rounded-lg border border-default p-4 text-sm">
        <h2 id="mapping-facts" class="font-semibold text-highlighted">
          In brief
        </h2>
        <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
          <dt class="text-muted">
            Relations
          </dt>
          <dd class="text-default">
            {{ formatNumber(total) }}
          </dd>
          <template v-if="item.version">
            <dt class="text-muted">
              Version
            </dt>
            <dd class="text-default">
              {{ formatVersion(item.version) }}
            </dd>
          </template>
          <template v-if="status">
            <dt class="text-muted">
              Status
            </dt>
            <dd>
              <UBadge :label="status.label" :color="status.color" variant="subtle" />
            </dd>
          </template>
        </dl>
      </section>

      <section v-if="lists.length" aria-labelledby="mapping-lists" class="flex flex-col gap-2">
        <h2 id="mapping-lists" class="font-semibold text-highlighted">
          Maps the values of
        </h2>
        <ul class="divide-y divide-default rounded-lg border border-default">
          <li v-for="list in lists" :key="list.id">
            <ULink
              :to="list.codeSample?.length ? `/catalogue/${list.id}/codes` : `/catalogue/${list.id}`"
              class="flex items-start gap-2 p-3 text-sm text-toned hover:bg-elevated/50"
            >
              <CatalogTypeIcon :item="list" class="mt-0.5" />
              <span class="min-w-0">{{ list.title }}</span>
            </ULink>
          </li>
        </ul>
      </section>
    </template>
  </CatalogSubpage>
</template>
