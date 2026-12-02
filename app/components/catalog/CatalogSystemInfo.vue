<script setup lang="ts">
import type { CatalogItem } from '~/types/catalog'
import { adminLevels, fieldLabels, QUALITY_MAX, registrationStatuses } from '~/data/vocabularies'

// System information in the right column of a detail page (UX brief: "lifecycle, organisation, metadata
// quality – this is not the metadata itself"). Dates marked "automated" are set by the platform.
const props = defineProps<{
  item: CatalogItem
}>()

const { getOrganization, getParentOrganization, getHarvestSource, getQualityRating } = useCatalog()

const publisher = computed(() => getOrganization(props.item.publisherId))
const parent = computed(() => publisher.value ? getParentOrganization(publisher.value.id) : undefined)
const rating = computed(() => getQualityRating(props.item.qualityScore))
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
</script>

<template>
  <UCard id="system" class="scroll-mt-14">
    <template #header>
      <h2 class="font-semibold text-highlighted">
        About this entry
      </h2>
    </template>

    <div class="flex flex-col gap-5 text-sm">
      <div v-if="publisher" class="flex items-start gap-3">
        <UAvatar :text="publisher.initials ?? publisher.shortName.slice(0, 2)" :alt="publisher.name" size="md" />
        <div class="min-w-0">
          <p class="text-xs text-muted">
            {{ fieldLabels.publisher }}
          </p>
          <ULink :to="`/organisations/${publisher.id}`" class="font-medium text-highlighted hover:underline">
            {{ publisher.name }}
          </ULink>
          <p class="text-xs text-muted">
            {{ adminLevels[publisher.level].label }}{{ parent ? ` · part of ${parent.shortName}` : '' }}
          </p>
        </div>
      </div>
      <div v-else-if="item.publisherName" class="flex items-start gap-3">
        <UAvatar :text="item.publisherName.slice(0, 2).toUpperCase()" :alt="item.publisherName" size="md" />
        <div class="min-w-0">
          <p class="text-xs text-muted">
            {{ fieldLabels.publisher }}
          </p>
          <p class="font-medium text-highlighted">
            {{ item.publisherName }}
          </p>
        </div>
      </div>

      <USeparator />

      <div v-if="variants.quality !== 'hidden'">
        <p class="flex items-center gap-0.5 font-medium text-toned">
          {{ fieldLabels.metadataQuality }}
          <CatalogTermHelp term="metadata-quality" />
        </p>
        <div class="mt-1 flex flex-wrap items-center gap-2">
          <UBadge :label="rating.label" :color="rating.color" variant="subtle" />
          <span v-if="variants.quality === 'points'" class="text-muted">{{ formatNumber(item.qualityScore) }} of {{ QUALITY_MAX }} points</span>
        </div>
        <p v-if="variants.quality === 'level'" class="mt-1 text-sm text-muted">
          {{ rating.meaning }}
        </p>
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

      <USeparator v-if="variants.quality !== 'hidden'" />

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
  </UCard>
</template>
