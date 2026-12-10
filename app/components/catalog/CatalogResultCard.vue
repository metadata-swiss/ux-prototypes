<script setup lang="ts">
import type { CatalogItem } from '~/types/catalog'
import type { SearchTerm } from '~/utils/search'
import { accessRights, signals } from '~/data/vocabularies'

// One search result (FR-03, FR-05): type, publisher, access, open data, formats, API, freshness, quality
const props = defineProps<{
  item: CatalogItem
  /** Search terms to highlight in title and description */
  terms?: SearchTerm[]
}>()

const { getOrganization, getQualityRating, hasBrokenLink, getTypeLabel, getTypeIcon } = useCatalog()
// Title and description in the content language chosen in the top bar (FR-29), English as fallback
const { localized } = useContentLanguage()
const text = computed(() => localized(props.item))

const access = computed(() => accessRights[props.item.accessRights])
const publisher = computed(() => getOrganization(props.item.publisherId))
const rating = computed(() => getQualityRating(props.item.qualityScore))
const qualityColor = { success: 'text-success', warning: 'text-warning', error: 'text-error' } as const
// Research question "does a quality score help?" (usePrototypeVariants): hidden in one variant
const { variants } = usePrototypeVariants()

const formats = computed(() => [...new Set(props.item.distributions.map(d => d.format).filter(format => format !== 'API'))])
const hasApi = computed(() => props.item.type === 'dataservice' || props.item.relations.some(r => r.type === 'servedBy'))
const broken = computed(() => hasBrokenLink(props.item))
</script>

<template>
  <UPageCard
    :to="`/catalogue/${item.id}`"
    :title="text.title"
    variant="outline"
    class="min-w-0"
    :ui="{
      root: 'min-w-0',
      container: 'min-w-0',
      wrapper: 'min-w-0',
      body: 'min-w-0 w-full',
      title: 'line-clamp-2 break-words',
      description: 'line-clamp-2 break-words'
    }"
  >
    <template #title>
      <CatalogHighlightedText :text="text.title" :terms="terms" :lang="text.lang" />
    </template>

    <template #description>
      <CatalogHighlightedText :text="text.description" :terms="terms" :lang="text.lang" />
    </template>

    <template #header>
      <div class="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
        <span class="flex items-center gap-1.5 font-medium text-toned">
          <UIcon :name="getTypeIcon(item)" class="size-4 shrink-0" />
          {{ getTypeLabel(item) }}
          <CatalogTermHelp :term="item.type" />
        </span>
        <span class="text-muted">{{ publisher?.name ?? item.publisherName }}</span>

        <div class="flex flex-wrap gap-1.5 sm:ms-auto">
          <UBadge
            v-if="item.isOpenData"
            :label="signals.openData.label"
            :icon="signals.openData.icon"
            :color="signals.openData.color"
            variant="subtle"
          />
          <UBadge
            v-else
            :label="access.label"
            :icon="access.icon"
            :color="access.color"
            variant="subtle"
          />
          <!-- Research question: is the access level understood without an explanation? (usePrototypeVariants) -->
          <p v-if="variants.accessHelp === 'explained'" class="max-w-56 text-end text-xs text-muted">
            {{ item.isOpenData ? signals.openData.description : access.description }}
          </p>
        </div>
      </div>
    </template>

    <template #footer>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
        <span v-if="formats.length" class="flex flex-wrap gap-1">
          <UBadge
            v-for="format in formats"
            :key="format"
            :label="format"
            color="neutral"
            variant="outline"
            size="sm"
          />
        </span>

        <UBadge
          v-if="hasApi"
          :label="signals.apiAvailable.label"
          :icon="signals.apiAvailable.icon"
          :color="signals.apiAvailable.color"
          variant="subtle"
          size="sm"
        />

        <UBadge
          v-if="broken"
          :label="signals.brokenLink.label"
          :icon="signals.brokenLink.icon"
          :color="signals.brokenLink.color"
          variant="subtle"
          size="sm"
        />

        <span class="flex items-center gap-1">
          <UIcon :name="signals.updated.icon" class="size-4 shrink-0" />
          {{ signals.updated.label }} {{ formatDate(item.modified) }}
        </span>

        <span v-if="variants.quality !== 'hidden'" class="flex items-center gap-1">
          <!-- Traffic-light colour and icon of the level, as on the detail page (QualityScore) -->
          <UIcon :name="rating.icon" class="size-4 shrink-0" :class="qualityColor[rating.color]" />
          {{ signals.quality.label }}: <span class="font-bold" :class="qualityColor[rating.color]">{{ rating.label }}</span>
          <CatalogTermHelp term="metadata-quality" />
        </span>

        <CardArrow />
      </div>
    </template>
  </UPageCard>
</template>
