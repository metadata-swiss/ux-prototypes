<script setup lang="ts">
import type { Showcase } from '~/types/catalog'
import { showcaseContentTypes as contentTypes } from '~/data/vocabularies'

// Showcases that use this entry (opendata.swiss): applications, visualisations and stories (FR-08)
defineProps<{
  showcases: Showcase[]
}>()
</script>

<template>
  <section
    v-if="showcases.length"
    id="showcases"
    aria-labelledby="showcases-title"
    class="flex scroll-mt-14 flex-col gap-4"
  >
    <h2 id="showcases-title" class="flex items-center gap-1 text-lg font-semibold text-highlighted">
      Showcases
      <CatalogTermHelp term="showcase" />
    </h2>

    <p class="text-sm text-muted">
      Applications, visualisations and stories that use this data.
    </p>

    <ul class="divide-y divide-default rounded-lg border border-default">
      <li v-for="showcase in showcases" :key="showcase.id">
        <ULink
          :to="`/showcases/${showcase.id}`"
          class="flex flex-col gap-1 p-3 hover:bg-elevated/50 sm:flex-row sm:items-center sm:gap-3"
        >
          <span class="flex min-w-0 flex-1 items-start gap-3">
            <!-- Picture of the showcase (team review E21), otherwise a neutral sample picture -->
            <span class="flex aspect-[2/1] w-20 shrink-0 overflow-hidden rounded bg-muted sm:w-28">
              <img
                :src="assetPath(showcase.image?.src ?? SAMPLE_IMAGE)"
                alt=""
                loading="lazy"
                class="size-full object-cover"
              >
            </span>
            <span class="min-w-0">
              <span class="block font-medium text-highlighted">{{ showcase.title }}</span>
              <span class="block text-sm text-muted">
                {{ showcase.subtitle }}
              </span>
              <span class="block text-sm text-dimmed">
                {{ contentTypes[showcase.contentType].label }} · {{ showcase.authorName }}
              </span>
            </span>
          </span>
          <UIcon name="i-lucide-chevron-right" class="size-4 shrink-0 text-dimmed" />
        </ULink>
      </li>
    </ul>
  </section>
</template>
