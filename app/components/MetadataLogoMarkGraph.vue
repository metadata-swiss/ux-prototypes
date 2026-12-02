<script setup lang="ts">
// ALTERNATIVE, not in use: first logo draft "graph" (decision E14, replaced by the hub on 19 November 2026).
// Files in public/logo/alternatives/graph/. To switch back, see public/logo/alternatives/README.md. A lowercase "m" drawn as a small graph:
// three stems end in nodes (objects in the catalogue) and both arches meet in one shared red node (opendata.swiss
// and I14Y become one catalogue, once-only principle). Inline so that it follows the colour mode: the lines take
// the current text colour, the ring around the red node takes the page background.
</script>

<template>
  <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <path
      d="M8.5 39V20a7.75 7.75 0 0 1 15.5 0v19M24 20a7.75 7.75 0 0 1 15.5 0v19"
      fill="none"
      stroke="currentColor"
      stroke-width="3.75"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <circle
      cx="8.5"
      cy="39"
      r="3.75"
      fill="currentColor"
    />
    <circle
      cx="24"
      cy="39"
      r="3.75"
      fill="currentColor"
    />
    <circle
      cx="39.5"
      cy="39"
      r="3.75"
      fill="currentColor"
    />
    <circle
      cx="24"
      cy="20"
      r="4.25"
      class="fill-swiss-red-600 stroke-(--ui-bg)"
      stroke-width="2"
    />
  </svg>
</template>
