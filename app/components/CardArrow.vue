<script setup lang="ts">
// Arrow at the bottom right of a clickable card, as in the cards of the Swiss federal design system (red outlined
// square). Decorative: the whole card is the link, so the arrow is hidden from screen readers. It fills when the
// card is hovered (the card needs the class "group/card", set for UPageCard in app.config.ts).
defineProps<{
  /** e.g. 'i-lucide-arrow-up-right' for external links */
  icon?: string
}>()
</script>

<template>
  <span
    aria-hidden="true"
    class="ms-auto flex size-9 shrink-0 items-center justify-center rounded-sm border border-primary text-primary transition-colors group-hover/card:bg-primary group-hover/card:text-inverted"
  >
    <UIcon :name="icon ?? 'i-lucide-arrow-right'" class="size-5" />
  </span>
</template>
