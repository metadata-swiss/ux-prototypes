<script setup lang="ts">
// Catalogue search field, used on the home page and on /search (prototype A).
// The toggles "Whole catalogue" / "Open data only" below the field switch the catalogue view (cookie md-view), so
// that users can choose open data before their first search. Since 30 November 2026 this is the only place to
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

const { view, isOpenDataView, setView } = useCatalogueView()
const { isAiMode } = useSearchMode()

const placeholder = computed(() => {
  if (isAiMode.value) {
    return isOpenDataView.value ? 'Ask a question, e.g. Where do people cycle in Bern?' : 'Ask a question, e.g. Which data shows traffic in Bern?'
  }
  return isOpenDataView.value ? 'Search open data …' : 'Search for datasets, APIs, code lists …'
})

const scopeOptions = [
  { value: 'metadata', label: 'Whole catalogue', icon: undefined },
  { value: 'opendata', label: 'Open data only', icon: 'i-lucide-lock-open' }
] as const

const scopeLabelId = useId()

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

    <!-- Same pattern as the content type toggles on /showcases -->
    <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
      <div class="flex flex-wrap items-center gap-2">
        <span :id="scopeLabelId" class="text-sm text-muted">Search in:</span>
        <div class="flex flex-wrap gap-2" role="group" :aria-labelledby="scopeLabelId">
          <UButton
            v-for="option in scopeOptions"
            :key="option.value"
            :label="option.label"
            :icon="option.icon"
            :color="view === option.value ? 'primary' : 'neutral'"
            :variant="view === option.value ? 'soft' : 'outline'"
            size="sm"
            :aria-pressed="view === option.value"
            @click="setView(option.value)"
          />
        </div>
      </div>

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
