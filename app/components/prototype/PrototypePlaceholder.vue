<script setup lang="ts">
// Placeholder for pages that will be built in a later prototype (see context/APPROACH.md)
defineProps<{
  /** Prototype letter and name, e.g. 'A · Find' */
  prototype: string
  /** Requirement IDs from context/REQUIREMENTS.md, e.g. ['FR-01', 'FR-02'] */
  requirements?: string[]
  description?: string
}>()
</script>

<template>
  <UEmpty
    icon="i-lucide-construction"
    :title="`Coming in prototype ${prototype}`"
    :description="description"
    variant="naked"
  >
    <template v-if="requirements?.length" #footer>
      <div class="flex flex-wrap justify-center gap-1">
        <UBadge
          v-for="requirement in requirements"
          :key="requirement"
          :label="requirement"
          color="neutral"
          variant="subtle"
        />
      </div>
    </template>
  </UEmpty>
</template>
