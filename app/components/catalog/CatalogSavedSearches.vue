<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import { describeQuery } from '~/composables/useSavedSearches'

// Save the current search (query + filters) and reopen it later (FR-42).
// The list is kept in the browser, so it is only read after mounting.
const props = defineProps<{
  /** Current query string without "?" */
  query: string
  /** Number of results for the current search */
  resultCount: number
  /** Turns a facet value into a readable label */
  facetLabel: (key: string, value: string) => string
}>()

const { saved, save, removeByQuery, has } = useSavedSearches()
const toast = useToast()

const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})

const isSaved = computed(() => isMounted.value && has(props.query))

const saveOpen = ref(false)
const label = ref('')

const summary = computed(() => describeQuery(props.query, {
  facet: props.facetLabel,
  facetName: key => key
}))

function openSave() {
  label.value = summary.value.slice(0, 60)
  saveOpen.value = true
}

function confirmSave() {
  save(label.value, props.query, props.resultCount)
  saveOpen.value = false
  toast.add({
    title: 'Search saved',
    description: 'You can reopen it from the bookmark menu next to the search field.',
    icon: 'i-lucide-bookmark-check',
    color: 'success'
  })
}

function toggle() {
  if (isSaved.value) {
    removeByQuery(props.query)
    toast.add({ title: 'Saved search removed', icon: 'i-lucide-bookmark-minus', color: 'neutral' })
    return
  }
  openSave()
}

const items = computed<DropdownMenuItem[][]>(() => {
  const entries = isMounted.value ? saved.value : []
  if (!entries.length) {
    return [[{ label: 'No saved searches yet', icon: 'i-lucide-bookmark', disabled: true }]]
  }
  return [
    entries.map(entry => ({
      label: entry.label,
      icon: 'i-lucide-bookmark',
      description: `${describeQuery(entry.query, { facet: props.facetLabel, facetName: key => key })} · ${formatNumber(entry.resultCount)} entries`,
      to: `/search?${entry.query}`,
      onSelect: () => {
        // Navigation happens through `to`; nothing else to do
      }
    })),
    [{
      label: 'Manage saved searches',
      icon: 'i-lucide-settings-2',
      to: '/publish/favourites'
    }]
  ]
})
</script>

<template>
  <div class="flex items-center gap-1">
    <UButton
      :icon="isSaved ? 'i-lucide-bookmark-check' : 'i-lucide-bookmark-plus'"
      :color="isSaved ? 'primary' : 'neutral'"
      :variant="isSaved ? 'soft' : 'outline'"
      size="sm"
      :aria-label="isSaved ? 'Remove this search from the saved searches' : 'Save this search'"
      :title="isSaved ? 'Saved – click to remove' : 'Save this search'"
      @click="toggle"
    />

    <UDropdownMenu :items="items" :content="{ align: 'end' }">
      <UButton
        icon="i-lucide-book-marked"
        color="neutral"
        variant="ghost"
        size="sm"
        aria-label="Open a saved search"
        title="Saved searches"
      >
        <template v-if="isMounted && saved.length" #trailing>
          <UBadge
            :label="String(saved.length)"
            color="neutral"
            variant="subtle"
            size="sm"
          />
        </template>
      </UButton>
    </UDropdownMenu>
  </div>

  <UModal
    v-model:open="saveOpen"
    title="Save this search"
    description="The search text and all filters are saved. You can reopen the search from the bookmark menu."
  >
    <template #body>
      <div class="flex flex-col gap-4">
        <UFormField label="Name" hint="Shown in the list">
          <UInput
            v-model="label"
            class="w-full"
            placeholder="e.g. Charging stations, open data"
            @keyup.enter="confirmSave"
          />
        </UFormField>

        <div class="rounded-lg border border-default p-3">
          <p class="text-sm text-toned">
            {{ summary }}
          </p>
          <p class="mt-1 text-xs text-muted">
            {{ formatNumber(resultCount) }} {{ resultCount === 1 ? 'entry' : 'entries' }} at the moment
          </p>
        </div>
      </div>
    </template>

    <template #footer="{ close }">
      <div class="flex w-full justify-end gap-2">
        <UButton
          label="Cancel"
          color="neutral"
          variant="ghost"
          @click="close"
        />
        <UButton label="Save search" icon="i-lucide-bookmark-plus" @click="confirmSave" />
      </div>
    </template>
  </UModal>
</template>
