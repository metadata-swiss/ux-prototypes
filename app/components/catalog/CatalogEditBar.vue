<script setup lang="ts">
// Bar at the bottom of the window while an entry is edited on its detail page (useInlineEditing). It stays visible
// while scrolling, so that saving is always one click away, and links to the full form for the fields that cannot be
// edited on the page yet (phase 2: admin frontend in the same look as the public one).
const props = defineProps<{
  itemId: string
}>()

const editing = useInlineEditing()
const errorCount = computed(() => Object.keys(editing?.errors.value ?? {}).length)
</script>

<template>
  <div
    v-if="editing?.editing.value"
    role="region"
    aria-label="Editing this entry"
    class="fixed inset-x-0 bottom-0 z-40 border-t border-default bg-default shadow-[0_-4px_12px_rgb(0_0_0/0.08)]"
  >
    <UContainer class="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex items-start gap-2 text-sm">
        <UIcon name="i-lucide-pencil" class="mt-0.5 size-4 shrink-0 text-secondary" />
        <p>
          <span class="font-bold text-highlighted">You are editing this entry.</span>
          <span class="text-muted">
            <template v-if="errorCount"> {{ errorCount }} {{ errorCount === 1 ? 'field needs' : 'fields need' }} your attention.</template>
            <template v-else-if="editing.dirty.value"> You have unsaved changes.</template>
            <template v-else> Change the highlighted fields directly on the page.</template>
          </span>
        </p>
      </div>
      <div class="flex flex-wrap gap-2">
        <UButton
          label="Open the full form"
          icon="i-lucide-square-pen"
          :to="`/publish/entries/${props.itemId}`"
          color="neutral"
          variant="link"
        />
        <UButton
          label="Cancel"
          color="neutral"
          variant="outline"
          @click="editing.cancel()"
        />
        <UButton
          label="Save changes"
          icon="i-lucide-check"
          :disabled="!editing.dirty.value"
          @click="editing.save()"
        />
      </div>
    </UContainer>
  </div>
</template>
