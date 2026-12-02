<script setup lang="ts">
import type { CatalogItem } from '~/types/catalog'
import { periodicities, signals } from '~/data/vocabularies'

// One of the "Selected open datasets" on the home page (app/data/featuredDatasets.ts): a compact card with the
// editorial teaser instead of the full description. Same card pattern as ShowcaseCard.
const props = defineProps<{
  item: CatalogItem
  /** Editorial sentence on why the dataset is worth a look */
  teaser: string
}>()

const { getOrganization, getTypeIcon, getTypeLabel } = useCatalog()
// Title in the content language chosen in the top bar (FR-29), English as fallback
const { localized } = useContentLanguage()
const text = computed(() => localized(props.item))

const publisher = computed(() => getOrganization(props.item.publisherId))
const formats = computed(() => [...new Set(props.item.distributions.map(d => d.format).filter(format => format !== 'API'))])
</script>

<template>
  <UPageCard
    :to="`/catalogue/${item.id}`"
    :description="teaser"
    variant="outline"
    :ui="{ root: 'min-w-0', title: 'line-clamp-3 break-words', description: 'line-clamp-3' }"
  >
    <template #header>
      <div class="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
        <span class="flex items-center gap-1.5 font-medium text-toned">
          <UIcon :name="getTypeIcon(item)" class="size-4 shrink-0" />
          {{ getTypeLabel(item) }}
        </span>
        <UBadge
          :label="signals.openData.label"
          :icon="signals.openData.icon"
          :color="signals.openData.color"
          variant="subtle"
        />
      </div>
    </template>

    <template #title>
      <span :lang="text.lang">{{ text.title }}</span>
    </template>

    <template #footer>
      <p class="text-sm text-muted">
        {{ publisher?.name ?? item.publisherId }}
      </p>
      <div class="mt-2 flex items-end gap-3">
        <div class="flex flex-1 flex-wrap items-center gap-1.5">
          <UBadge
            v-for="format in formats"
            :key="format"
            :label="format"
            color="neutral"
            variant="outline"
            size="sm"
          />
          <span class="text-xs text-muted">{{ periodicities[item.periodicity].label }}</span>
        </div>
        <CardArrow />
      </div>
    </template>
  </UPageCard>
</template>
