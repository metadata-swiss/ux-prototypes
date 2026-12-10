<script setup lang="ts">
// Catalogue search field, used on the home page and on /search (prototype A).
// The toggle "Open data only" below the field switches the catalogue view (cookie md-view), so that users can
// choose open data before their first search. Team review, 9 December 2026: the whole catalogue is the default, so
// it no longer has a button of its own; "Open data only" is a single green toggle (success = positive state). Since 30 November 2026 this is the only place to
// switch the view (the switch in the header was removed); detail pages offer "Show the whole catalogue".
// The switch "AI mode" next to them turns the semantic search on and off (useSearchMode, app/utils/semantic.ts).
const model = defineModel<string>({ default: '' })

defineProps<{
  /** Show a "Search" button next to the field (home page) */
  submitButton?: boolean
}>()

const emit = defineEmits<{
  submit: [value: string]
  clear: []
}>()

const { isOpenDataView, setView } = useCatalogueView()
const { isAiMode } = useSearchMode()

const placeholder = computed(() => {
  if (isAiMode.value) {
    return isOpenDataView.value ? 'Ask a question, e.g. Where do people cycle in Bern?' : 'Ask a question, e.g. Which data shows traffic in Bern?'
  }
  return isOpenDataView.value ? 'Search open data …' : 'Search for datasets, APIs, code lists …'
})

function toggleOpenData() {
  setView(isOpenDataView.value ? 'metadata' : 'opendata')
}

function clear() {
  model.value = ''
  emit('clear')
}
</script>

<template>
  <form role="search" class="flex flex-col gap-3" @submit.prevent="emit('submit', model)">
    <div class="flex gap-2">
      <UInput
        v-model="model"
        :icon="isAiMode ? 'i-lucide-sparkles' : 'i-lucide-search'"
        size="xl"
        :placeholder="placeholder"
        aria-label="Search the catalogue"
        enterkeyhint="search"
        class="min-w-0 flex-1"
        :ui="{ trailing: 'pe-1' }"
      >
        <template v-if="model" #trailing>
          <UButton
            icon="i-lucide-x"
            color="neutral"
            variant="link"
            size="sm"
            aria-label="Clear search"
            @click="clear"
          />
        </template>
      </UInput>

      <UButton
        v-if="submitButton"
        type="submit"
        label="Search"
        size="xl"
      />
    </div>

    <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
      <!-- Filter chip: green outline when off, filled green with a check mark when on -->
      <UButton
        label="Open data only"
        :icon="isOpenDataView ? 'i-lucide-check' : 'i-lucide-lock-open'"
        color="success"
        :variant="isOpenDataView ? 'solid' : 'outline'"
        size="sm"
        class="rounded-full"
        :aria-pressed="isOpenDataView"
        @click="toggleOpenData"
      />

      <div class="flex items-center gap-1">
        <USwitch
          v-model="isAiMode"
          label="AI mode"
          color="secondary"
          checked-icon="i-lucide-sparkles"
          :ui="{ label: 'text-sm font-medium text-default' }"
        />
        <CatalogTermHelp term="ai-mode" />
      </div>
    </div>
  </form>
</template>
