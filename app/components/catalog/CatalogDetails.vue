<script setup lang="ts">
import type { CatalogItem } from '~/types/catalog'
import { fieldLabels, languages as languageLabels, officialLanguages, periodicities } from '~/data/vocabularies'

// "Details": the descriptive metadata of an entry (UX brief: additional metadata in sections in the main
// column, separate from the system information in the right column). Plain <dl>: Nuxt UI has no
// description list component.
const props = defineProps<{
  item: CatalogItem
  permalink: string
}>()

const { getOrganization, getTheme, getItem, themes: allThemes } = useCatalog()

// Edit mode of the detail page (useInlineEditing, preparation for phase 2): the editable fields show inputs
const inline = useInlineEditing()
const editing = computed(() => Boolean(inline?.editing.value))
const draft = computed(() => inline!.draft.value)
const errors = computed(() => inline?.errors.value ?? {})

const periodicityItems = Object.entries(periodicities).map(([value, entry]) => ({ label: entry.label, value }))
const languageItems = Object.entries(languageLabels).map(([value, entry]) => ({ label: entry.label, value }))
const themeItems = allThemes.map(theme => ({ label: theme.label, value: theme.id }))

const publisher = computed(() => getOrganization(props.item.publisherId))
const themes = computed(() => props.item.themeIds.map(id => getTheme(id)).filter(theme => !!theme))
const languagesText = computed(() => props.item.languages.map(code => languageLabels[code].label).join(', '))

// Federal metadata must be available in at least two official languages (Leitfaden ch. 7.4, FR-29)
const officialCount = computed(() => props.item.languages.filter(code => officialLanguages.includes(code)).length)
const languageWarning = computed(() => publisher.value?.level === 'federal' && officialCount.value < 2)

const standards = computed(() => (props.item.conformsTo ?? []).map(id => getItem(id)).filter(entry => !!entry))

const timePeriod = computed(() => {
  const temporal = props.item.temporal
  if (!temporal) {
    return undefined
  }
  return temporal.end ? `${formatDate(temporal.start)} – ${formatDate(temporal.end)}` : `Since ${formatDate(temporal.start)}`
})

/** Versions that are dates (e.g. 2026-07-01) are shown in the Swiss date format */
const version = computed(() => {
  const value = props.item.version
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? formatDate(value) : value
})
</script>

<template>
  <section id="details" aria-labelledby="details-title" class="flex scroll-mt-14 flex-col gap-4">
    <h2 id="details-title" class="text-lg font-semibold text-highlighted">
      Details
    </h2>

    <dl
      class="grid grid-cols-1 gap-x-6 gap-y-3 rounded-lg border p-4 text-sm sm:grid-cols-[12rem_1fr]"
      :class="editing ? 'border-dashed border-secondary/60 bg-elevated/40' : 'border-default'"
    >
      <dt class="font-medium text-toned" :class="editing ? 'sm:pt-2.5' : ''">
        <label v-if="editing" for="edit-periodicity">{{ fieldLabels.updateFrequency }}</label>
        <template v-else>
          {{ fieldLabels.updateFrequency }}
        </template>
      </dt>
      <dd class="text-muted">
        <USelect
          v-if="editing"
          id="edit-periodicity"
          v-model="draft.periodicity"
          :items="periodicityItems"
          class="w-full sm:w-64"
        />
        <template v-else>
          {{ periodicities[item.periodicity].label }}
        </template>
      </dd>

      <dt class="font-medium text-toned" :class="editing ? 'sm:pt-2.5' : ''">
        <label v-if="editing" for="edit-spatial">{{ fieldLabels.areaCovered }}</label>
        <template v-else>
          {{ fieldLabels.areaCovered }}
        </template>
      </dt>
      <dd class="text-muted">
        <UInput
          v-if="editing"
          id="edit-spatial"
          v-model="draft.spatial"
          class="w-full"
        />
        <template v-else>
          {{ item.spatial }}
        </template>
      </dd>

      <template v-if="timePeriod">
        <dt class="font-medium text-toned">
          {{ fieldLabels.timePeriod }}
        </dt>
        <dd class="text-muted">
          {{ timePeriod }}
        </dd>
      </template>

      <template v-if="item.temporalResolution">
        <dt class="font-medium text-toned">
          {{ fieldLabels.temporalResolution }}
        </dt>
        <dd class="text-muted">
          {{ item.temporalResolution }}
        </dd>
      </template>

      <dt class="flex items-start gap-0.5 font-medium text-toned">
        <span id="edit-languages-label">{{ fieldLabels.languages }}</span>
        <CatalogTermHelp term="multilingual" />
      </dt>
      <dd v-if="editing" class="flex flex-col gap-1">
        <!-- Name = label + the visible selection, so that what is read out matches what is shown -->
        <USelectMenu
          id="edit-languages"
          v-model="draft.languages"
          :items="languageItems"
          value-key="value"
          multiple
          :search-input="false"
          aria-labelledby="edit-languages-label edit-languages"
          class="w-full"
        />
        <span v-if="errors.languages" class="text-error">{{ errors.languages }}</span>
      </dd>
      <dd v-else class="text-muted">
        {{ languagesText }}
        <span v-if="languageWarning" class="mt-1 flex items-start gap-1 text-warning">
          <UIcon name="i-lucide-triangle-alert" class="mt-0.5 size-4 shrink-0" />
          <span>Federal metadata should be available in at least two official languages.</span>
        </span>
      </dd>

      <dt class="font-medium text-toned">
        <span id="edit-themes-label">{{ fieldLabels.themes }}</span>
      </dt>
      <dd v-if="editing">
        <USelectMenu
          id="edit-themes"
          v-model="draft.themeIds"
          :items="themeItems"
          value-key="value"
          multiple
          aria-labelledby="edit-themes-label edit-themes"
          class="w-full"
        />
      </dd>
      <dd v-else class="flex flex-wrap gap-x-3 gap-y-1">
        <ULink
          v-for="theme in themes"
          :key="theme.id"
          :to="`/search?theme=${theme.id}`"
          class="text-muted underline-offset-2 hover:underline"
        >
          {{ theme.label }}
        </ULink>
      </dd>

      <dt class="font-medium text-toned">
        {{ fieldLabels.keywords }}
      </dt>
      <dd v-if="editing">
        <UInputTags
          v-model="draft.keywords"
          placeholder="Add a keyword"
          :aria-label="fieldLabels.keywords"
          class="w-full"
        />
      </dd>
      <dd v-else class="flex flex-wrap gap-1">
        <UButton
          v-for="keyword in item.keywords"
          :key="keyword"
          :label="keyword"
          :to="{ path: '/search', query: { q: keyword } }"
          color="neutral"
          variant="soft"
          size="xs"
        />
      </dd>

      <template v-if="version">
        <dt class="font-medium text-toned">
          {{ fieldLabels.version }}
        </dt>
        <dd class="text-muted">
          {{ version }}
        </dd>
      </template>

      <template v-if="standards.length">
        <dt class="font-medium text-toned">
          {{ fieldLabels.conformsTo }}
        </dt>
        <dd class="flex flex-col gap-1">
          <ULink
            v-for="standard in standards"
            :key="standard.id"
            :to="`/catalogue/${standard.id}`"
            class="inline-flex items-start gap-1.5 text-primary underline underline-offset-2 hover:decoration-2"
          >
            <CatalogTypeIcon :item="standard" class="mt-0.5" />
            {{ standard.title }}
          </ULink>
        </dd>
      </template>

      <template v-if="item.landingPage">
        <dt class="font-medium text-toned">
          {{ fieldLabels.landingPage }}
        </dt>
        <dd class="min-w-0">
          <ULink :to="item.landingPage" target="_blank" class="break-all text-primary underline underline-offset-2 hover:decoration-2">
            {{ item.landingPage }}
          </ULink>
        </dd>
      </template>

      <dt class="font-medium text-toned">
        {{ fieldLabels.identifier }}
      </dt>
      <dd class="font-mono text-muted">
        {{ item.id }}
      </dd>

      <dt class="font-medium text-toned">
        {{ fieldLabels.permalink }}
      </dt>
      <dd class="min-w-0 break-all text-muted">
        {{ permalink }}
      </dd>
    </dl>
  </section>
</template>
