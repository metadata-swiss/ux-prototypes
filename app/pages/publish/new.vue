<script setup lang="ts">
import type { EntryFormValues } from '~/composables/useEntryEdits'

// New entry wizard: step by step, help at the field, quality hints and the switch "also publish as OGD"
// (FR-16, FR-17, FR-18). Reference: context/sources/Layouts/my-mds.html, "Create new resource"
// The form itself is CatalogEntryForm, shared with the editor at /publish/entries/[id].
useSeoMeta({ title: 'New entry' })

const toast = useToast()
const submitted = ref(false)

function publish(values: EntryFormValues) {
  submitted.value = true
  toast.add({
    title: 'Entry submitted',
    description: `“${values.title}” is now in review. The platform administration checks it before it is published.`,
    icon: 'i-lucide-circle-check',
    color: 'success'
  })
}

function saveDraft(values: EntryFormValues) {
  // A new entry has no id yet, so the prototype cannot store it. Say so instead of pretending.
  toast.add({
    title: 'Draft not stored in the prototype',
    description: `“${values.title || 'Untitled entry'}” stays in the form. In the real platform it would be saved as a draft and appear under “My entries”.`,
    icon: 'i-lucide-info',
    color: 'info'
  })
}

function reset() {
  submitted.value = false
}
</script>

<template>
  <UDashboardPanel id="publish-new">
    <template #header>
      <UDashboardNavbar title="New entry">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <UAlert
        v-if="submitted"
        icon="i-lucide-circle-check"
        color="success"
        variant="subtle"
        title="Entry submitted for review"
        description="The entry is now in review. You can find it under “My entries” and continue editing it there."
        :actions="[
          { label: 'My entries', to: '/publish/entries', color: 'success', variant: 'solid' },
          { label: 'Create another entry', color: 'neutral', variant: 'outline', onClick: reset }
        ]"
      />

      <CatalogEntryForm
        v-else
        heading="Describe a new entry"
        intro="Record the metadata once. You decide at the end whether the entry is also published as open data."
        submit-label="Submit for review"
        @submit="publish"
        @save-draft="saveDraft"
      />
    </template>
  </UDashboardPanel>
</template>
