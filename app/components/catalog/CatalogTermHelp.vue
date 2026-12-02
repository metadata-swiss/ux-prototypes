<script setup lang="ts">
import type { GlossaryTerm } from '~/data/glossary'
import { glossary } from '~/data/glossary'

// Small "?" button that explains a technical term in a popover (prototype B, step 3, FR-12)
const props = defineProps<{
  term: GlossaryTerm
}>()

const entry = computed(() => glossary[props.term])
</script>

<template>
  <UPopover :content="{ side: 'top', align: 'center' }" arrow>
    <UButton
      icon="i-lucide-circle-help"
      color="neutral"
      variant="link"
      size="xs"
      class="p-0.5 align-middle text-dimmed hover:text-default"
      :aria-label="`What does “${entry.title}” mean?`"
    />

    <template #content>
      <div class="max-w-xs p-3 text-sm">
        <p class="font-semibold text-highlighted">
          {{ entry.title }}
        </p>
        <p class="mt-1 text-muted">
          {{ entry.text }}
        </p>
      </div>
    </template>
  </UPopover>
</template>
