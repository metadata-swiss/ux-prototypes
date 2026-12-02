<script setup lang="ts">
const { isResetOpen, resetDemoData } = usePrototype()
</script>

<template>
  <UModal
    v-model:open="isResetOpen"
    title="Reset demo data?"
    description="All changes made in the prototype will be lost. The role is set to “Public”. Recommended before every test session."
  >
    <template #footer="{ close }">
      <div class="flex w-full justify-end gap-2">
        <UButton
          label="Cancel"
          color="neutral"
          variant="ghost"
          @click="close"
        />
        <UButton
          label="Reset"
          icon="i-lucide-rotate-ccw"
          color="error"
          @click="resetDemoData"
        />
      </div>
    </template>
  </UModal>
</template>
