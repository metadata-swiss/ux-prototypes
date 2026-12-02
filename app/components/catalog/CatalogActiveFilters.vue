<script setup lang="ts">
import type { FacetKey } from '~/composables/useCatalogSearch'

// Active filters as removable chips (prototype A, step 3, FR-02)
const props = defineProps<{
  filters: Record<FacetKey, string[]>
  label: (key: FacetKey, value: string) => string
  /** Facets that are shown elsewhere, e.g. access as tabs in variant b */
  exclude?: FacetKey[]
}>()

const emit = defineEmits<{
  remove: [key: FacetKey, value: string]
  clear: []
}>()

const chips = computed(() => FACET_KEYS.filter(key => !props.exclude?.includes(key)).flatMap(key =>
  props.filters[key].map(value => ({ key, value, label: props.label(key, value) }))
))
</script>

<template>
  <div v-if="chips.length" class="flex flex-wrap items-center gap-2">
    <UButton
      v-for="chip in chips"
      :key="`${chip.key}-${chip.value}`"
      :label="chip.label"
      trailing-icon="i-lucide-x"
      color="neutral"
      variant="subtle"
      size="sm"
      :aria-label="`Remove filter ${facetLabels[chip.key]}: ${chip.label}`"
      @click="emit('remove', chip.key, chip.value)"
    />

    <UButton
      v-if="chips.length > 1"
      label="Clear all filters"
      color="neutral"
      variant="link"
      size="sm"
      @click="emit('clear')"
    />
  </div>
</template>
