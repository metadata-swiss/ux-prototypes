<script setup lang="ts">
import type { CatalogItem } from '~/types/catalog'
import { conceptKinds, registrationStatuses } from '~/data/vocabularies'

// Section "Data structure" on datasets and APIs (meeting note "integrate the structure too", 30 November 2026).
// In the I14Y information model and the GAP analysis (ch. 10.3) the data structure belongs to the dataset, and
// wireframe metadata-swiss-dataset-detail-v8 shows it on the dataset page. Here the attributes are shown directly,
// so that users understand the content without leaving the page; the structure keeps its own page (versions,
// status, APIs). Structures come from dct:conformsTo and "uses" relations to concepts of kind 'datastructure'.
// Real I14Y datasets carry their own structure (`item.structure`, SHACL, scripts/import-i14y.mjs step 2).
// Since 1 December 2026 every structure has a sub-page with all attributes (`/catalogue/<id>/structure`, team
// workshop "embedded subpages"): this section shows the first attributes and links to it.
const props = defineProps<{
  item: CatalogItem
}>()

const { getItem, getRelations } = useCatalog()

const structures = computed(() => {
  const ids = new Set([
    ...(props.item.conformsTo ?? []),
    ...getRelations(props.item).filter(relation => relation.type === 'usesConcept').map(relation => relation.item.id)
  ])
  return [...ids]
    .map(id => getItem(id))
    .filter((entry): entry is CatalogItem => entry?.conceptKind === 'datastructure' && Boolean(entry.structure?.length))
})

/** Attributes shown here; the sub-page shows all of them */
const PREVIEW_ATTRIBUTES = 8

/** The dataset's own structure (real I14Y records) */
const ownStructure = computed(() => props.item.type !== 'concept' && props.item.structure?.length ? props.item.structure : [])
</script>

<template>
  <section
    v-if="structures.length || ownStructure.length"
    id="structure"
    aria-labelledby="structure-title"
    class="flex scroll-mt-14 flex-col gap-4"
  >
    <div class="flex flex-col gap-1">
      <h2 id="structure-title" class="text-lg font-semibold text-highlighted">
        Data structure
      </h2>
      <p class="text-sm text-muted">
        Which information the data contains, in which form, and which list defines the allowed values.
      </p>
    </div>

    <div v-if="ownStructure.length" class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <!-- I14Y often names the structure like the dataset: then a neutral name is enough -->
        <span class="font-semibold text-highlighted">{{ item.structureTitle && item.structureTitle !== item.title ? item.structureTitle : 'Structure of this dataset' }}</span>
        <span class="text-muted">
          {{ ownStructure.length }} attributes ({{ ownStructure.filter(attribute => attribute.required).length }} required)
        </span>
        <span v-if="item.importedFrom" class="text-muted">· described on I14Y</span>
      </div>

      <CatalogStructureTable :attributes="ownStructure.slice(0, PREVIEW_ATTRIBUTES)" />
      <UButton
        :label="ownStructure.length > PREVIEW_ATTRIBUTES ? `Show all ${ownStructure.length} attributes` : 'Open the data structure'"
        :icon="conceptKinds.datastructure.icon"
        trailing-icon="i-lucide-arrow-right"
        :to="`/catalogue/${item.id}/structure`"
        color="neutral"
        variant="outline"
        class="self-start"
      />
    </div>

    <div v-for="structure in structures" :key="structure.id" class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <ULink
          :to="`/catalogue/${structure.id}`"
          class="inline-flex items-center gap-1.5 font-semibold text-primary underline underline-offset-2 hover:decoration-2"
        >
          <CatalogTypeIcon :item="structure" />
          {{ structure.title }}
        </ULink>
        <span v-if="structure.version" class="text-muted">Version {{ structure.version }}</span>
        <UBadge
          v-if="structure.registrationStatus"
          :label="registrationStatuses[structure.registrationStatus].label"
          :color="registrationStatuses[structure.registrationStatus].color"
          variant="subtle"
        />
        <span class="text-muted">
          {{ structure.structure!.length }} attributes ({{ structure.structure!.filter(attribute => attribute.required).length }} required)
        </span>
      </div>

      <CatalogStructureTable :attributes="structure.structure!.slice(0, PREVIEW_ATTRIBUTES)" />

      <UButton
        :label="structure.structure!.length > PREVIEW_ATTRIBUTES ? `Show all ${structure.structure!.length} attributes` : 'Open the data structure'"
        :icon="conceptKinds.datastructure.icon"
        trailing-icon="i-lucide-arrow-right"
        :to="`/catalogue/${structure.id}/structure`"
        color="neutral"
        variant="outline"
        class="self-start"
      />
    </div>
  </section>
</template>
