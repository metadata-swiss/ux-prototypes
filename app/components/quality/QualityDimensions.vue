<script setup lang="ts">
import type { QualityBreakdown } from '~/utils/quality'
import { qualityDimensions } from '~/utils/quality'

// The five MQA dimensions as bars (FR-21). Used for single entries, organisations and the whole catalogue.
// Reference: context/sources/Layouts/my-ogd-lds.html ("FAIR scores") and metadata-swiss-organisation-detail.html.
defineProps<{
  breakdown: QualityBreakdown[]
  /** Show the explanation of each dimension below the bar */
  explain?: boolean
}>()

function color(percent: number) {
  if (percent >= 80) {
    return 'success' as const
  }
  if (percent >= 50) {
    return 'warning' as const
  }
  return 'error' as const
}
</script>

<template>
  <ul class="flex flex-col gap-3">
    <li v-for="entry in breakdown" :key="entry.dimension">
      <div class="flex items-baseline justify-between gap-2 text-sm">
        <span class="font-medium text-toned">{{ entry.label }}</span>
        <span class="text-muted">{{ entry.score }} of {{ entry.max }}</span>
      </div>
      <UProgress
        :model-value="entry.percent"
        :color="color(entry.percent)"
        size="sm"
        class="mt-1"
        :aria-label="`${entry.label}: ${entry.score} of ${entry.max} points`"
      />
      <p v-if="explain" class="mt-1 text-xs text-muted">
        {{ qualityDimensions[entry.dimension].description }}
      </p>
    </li>
  </ul>
</template>
