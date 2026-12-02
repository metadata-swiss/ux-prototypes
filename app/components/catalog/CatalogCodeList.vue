<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { CatalogItem, CodeEntry, MappingRow } from '~/types/catalog'
import { conceptKinds, registrationStatuses, versionChanges } from '~/data/vocabularies'

// Content of a concept, depending on its kind (FR-10, GAP analysis ch. 10.2–10.3):
// - code list / nomenclature: number of codes and an extract
// - data structure: attributes with data type, required flag and the code list that defines the values
// - mapping table: extract of the mapping from old to new values
// plus the version history with semantic versioning.
const props = defineProps<{
  item: CatalogItem
}>()

const { getRelations, getTypeIcon } = useCatalog()

const kind = computed(() => props.item.conceptKind ?? 'codelist')
const status = computed(() => props.item.registrationStatus ? registrationStatuses[props.item.registrationStatus] : undefined)

const heading = computed(() => ({
  codelist: 'Codes',
  nomenclature: 'Codes',
  datastructure: 'Structure',
  mapping: 'Mapping',
  dataelement: 'Definition'
})[kind.value])

/** Versions that are dates (e.g. 2026-07-01) are shown in the Swiss date format */
function displayVersion(value?: string) {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? formatDate(value) : value
}

const codeColumns: TableColumn<CodeEntry>[] = [
  { accessorKey: 'code', header: 'Code', meta: { class: { td: 'font-mono' } } },
  { accessorKey: 'label', header: 'Label' }
]

const mappingColumns: TableColumn<MappingRow>[] = [
  {
    id: 'from',
    header: 'Old value',
    cell: ({ row }) => h('span', { class: 'text-toned' }, [h('span', { class: 'font-mono' }, row.original.from.code), ` ${row.original.from.label}`])
  },
  {
    id: 'to',
    header: 'New value',
    cell: ({ row }) => h('span', { class: 'text-toned' }, [h('span', { class: 'font-mono' }, row.original.to.code), ` ${row.original.to.label}`])
  },
  {
    id: 'reason',
    header: 'Change',
    cell: ({ row }) => h('span', { class: 'text-muted' }, [row.original.reason, row.original.validFrom ? ` · from ${formatDate(row.original.validFrom)}` : ''].filter(Boolean).join(''))
  }
]

/** Rows shown in this section; the sub-pages (codes, mapping, structure) show all of them */
const PREVIEW_ROWS = 8

const apis = computed(() => getRelations(props.item).filter(r => r.type === 'servedBy').map(r => r.item))
const mapsList = computed(() => getRelations(props.item).filter(r => r.type === 'usesConcept').map(r => r.item))

const extractText = computed(() => {
  const sample = Math.min(props.item.codeSample?.length ?? 0, PREVIEW_ROWS)
  return props.item.codeCount ? `Extract: ${sample} of ${formatNumber(props.item.codeCount)} codes` : `${sample} codes`
})
</script>

<template>
  <section id="content" aria-labelledby="codes-title" class="flex scroll-mt-14 flex-col gap-4">
    <h2 id="codes-title" class="text-lg font-semibold text-highlighted">
      {{ heading }}
    </h2>

    <dl class="grid grid-cols-2 gap-4 rounded-lg border border-default p-4 text-sm sm:grid-cols-4">
      <div>
        <dt class="font-medium text-toned">
          Kind
        </dt>
        <dd class="text-muted">
          {{ conceptKinds[kind].label }}
        </dd>
      </div>
      <div>
        <dt class="font-medium text-toned">
          Version
        </dt>
        <dd class="text-muted">
          {{ displayVersion(item.version) ?? '–' }}
        </dd>
      </div>
      <div>
        <dt class="flex items-center gap-0.5 font-medium text-toned">
          Status
          <CatalogTermHelp term="registration-status" />
        </dt>
        <dd>
          <UBadge
            v-if="status"
            :label="status.label"
            :color="status.color"
            variant="subtle"
          />
        </dd>
      </div>
      <div v-if="kind === 'datastructure' && item.structure">
        <dt class="font-medium text-toned">
          Attributes
        </dt>
        <dd class="text-muted">
          {{ item.structure.length }} ({{ item.structure.filter(attribute => attribute.required).length }} required)
        </dd>
      </div>
      <div v-else-if="item.codeCount">
        <dt class="font-medium text-toned">
          {{ kind === 'mapping' ? 'Number of mappings' : 'Number of codes' }}
        </dt>
        <dd class="text-muted">
          {{ formatNumber(item.codeCount) }}
        </dd>
      </div>
    </dl>

    <!-- Data structure: attributes and the code lists they use -->
    <template v-if="kind === 'datastructure' && item.structure?.length">
      <p class="-mb-2 text-sm text-muted">
        Which information the data must contain, in which form, and which list defines the allowed values.
      </p>
      <CatalogStructureTable :attributes="item.structure.slice(0, PREVIEW_ROWS)" />
      <UButton
        :label="item.structure.length > PREVIEW_ROWS ? `Show all ${item.structure.length} attributes` : 'Open the attributes on their own page'"
        :icon="conceptKinds.datastructure.icon"
        trailing-icon="i-lucide-arrow-right"
        :to="`/catalogue/${item.id}/structure`"
        color="neutral"
        variant="outline"
        class="self-start"
      />
    </template>

    <!-- Mapping table: old → new -->
    <template v-else-if="kind === 'mapping' && item.mappingSample?.length">
      <p class="-mb-2 text-sm text-muted">
        Extract of {{ Math.min(item.mappingSample.length, PREVIEW_ROWS) }} of {{ formatNumber(item.codeCount ?? item.mappingSample.length) }} mappings
        <template v-if="mapsList.length">
          between versions of
          <ULink
            v-for="list in mapsList"
            :key="list.id"
            :to="`/catalogue/${list.id}`"
            class="inline-flex items-center gap-1 text-primary underline underline-offset-2 hover:decoration-2"
          ><CatalogTypeIcon :item="list" />{{ list.title }}</ULink>
        </template>
      </p>
      <UTable
        tabindex="0"
        role="region"
        aria-label="Extract of the mapping"
        :data="item.mappingSample.slice(0, PREVIEW_ROWS)"
        :columns="mappingColumns"
        class="rounded-lg border border-default"
      />
      <UButton
        label="Show all mapping relations"
        :icon="conceptKinds.mapping.icon"
        trailing-icon="i-lucide-arrow-right"
        :to="`/catalogue/${item.id}/mapping`"
        color="neutral"
        variant="outline"
        class="self-start"
      />
    </template>

    <!-- Code lists and nomenclatures -->
    <template v-else-if="item.codeSample?.length">
      <p class="-mb-2 text-sm text-muted">
        {{ extractText }}
      </p>
      <UTable
        tabindex="0"
        role="region"
        aria-label="Extract of the codes"
        :data="item.codeSample.slice(0, PREVIEW_ROWS)"
        :columns="codeColumns"
        class="rounded-lg border border-default"
      />
      <UButton
        label="Show all codes"
        :icon="conceptKinds[kind].icon"
        trailing-icon="i-lucide-arrow-right"
        :to="`/catalogue/${item.id}/codes`"
        color="neutral"
        variant="outline"
        class="self-start"
      />
    </template>

    <div v-if="apis.length" class="flex flex-col gap-2 rounded-lg bg-elevated/50 p-4 text-sm">
      <p class="font-medium text-toned">
        Always use the current version
      </p>
      <p class="text-muted">
        Business applications can retrieve this {{ kind === 'datastructure' ? 'structure' : 'list' }} automatically, so they never work with an outdated version.
      </p>
      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="api in apis"
          :key="api.id"
          :label="api.title.split(':')[0]"
          :icon="getTypeIcon(api)"
          :to="`/catalogue/${api.id}`"
          color="neutral"
          variant="outline"
          size="sm"
        />
      </div>
    </div>

    <!-- Version history with semantic versioning -->
    <div v-if="item.versionHistory?.length" class="flex flex-col gap-2">
      <h3 class="font-medium text-highlighted">
        Version history
      </h3>
      <ol class="flex flex-col gap-3 border-s border-default ps-4">
        <li v-for="entry in item.versionHistory" :key="entry.version" class="text-sm">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-mono font-medium text-highlighted">{{ displayVersion(entry.version) }}</span>
            <UBadge
              :label="versionChanges[entry.change].label"
              :color="versionChanges[entry.change].color"
              variant="subtle"
              size="sm"
            />
            <span class="text-xs text-muted">{{ formatDate(entry.date) }}</span>
          </div>
          <p class="mt-0.5 text-muted">
            {{ entry.note }}
          </p>
        </li>
      </ol>
      <p class="text-xs text-muted">
        Major change: applications must be adapted. Minor change: values were added, existing ones still work.
        Correction: only labels or descriptions were fixed.
      </p>
    </div>
  </section>
</template>
