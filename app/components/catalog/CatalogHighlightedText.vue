<script setup lang="ts">
import type { SearchTerm } from '~/utils/search'

// Shows a text with the search terms highlighted. Plain <mark> because Nuxt UI has no text highlight component.
const props = defineProps<{
  text: string
  terms?: SearchTerm[]
}>()

const segments = computed(() => highlightSegments(props.text, props.terms))
</script>

<template>
  <span>
    <template v-for="(segment, index) in segments" :key="index">
      <mark v-if="segment.match" class="rounded-sm bg-primary/15 text-inherit">{{ segment.text }}</mark>
      <template v-else>{{ segment.text }}</template>
    </template>
  </span>
</template>
