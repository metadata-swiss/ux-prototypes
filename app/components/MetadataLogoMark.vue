<script setup lang="ts">
// Mark of the metadata.swiss logo "hub" (decision E14, files in public/logo/). Six nodes – the organisations of
// the Confederation, cantons and municipalities – are connected to one red centre: the shared catalogue as a hub.
// Inline so that it follows the colour mode: lines and nodes take the current text colour, the ring around the
// red centre takes the page background. The first draft ("graph") is kept in MetadataLogoMarkGraph.vue.
const nodes = [
  [24, 7],
  [38.72, 15.5],
  [38.72, 32.5],
  [24, 41],
  [9.28, 32.5],
  [9.28, 15.5]
] as const
</script>

<template>
  <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <path
      d="M24 7L38.72 15.5L38.72 32.5L24 41L9.28 32.5L9.28 15.5Z"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-opacity="0.45"
      stroke-linejoin="round"
    />
    <path
      d="M24 24L24 7M24 24L38.72 15.5M24 24L38.72 32.5M24 24L24 41M24 24L9.28 32.5M24 24L9.28 15.5"
      stroke="currentColor"
      stroke-width="2.75"
      stroke-linecap="round"
    />
    <circle
      v-for="[x, y] in nodes"
      :key="`${x}-${y}`"
      :cx="x"
      :cy="y"
      r="3.75"
      fill="currentColor"
    />
    <circle
      cx="24"
      cy="24"
      r="6"
      class="fill-swiss-red-600 stroke-(--ui-bg)"
      stroke-width="2"
    />
  </svg>
</template>
