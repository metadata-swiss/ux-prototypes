<script setup lang="ts">
// Brand block of the header: the own logo of metadata.swiss, mark and wordmark (decision E14, files in
// public/logo/). The Swiss Government logo is excluded from the design system's licence and is not used;
// the placeholder for it was removed on 19 November 2026 at the request of the project owner.
// There is only one brand: "Open data only" is a filter of metadata.swiss, not a site of its own
// (project owner, 30 November 2026), so the logo never changes with the catalogue view.
const props = defineProps<{
  /** Compact version for the dashboard sidebar */
  compact?: boolean
}>()
</script>

<template>
  <ULink
    to="/"
    class="flex min-w-0 items-center"
  >
    <MetadataLogoMark
      class="shrink-0 text-swiss-slate-600"
      :class="props.compact ? 'me-2 size-8' : 'me-2 size-8 sm:me-2.5 sm:size-9 xl:size-11'"
    />
    <span class="flex min-w-0 flex-col leading-snug">
      <!-- Regular "metadata", red dot, bold "swiss" (as in public/logo/metadata-swiss-logo.svg) -->
      <span class="truncate text-highlighted" :class="props.compact ? 'text-base' : 'text-base sm:text-lg xl:text-xl'">
        <span>metadata</span><span class="font-bold text-primary">.</span><span class="font-bold">swiss</span>
      </span>
      <span class="sr-only">(home page)</span>
    </span>
  </ULink>
</template>
