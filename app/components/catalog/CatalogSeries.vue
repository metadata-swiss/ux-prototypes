<script setup lang="ts">
import type { CatalogItem, DatasetSeries } from '~/types/catalog'

// Dataset series (dcat:inSeries): other datasets published in the same series (FR-08)
const props = defineProps<{
  series: DatasetSeries
  /** Other published entries of the series */
  items: CatalogItem[]
}>()

const { getOrganization, getTypeLabel, getTypeIcon } = useCatalog()

const publisher = computed(() => getOrganization(props.series.publisherId))
</script>

<template>
  <section id="series" aria-labelledby="series-title" class="flex scroll-mt-14 flex-col gap-4">
    <h2 id="series-title" class="flex items-center gap-1 text-lg font-semibold text-highlighted">
      Part of a series
      <CatalogTermHelp term="dataset-series" />
    </h2>

    <div class="rounded-lg border border-default p-4">
      <ULink :to="`/series/${series.id}`" class="font-medium text-highlighted hover:underline">
        {{ series.title }}
      </ULink>
      <p class="mt-1 text-sm text-muted">
        {{ series.description }}
      </p>
      <p v-if="publisher" class="mt-1 text-sm text-dimmed">
        {{ publisher.name }}
      </p>
    </div>

    <template v-if="items.length">
      <p class="text-sm text-muted">
        Other datasets in this series:
      </p>
      <ul class="divide-y divide-default rounded-lg border border-default">
        <li v-for="entry in items" :key="entry.id">
          <ULink
            :to="`/catalogue/${entry.id}`"
            class="flex flex-col gap-1 p-3 hover:bg-elevated/50 sm:flex-row sm:items-center sm:gap-3"
          >
            <span class="flex min-w-0 flex-1 items-start gap-2">
              <UIcon :name="getTypeIcon(entry)" class="mt-0.5 size-4 shrink-0 text-muted" />
              <span class="min-w-0">
                <span class="block font-medium text-highlighted">{{ entry.title }}</span>
                <span class="block text-sm text-muted">
                  {{ getTypeLabel(entry) }} · Updated {{ formatDate(entry.modified) }}
                </span>
              </span>
            </span>
          </ULink>
        </li>
      </ul>
    </template>

    <UButton
      label="All datasets of the series"
      trailing-icon="i-lucide-arrow-right"
      :to="`/series/${series.id}`"
      color="neutral"
      variant="outline"
      size="sm"
      class="self-start"
    />
  </section>
</template>
