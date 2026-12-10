<script setup lang="ts">
import type { CatalogItem } from '~/types/catalog'
import { adminLevels, fieldLabels, registrationStatuses } from '~/data/vocabularies'

// System information of an entry (UX brief: "lifecycle, organisation, metadata quality – this is not the metadata
// itself"). Dates marked "automated" are set by the platform. Team review, 9 December 2026: publisher and contact are
// one block ("merge the publisher with the contact"), and the former box "About this entry" of the right column is
// part of the section "Data usage" (CatalogDataUsage), so that the right column holds only the table of contents.
const props = defineProps<{
  item: CatalogItem
}>()

const { getOrganization, getParentOrganization, getHarvestSource } = useCatalog()

const publisher = computed(() => getOrganization(props.item.publisherId))
const parent = computed(() => publisher.value ? getParentOrganization(publisher.value.id) : undefined)
// Research question "does a quality score help?" (usePrototypeVariants): points, level only, or hidden
const { variants } = usePrototypeVariants()
const breakdown = computed(() => qualityBreakdown(props.item, { federal: publisher.value?.level === 'federal' }))
const harvestSource = computed(() => props.item.harvestSourceId ? getHarvestSource(props.item.harvestSourceId) : undefined)

// Real records come from an import snapshot (decision E9); the curated entries are fictional
const sourceText = computed(() => {
  if (props.item.importedFrom) {
    return `Real record, copied from ${props.item.importedFrom === 'i14y' ? 'I14Y' : 'opendata.swiss'} for the prototype (snapshot, may be out of date)`
  }
  return harvestSource.value ? `Imported automatically from ${harvestSource.value.name}` : 'Entered directly in metadata.swiss'
})
const status = computed(() => props.item.registrationStatus ? registrationStatuses[props.item.registrationStatus] : undefined)
const showBreakdown = ref(false)

const mailto = computed(() => `mailto:${props.item.contactPoint.email}?subject=${encodeURIComponent(`Question about: ${props.item.title}`)}`)
/** The contact point is often named like the publisher: then the name is not repeated */
const contactName = computed(() => [publisher.value?.name, props.item.publisherName].includes(props.item.contactPoint.name) ? undefined : props.item.contactPoint.name)
</script>

<template>
  <div class="grid gap-5 text-sm sm:grid-cols-2">
    <!-- Left: who publishes the entry and whom to ask -->
    <div class="flex flex-col gap-3">
      <div v-if="publisher" class="flex items-start gap-3">
        <!-- Logo of the publisher, as on the organisation pages; without one the neutral sample picture (10 December 2026) -->
        <div class="flex h-12 w-28 shrink-0 items-center justify-center overflow-hidden rounded-sm">
          <img
            v-if="publisher.logo"
            :src="assetPath(publisher.logo)"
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
        <div class="min-w-0">
          <p class="text-xs text-muted">
            {{ fieldLabels.publisher }} and contact
          </p>
          <ULink :to="`/organisations/${publisher.id}`" class="font-medium text-highlighted hover:underline">
            {{ publisher.name }}
          </ULink>
          <p class="text-xs text-muted">
            {{ adminLevels[publisher.level].label }}{{ parent ? ` · part of ${parent.shortName}` : '' }}
          </p>
          <p v-if="contactName" class="mt-1 text-muted">
            Contact: {{ contactName }}
          </p>
        </div>
      </div>
      <div v-else-if="item.publisherName" class="flex items-start gap-3">
        <div class="h-12 w-28 shrink-0 overflow-hidden rounded-sm">
          <img :src="assetPath(SAMPLE_IMAGE)" alt="" class="size-full object-cover">
        </div>
        <div class="min-w-0">
          <p class="text-xs text-muted">
            {{ fieldLabels.publisher }} and contact
          </p>
          <p class="font-medium text-highlighted">
            {{ item.publisherName }}
          </p>
          <p v-if="contactName" class="mt-1 text-muted">
            Contact: {{ contactName }}
          </p>
        </div>
      </div>

      <UButton
        :to="mailto"
        external
        label="Write to the publisher"
        icon="i-lucide-mail"
        color="neutral"
        variant="outline"
        size="sm"
        class="self-start"
      />
    </div>

    <!-- Right: quality and lifecycle -->
    <div class="flex flex-col gap-4">
      <div v-if="variants.quality !== 'hidden'">
        <p class="flex items-center gap-0.5 font-medium text-toned">
          {{ fieldLabels.metadataQuality }}
          <CatalogTermHelp term="metadata-quality" />
        </p>
        <QualityScore :score="item.qualityScore" :mode="variants.quality === 'level' ? 'level' : 'points'" class="mt-1" />
        <UButton
          v-if="variants.quality === 'points'"
          :label="showBreakdown ? 'Hide the details' : 'Show the five dimensions'"
          :trailing-icon="showBreakdown ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'"
          color="neutral"
          variant="link"
          size="xs"
          class="mt-1 px-0"
          :aria-expanded="showBreakdown"
          @click="showBreakdown = !showBreakdown"
        />
        <QualityDimensions v-if="showBreakdown && variants.quality === 'points'" :breakdown="breakdown" class="mt-2" />
      </div>

      <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
        <template v-if="status">
          <dt class="flex items-start gap-0.5 font-medium text-toned">
            {{ fieldLabels.lifecycle }}
            <CatalogTermHelp term="registration-status" />
          </dt>
          <dd>
            <UBadge
              :label="status.label"
              :color="status.color"
              variant="subtle"
              size="sm"
            />
          </dd>
        </template>

        <dt class="font-medium text-toned">
          {{ fieldLabels.updated }}
        </dt>
        <dd class="text-muted">
          {{ formatDate(item.modified) }} <span class="text-dimmed">(automated)</span>
        </dd>

        <dt class="font-medium text-toned">
          {{ fieldLabels.firstPublished }}
        </dt>
        <dd class="text-muted">
          {{ formatDate(item.issued) }}
        </dd>

        <dt class="flex items-start gap-0.5 font-medium text-toned">
          {{ fieldLabels.source }}
          <CatalogTermHelp v-if="harvestSource" term="harvesting" />
        </dt>
        <dd class="text-muted">
          {{ sourceText }}
        </dd>
      </dl>
    </div>
  </div>
</template>
