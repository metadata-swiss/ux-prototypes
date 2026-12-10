<script setup lang="ts">
import type { Showcase } from '~/types/catalog'
import { showcaseContentTypes } from '~/data/vocabularies'

// One showcase as a card, linking to its detail page. Used on /showcases, the home page and organisation pages.
const props = defineProps<{
  showcase: Showcase
  /** Rank in the "Popular" list */
  rank?: number
  /** Hide the picture, e.g. in narrow side columns */
  noImage?: boolean
}>()

const { getTheme } = useCatalog()
const type = computed(() => showcaseContentTypes[props.showcase.contentType])
</script>

<template>
  <UPageCard
    :title="showcase.title"
    :description="showcase.subtitle"
    :to="`/showcases/${showcase.id}`"
    variant="outline"
    :ui="{ description: 'line-clamp-2', header: 'w-full' }"
  >
    <template #header>
      <!-- Picture of the showcase (team review E21); without one a neutral sample picture keeps the cards aligned -->
      <div v-if="!noImage" class="mb-4 aspect-[2/1] w-full overflow-hidden rounded-md bg-muted">
        <img
          :src="assetPath(showcase.image?.src ?? SAMPLE_IMAGE)"
          alt=""
          loading="lazy"
          class="size-full object-cover"
        >
      </div>
      <div class="flex flex-wrap items-center gap-2 text-sm">
        <UBadge
          v-if="rank"
          :label="`#${rank}`"
          color="primary"
          variant="soft"
        />
        <UBadge
          :label="type.label"
          :icon="type.icon"
          color="neutral"
          variant="subtle"
        />
        <span class="text-muted">{{ showcase.authorName }}</span>
      </div>
    </template>

    <template #footer>
      <div class="flex flex-wrap items-center gap-1.5">
        <UBadge
          v-for="themeId in showcase.themeIds"
          :key="themeId"
          :label="getTheme(themeId)?.label ?? themeId"
          color="neutral"
          variant="soft"
          size="sm"
        />
      </div>
      <div class="mt-2 flex items-end gap-3">
        <p class="flex flex-wrap gap-x-3 text-xs text-muted">
          <span class="inline-flex items-center gap-1"><UIcon name="i-lucide-eye" class="size-3.5" />{{ formatNumber(showcase.views) }} views</span>
          <span v-if="showcase.favourites" class="inline-flex items-center gap-1"><UIcon name="i-lucide-star" class="size-3.5" />{{ formatNumber(showcase.favourites) }}</span>
          <span class="inline-flex items-center gap-1"><UIcon name="i-lucide-database" class="size-3.5" />{{ showcase.itemIds.length }} {{ showcase.itemIds.length === 1 ? 'dataset' : 'datasets' }}</span>
        </p>
        <CardArrow />
      </div>
    </template>
  </UPageCard>
</template>
