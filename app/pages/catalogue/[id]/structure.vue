<script setup lang="ts">
import type { CatalogItem } from '~/types/catalog'
import { attributeDataTypes, conceptKinds, registrationStatuses } from '~/data/vocabularies'

// Sub-resource page "Data structure" (team workshop, November 2026: structures, code lists, mapping relations and
// channels get an "embedded subpage" like the distribution). Shows all attributes of a structure with a filter:
// the structure of a data structure entry itself, or the own structure of a real I14Y dataset (`item.structure`).
// The detail page keeps a short version of it in its section "Data structure" / "Structure".
definePageMeta({ layout: 'portal' })

const { getItem, getRelations } = useCatalog()
const { item } = await useSubresourceEntry('Data structure not found')

const attributes = computed(() => item.value.structure ?? [])
if (!item.value.structure?.length) {
  throw createError({ statusCode: 404, statusMessage: 'This entry has no data structure' })
}

const isStructureEntry = computed(() => item.value.type === 'concept')
const title = computed(() => isStructureEntry.value
  ? item.value.title
  : item.value.structureTitle && item.value.structureTitle !== item.value.title ? item.value.structureTitle : 'Data structure of the dataset')

useSeoMeta({ title: () => `${title.value} – data structure` })

const filter = ref('')
const shown = computed(() => {
  const term = filter.value.trim().toLowerCase()
  return term
    ? attributes.value.filter(attribute => [attribute.name, attribute.label, attribute.description, attributeDataTypes[attribute.dataType]?.label]
        .some(value => value?.toLowerCase().includes(term)))
    : attributes.value
})

const requiredCount = computed(() => attributes.value.filter(attribute => attribute.required).length)
const status = computed(() => item.value.registrationStatus ? registrationStatuses[item.value.registrationStatus] : undefined)

/** Code lists that define the values of attributes, each with a link to its codes */
const codeLists = computed(() => [...new Set(attributes.value.map(attribute => attribute.conceptId).filter(Boolean))]
  .map(id => getItem(id!))
  .filter((entry): entry is CatalogItem => Boolean(entry)))

/** Entries that follow this structure */
const usedBy = computed(() => getRelations(item.value).filter(relation => relation.type === 'usedBy').map(relation => relation.item))
</script>

<template>
  <CatalogSubpage
    :item="item"
    :title="title"
    description="Which information the data contains, in which form, and which list defines the allowed values."
    :icon="conceptKinds.datastructure.icon!"
    kind="Data structure"
    :back-anchor="isStructureEntry ? 'content' : 'structure'"
  >
    <section aria-labelledby="attributes-title" class="flex flex-col gap-3">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <h2 id="attributes-title" class="text-lg font-semibold text-highlighted">
          Attributes ({{ attributes.length }})
        </h2>
        <UInput
          v-model="filter"
          icon="i-lucide-list-filter"
          placeholder="Filter attributes …"
          aria-label="Filter attributes"
          class="w-full sm:w-64"
        />
      </div>
      <p v-if="filter" class="text-sm text-muted" aria-live="polite">
        {{ shown.length }} of {{ attributes.length }} attributes
      </p>
      <CatalogStructureTable v-if="shown.length" :attributes="shown" />
      <p v-else class="rounded-lg border border-dashed border-accented p-4 text-sm text-muted">
        No attribute matches “{{ filter }}”.
      </p>
    </section>

    <template #aside>
      <section aria-labelledby="structure-facts" class="flex flex-col gap-3 rounded-lg border border-default p-4 text-sm">
        <h2 id="structure-facts" class="font-semibold text-highlighted">
          In brief
        </h2>
        <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
          <dt class="text-muted">
            Attributes
          </dt>
          <dd class="text-default">
            {{ attributes.length }} ({{ requiredCount }} required)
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

      <section v-if="codeLists.length" aria-labelledby="structure-codelists" class="flex flex-col gap-2">
        <h2 id="structure-codelists" class="font-semibold text-highlighted">
          Code lists used ({{ codeLists.length }})
        </h2>
        <ul class="divide-y divide-default rounded-lg border border-default">
          <li v-for="list in codeLists" :key="list.id">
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

      <section v-if="usedBy.length" aria-labelledby="structure-used-by" class="flex flex-col gap-2">
        <h2 id="structure-used-by" class="font-semibold text-highlighted">
          Used by ({{ usedBy.length }})
        </h2>
        <ul class="divide-y divide-default rounded-lg border border-default">
          <li v-for="entry in usedBy" :key="entry.id">
            <ULink :to="`/catalogue/${entry.id}`" class="flex items-start gap-2 p-3 text-sm text-toned hover:bg-elevated/50">
              <CatalogTypeIcon :item="entry" class="mt-0.5" />
              <span class="min-w-0">{{ entry.title }}</span>
            </ULink>
          </li>
        </ul>
      </section>
    </template>
  </CatalogSubpage>
</template>
