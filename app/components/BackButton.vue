<script setup lang="ts">
// Arrow button left of a page title that leads one level up (project owner, 10 December 2026): sub-pages of an entry
// and showcase detail pages (not blog or handbook). In addition to the breadcrumb; the label is the tooltip and the accessible
// name. Place it next to the <h1>, not inside it.
defineProps<{
  to: string
  label: string
}>()
</script>

<template>
  <UTooltip :text="label">
    <UButton
      icon="i-lucide-arrow-left"
      color="neutral"
      variant="ghost"
      :to="to"
      :aria-label="label"
      class="-ms-2.5 shrink-0"
    />
  </UTooltip>
</template>
