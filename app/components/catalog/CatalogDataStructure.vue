<script setup lang="ts">
import type { CatalogItem } from '~/types/catalog'
import { conceptKinds, registrationStatuses } from '~/data/vocabularies'

// Section "Data structure" on datasets and APIs (meeting note "integrate the structure too", 30 November 2026).
// In the I14Y information model and the GAP analysis (ch. 10.3) the data structure belongs to the dataset.
// Team review, 9 December 2026: the attributes are no longer shown on the entry. The section only names the
// structure; its name and the button open the sub-page /catalogue/<id>/structure, which works like the page of a
// distribution (own URL, breadcrumb, "Back to the entry"; wireframe metadata-swiss-dataset-detail-v10: "View data
// structure"). Real I14Y datasets carry their own structure (`item.structure`, SHACL); curated entries follow a
// data model (getLinkedDataModels). The first structure opens under the entry, further ones on their own entry.
const props = defineProps<{
  item: CatalogItem
}>()

const { getLinkedDataModels } = useCatalog()

/** The dataset's own structure (real I14Y records) */
const ownStructure = computed(() => props.item.type !== 'concept' && props.item.structure?.length ? props.item.structure : [])
const models = computed(() => props.item.type === 'concept' ? [] : getLinkedDataModels(props.item))

interface StructureRow {
  key: string
  name: string
  to: string
  attributes: number
  required: number
  /** Data model the structure comes from (link to its entry) */
  model?: CatalogItem
}

const rows = computed<StructureRow[]>(() => {
  const own: StructureRow[] = ownStructure.value.length
    ? [{
        key: 'own',
        // I14Y often names the structure like the dataset: then a neutral name is enough
        name: props.item.structureTitle && props.item.structureTitle !== props.item.title ? props.item.structureTitle : 'Structure of this dataset',
        to: `/catalogue/${props.item.id}/structure`,
        attributes: ownStructure.value.length,
        required: ownStructure.value.filter(attribute => attribute.required).length
      }]
    : []
  const linked = models.value.map((model, index) => ({
    key: model.id,
    name: model.title,
    // Without an own structure, the first data model is the structure of this entry
    to: !own.length && index === 0 ? `/catalogue/${props.item.id}/structure` : `/catalogue/${model.id}/structure`,
    attributes: model.structure!.length,
    required: model.structure!.filter(attribute => attribute.required).length,
    model
  }))
  return [...own, ...linked]
})
</script>

<template>
  <section
    v-if="rows.length"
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

    <ul class="@container divide-y divide-default rounded-lg border border-default">
      <li v-for="row in rows" :key="row.key" class="flex flex-col gap-3 p-4 @2xl:flex-row @2xl:items-center">
        <div class="flex min-w-0 flex-1 items-start gap-3">
          <UIcon :name="conceptKinds.datastructure.icon!" class="mt-0.5 size-5 shrink-0 text-muted" />
          <div class="min-w-0">
            <ULink :to="row.to" class="font-medium text-primary underline underline-offset-2 hover:decoration-2">
              {{ row.name }}
            </ULink>
            <p class="text-sm text-muted">
              {{ row.attributes }} attributes ({{ row.required }} required)<template v-if="item.importedFrom && row.key === 'own'">
                · described on I14Y
              </template>
            </p>
            <!-- The structure comes from a data model: its version and status, and a link to the model itself -->
            <p v-if="row.model" class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
              <span>Data model<template v-if="row.model.version">, version {{ row.model.version }}</template></span>
              <UBadge
                v-if="row.model.registrationStatus"
                :label="registrationStatuses[row.model.registrationStatus].label"
                :color="registrationStatuses[row.model.registrationStatus].color"
                variant="subtle"
                size="sm"
              />
              <ULink :to="`/catalogue/${row.model.id}`" class="text-primary underline underline-offset-2 hover:decoration-2">
                Go to the data model
              </ULink>
            </p>
          </div>
        </div>
        <UButton
          label="View data structure"
          trailing-icon="i-lucide-arrow-right"
          :to="row.to"
          color="neutral"
          variant="outline"
          class="shrink-0 self-start @2xl:self-center"
          :aria-label="`View data structure: ${row.name}`"
        />
      </li>
    </ul>
  </section>
</template>
