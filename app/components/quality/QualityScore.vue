<script setup lang="ts">
import { QUALITY_MAX } from '~/data/vocabularies'

// Metadata quality of one entry, as on data.gouv.fr (wish of the client, 9 December 2026): the level in a traffic-
// light colour with its own icon, the score as a percentage and a bar in the same colour. The research variant
// "quality" decides how much is shown: 'points' (percentage, bar and points) or 'level' (level and its meaning).
const props = defineProps<{
  score: number
  mode?: 'points' | 'level'
}>()

const { getQualityRating } = useCatalog()
const rating = computed(() => getQualityRating(props.score))
const percent = computed(() => Math.round(props.score / QUALITY_MAX * 100))
const textColor = { success: 'text-success', warning: 'text-warning', error: 'text-error' } as const
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <p class="flex flex-wrap items-center gap-x-2 gap-y-1">
      <UBadge
        :label="rating.label"
        :icon="rating.icon"
        :color="rating.color"
        variant="subtle"
      />
      <span v-if="mode !== 'level'" class="font-bold" :class="textColor[rating.color]">{{ percent }} %</span>
    </p>
    <UProgress
      v-if="mode !== 'level'"
      :model-value="percent"
      :color="rating.color"
      size="md"
      :aria-label="`Metadata quality: ${rating.label}, ${percent} %`"
    />
    <p class="text-xs text-muted">
      <template v-if="mode !== 'level'">
        {{ formatNumber(score) }} of {{ QUALITY_MAX }} points
      </template>
      <template v-else>
        {{ rating.meaning }}
      </template>
    </p>
  </div>
</template>
