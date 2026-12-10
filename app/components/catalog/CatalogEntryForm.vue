<script setup lang="ts">
import type { StepperItem } from '@nuxt/ui'
import type { AccessRights, Format, Language, License, Periodicity } from '~/types/catalog'
import type { EntryFormValues } from '~/composables/useEntryEdits'
import { accessRights, languages as languageLabels, licenses, officialLanguages, periodicities, QUALITY_MAX } from '~/data/vocabularies'

// The four steps of the entry form, shared by "New entry" and "Edit entry" (FR-16, FR-17, FR-18).
// Keeping one component means the OGD switch and the quality hints behave the same in both flows.
const props = defineProps<{
  /** Existing values when an entry is edited; empty defaults when a new entry is created */
  initial?: Partial<EntryFormValues>
  /** Title of the page, e.g. "Describe a new entry" */
  heading: string
  /** Short explanation below the heading */
  intro: string
  /** Label of the last button, e.g. "Submit for review" */
  submitLabel: string
  /** Shown above the form, e.g. the status of the entry being edited */
  notice?: { title: string, description: string, color: 'info' | 'warning' | 'neutral' }
}>()

const emit = defineEmits<{
  submit: [values: EntryFormValues]
  saveDraft: [values: EntryFormValues]
}>()

const { themes, organizations } = useCatalog()
const { organization } = usePrototype()

const step = ref(0)

// Research question "wizard or one page with a quality sidebar?" (usePrototypeVariants): in the one-page
// variant all four sections are shown below each other, without "Back" and "Continue"
const { variants } = usePrototypeVariants()
const singlePage = computed(() => variants.value.entryForm === 'single')

/** Show a section: always on one page, otherwise only the current step */
function showsStep(index: number) {
  return singlePage.value || step.value === index
}

const steps: StepperItem[] = [
  { value: 0, title: 'Basics', description: 'Title, description, theme', icon: 'i-lucide-file-text' },
  { value: 1, title: 'Access and use', description: 'Access level, OGD, terms of use', icon: 'i-lucide-lock-open' },
  { value: 2, title: 'Files and contact', description: 'Downloads and contact point', icon: 'i-lucide-paperclip' },
  { value: 3, title: 'Check and publish', description: 'Quality hints and release', icon: 'i-lucide-circle-check' }
]

const form = reactive<EntryFormValues>({
  title: '',
  description: '',
  themeIds: [],
  keywords: [],
  publisherId: organization.value?.id ?? '',
  languages: ['de'],
  accessRights: 'public',
  isOpenData: false,
  license: 'none',
  periodicity: 'yearly',
  spatial: 'Switzerland',
  contactName: '',
  contactEmail: '',
  distributionTitle: '',
  distributionUrl: '',
  distributionFormat: 'CSV',
  translations: {},
  ...props.initial
})

// Title and description in the other official languages chosen under "Languages of the metadata" (FR-29).
// English is the language of the prototype and uses the main fields.
type TranslationLanguage = keyof EntryFormValues['translations']
const translationLanguages = computed(() => form.languages.filter((code): code is TranslationLanguage => code !== 'en'))
watch(translationLanguages, (codes) => {
  for (const code of codes) {
    form.translations[code] ??= { title: '', description: '' }
  }
}, { immediate: true })

const themeOptions = computed(() => themes.map(theme => ({ label: theme.label, value: theme.id })))
const organizationOptions = computed(() => organizations.map(org => ({ label: org.name, value: org.id })))
const accessOptions = computed(() => (Object.keys(accessRights) as AccessRights[]).map(value => ({
  label: accessRights[value].label,
  value,
  description: accessRights[value].description
})))
type OpenLicense = Exclude<License, 'none'>
const licenseOptions = computed(() => (Object.keys(licenses) as License[])
  .filter((value): value is OpenLicense => value !== 'none')
  .map(value => ({ label: licenses[value].label, value })))
const periodicityOptions = computed(() => (Object.keys(periodicities) as Periodicity[])
  .map(value => ({ label: periodicities[value].label, value })))
const languageOptions = computed(() => (Object.keys(languageLabels) as Language[])
  .map(value => ({ label: languageLabels[value].label, value })))
const formatOptions: Format[] = ['CSV', 'JSON', 'XLSX', 'XML', 'GeoJSON', 'SHP', 'GeoPackage', 'PDF', 'Parquet']

// --- quality hints (FR-18, simplified MQA) ------------------------------------------------------
interface QualityHint {
  id: string
  label: string
  points: number
  done: boolean
  suggestion: string
}

/** Federal entries need at least two official languages (Leitfaden ch. 7.4, FR-29) */
const isFederal = computed(() => organizations.find(org => org.id === form.publisherId)?.level === 'federal')
const officialLanguageCount = computed(() => form.languages.filter(code => officialLanguages.includes(code)).length)

const hints = computed<QualityHint[]>(() => [
  {
    id: 'title',
    label: 'Title',
    points: 40,
    done: form.title.trim().length >= 10,
    suggestion: 'Use a descriptive title of at least 10 characters.'
  },
  {
    id: 'description',
    label: 'Description',
    points: 60,
    done: form.description.trim().length >= 80,
    suggestion: 'Describe the content in at least 80 characters so that users know what to expect.'
  },
  {
    id: 'theme',
    label: 'Theme',
    points: 40,
    done: form.themeIds.length > 0,
    suggestion: 'Choose at least one theme so that the entry can be found.'
  },
  {
    id: 'keywords',
    label: 'Keywords',
    points: 30,
    done: form.keywords.length >= 2,
    suggestion: 'Add at least two keywords, ideally from a controlled vocabulary.'
  },
  {
    id: 'contact',
    label: 'Contact point',
    points: 50,
    done: Boolean(form.contactName.trim() && form.contactEmail.trim()),
    suggestion: 'Add a contact person so that users can ask questions.'
  },
  {
    id: 'distribution',
    label: 'Download',
    points: 60,
    done: Boolean(form.distributionTitle.trim() && form.distributionUrl.trim()),
    suggestion: 'Add at least one download with a working address.'
  },
  {
    id: 'license',
    label: 'Terms of use',
    points: 50,
    done: form.license !== 'none',
    suggestion: 'Choose terms of use. Open data needs a licence.'
  },
  {
    id: 'languages',
    label: 'Languages',
    points: 20,
    done: !isFederal.value || officialLanguageCount.value >= 2,
    suggestion: 'Federal metadata should be available in at least two official languages.'
  }
])

const qualityScore = computed(() => hints.value.filter(hint => hint.done).reduce((sum, hint) => sum + hint.points, 0))
const qualityMax = computed(() => hints.value.reduce((sum, hint) => sum + hint.points, 0))
const openHints = computed(() => hints.value.filter(hint => !hint.done))

// --- OGD switch (FR-16) -------------------------------------------------------------------------
const canPublishAsOgd = computed(() => form.accessRights === 'public')

watch(() => form.accessRights, (value) => {
  if (value !== 'public') {
    form.isOpenData = false
  }
})

watch(() => form.isOpenData, (value) => {
  if (value && form.license === 'none') {
    form.license = 'terms_by'
  }
})

const ogdConsequences = computed(() => [
  'The entry also appears when “Open data only” is chosen in the search.',
  'The data must be publicly accessible and have terms of use.',
  'The entry is reported to data.europa.eu.',
  'You can remove the OGD publication later without deleting the entry.'
])

// --- steps --------------------------------------------------------------------------------------
const canContinue = computed(() => {
  if (step.value === 0) {
    return form.title.trim().length >= 10 && form.description.trim().length >= 80 && form.themeIds.length > 0
  }
  if (step.value === 1) {
    return !form.isOpenData || form.license !== 'none'
  }
  return true
})

/** One page: the same required fields as the wizard steps before the entry can be submitted */
const isComplete = computed(() => form.title.trim().length >= 10 && form.description.trim().length >= 80
  && form.themeIds.length > 0 && (!form.isOpenData || form.license !== 'none'))

function values(): EntryFormValues {
  // Only the languages that are still chosen, and only texts that were filled in
  const translations = Object.fromEntries(translationLanguages.value
    .map(code => [code, form.translations[code]])
    .filter(([, text]) => text && (text as { title: string }).title.trim()))
  return { ...form, themeIds: [...form.themeIds], keywords: [...form.keywords], languages: [...form.languages], translations }
}

defineExpose({ step })
</script>

<template>
  <div class="mx-auto flex max-w-4xl flex-col gap-6">
    <div>
      <h1 class="text-xl font-semibold text-highlighted">
        {{ heading }}
      </h1>
      <p class="mt-1 text-sm text-muted">
        {{ intro }}
      </p>
    </div>

    <UAlert
      v-if="notice"
      :icon="notice.color === 'warning' ? 'i-lucide-triangle-alert' : 'i-lucide-info'"
      :color="notice.color"
      variant="subtle"
      :title="notice.title"
      :description="notice.description"
    />

    <UStepper v-if="!singlePage" v-model="step" :items="steps" />

    <div class="grid gap-6 lg:grid-cols-3 lg:items-start">
      <div class="flex flex-col gap-6 lg:col-span-2">
        <!-- Step 1: basics -->
        <h2 v-if="singlePage" class="flex items-center gap-2 font-semibold text-highlighted">
          <UIcon :name="steps[0]!.icon!" class="size-5 text-muted" />
          {{ steps[0]!.title }}
        </h2>
        <template v-if="showsStep(0)">
          <UFormField label="Title" required description="At least 10 characters.">
            <UInput v-model="form.title" placeholder="e.g. Public car parks and occupancy" class="w-full" />
          </UFormField>

          <UFormField label="Description" required description="At least 80 characters.">
            <UTextarea
              v-model="form.description"
              :rows="4"
              placeholder="What does the data contain, and what can it be used for?"
              class="w-full"
            />
          </UFormField>

          <UFormField label="Organisation" required>
            <USelect v-model="form.publisherId" :items="organizationOptions" class="w-full" />
          </UFormField>

          <UFormField label="Themes" required description="Choose at least one.">
            <USelectMenu
              v-model="form.themeIds"
              :items="themeOptions"
              value-key="value"
              multiple
              placeholder="Choose themes"
              class="w-full"
            />
          </UFormField>

          <UFormField label="Keywords" description="Press Enter to add a keyword.">
            <UInputTags v-model="form.keywords" placeholder="Add a keyword" class="w-full" />
          </UFormField>

          <UFormField
            :label="isFederal ? 'Languages of the metadata' : 'Languages of the metadata (optional)'"
            :description="isFederal ? 'Federal entries need at least two official languages.' : undefined"
          >
            <USelectMenu
              v-model="form.languages"
              :items="languageOptions"
              value-key="value"
              multiple
              placeholder="Choose languages"
              class="w-full"
            />
          </UFormField>

          <!-- Title and description in the chosen official languages (FR-29) -->
          <div
            v-for="code in translationLanguages"
            :key="code"
            class="flex flex-col gap-4 rounded-sm border border-default p-4"
          >
            <p class="font-bold text-highlighted">
              In {{ languageLabels[code].label }}
            </p>
            <UFormField :label="`Title (${languageLabels[code].label}, optional)`">
              <UInput v-model="form.translations[code]!.title" :lang="code" class="w-full" />
            </UFormField>
            <UFormField :label="`Description (${languageLabels[code].label}, optional)`">
              <UTextarea
                v-model="form.translations[code]!.description"
                :lang="code"
                :rows="3"
                class="w-full"
              />
            </UFormField>
          </div>
        </template>

        <!-- Step 2: access and use -->
        <h2 v-if="singlePage" class="flex items-center gap-2 border-t border-default pt-6 font-semibold text-highlighted">
          <UIcon :name="steps[1]!.icon!" class="size-5 text-muted" />
          {{ steps[1]!.title }}
        </h2>
        <template v-if="showsStep(1)">
          <UFormField label="Access level of the data" required>
            <URadioGroup v-model="form.accessRights" :items="accessOptions" />
          </UFormField>

          <UFormField label="Update frequency">
            <USelect v-model="form.periodicity" :items="periodicityOptions" class="w-full" />
          </UFormField>

          <UFormField label="Area covered">
            <UInput v-model="form.spatial" placeholder="e.g. Switzerland" class="w-full" />
          </UFormField>

          <UFormField label="Terms of use" :required="form.isOpenData">
            <USelect
              :model-value="form.license === 'none' ? undefined : form.license"
              :items="licenseOptions"
              placeholder="Choose terms of use"
              class="w-full"
              @update:model-value="(value?: OpenLicense) => { form.license = value ?? 'none' }"
            />
          </UFormField>

          <div class="rounded-lg border border-default p-4">
            <USwitch
              v-model="form.isOpenData"
              label="Also publish as open data (OGD)"
              description="The entry then also appears when “Open data only” is chosen in the search."
              :disabled="!canPublishAsOgd"
            />

            <UAlert
              v-if="!canPublishAsOgd"
              class="mt-3"
              icon="i-lucide-info"
              color="neutral"
              variant="subtle"
              title="Open data needs public access"
              description="Only entries whose data is public can be published as open data. Change the access level to “Public” first."
            />

            <div v-else-if="form.isOpenData" class="mt-3 rounded-md bg-elevated/50 p-3">
              <p class="text-sm font-medium text-toned">
                What this means
              </p>
              <ul class="mt-1 list-disc space-y-1 ps-5 text-sm text-muted">
                <li v-for="consequence in ogdConsequences" :key="consequence">
                  {{ consequence }}
                </li>
              </ul>
            </div>
          </div>
        </template>

        <!-- Step 3: files and contact -->
        <h2 v-if="singlePage" class="flex items-center gap-2 border-t border-default pt-6 font-semibold text-highlighted">
          <UIcon :name="steps[2]!.icon!" class="size-5 text-muted" />
          {{ steps[2]!.title }}
        </h2>
        <template v-if="showsStep(2)">
          <UFormField label="Download title">
            <UInput v-model="form.distributionTitle" placeholder="e.g. Occupancy" class="w-full" />
          </UFormField>

          <div class="grid gap-4 sm:grid-cols-[1fr_auto]">
            <UFormField label="Download address">
              <UInput v-model="form.distributionUrl" placeholder="https://data.example.ch/file.csv" class="w-full" />
            </UFormField>
            <UFormField label="Format">
              <USelect v-model="form.distributionFormat" :items="formatOptions" class="w-full sm:w-32" />
            </UFormField>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField label="Contact person">
              <UInput v-model="form.contactName" placeholder="Name or unit" class="w-full" />
            </UFormField>
            <UFormField label="Contact e-mail">
              <UInput
                v-model="form.contactEmail"
                type="email"
                placeholder="name@example.ch"
                class="w-full"
              />
            </UFormField>
          </div>

          <UAlert
            icon="i-lucide-info"
            color="neutral"
            variant="subtle"
            title="No download needed for internal entries"
            description="If the data is not public, you can leave the download empty. Users then see how to request access."
          />
        </template>

        <!-- Step 4: check and publish -->
        <h2 v-if="singlePage" class="flex items-center gap-2 border-t border-default pt-6 font-semibold text-highlighted">
          <UIcon :name="steps[3]!.icon!" class="size-5 text-muted" />
          {{ steps[3]!.title }}
        </h2>
        <template v-if="showsStep(3)">
          <UCard>
            <template #header>
              <h2 class="font-semibold text-highlighted">
                Summary
              </h2>
            </template>

            <dl class="grid grid-cols-1 gap-x-4 gap-y-3 text-sm sm:grid-cols-[auto_1fr]">
              <dt class="font-medium text-toned">
                Title
              </dt>
              <dd class="text-muted">
                {{ form.title || '–' }}
              </dd>

              <dt class="font-medium text-toned">
                Access level
              </dt>
              <dd class="text-muted">
                {{ accessRights[form.accessRights].label }}
              </dd>

              <dt class="font-medium text-toned">
                Open data
              </dt>
              <dd class="text-muted">
                {{ form.isOpenData ? 'Yes, also published as OGD' : 'No' }}
              </dd>

              <dt class="font-medium text-toned">
                Terms of use
              </dt>
              <dd class="text-muted">
                {{ form.license === 'none' ? '–' : licenses[form.license].label }}
              </dd>

              <dt class="font-medium text-toned">
                Download
              </dt>
              <dd class="text-muted">
                {{ form.distributionTitle || '–' }}
              </dd>

              <dt class="font-medium text-toned">
                Contact
              </dt>
              <dd class="text-muted">
                {{ form.contactName || '–' }}
              </dd>
            </dl>
          </UCard>

          <UAlert
            v-if="openHints.length"
            icon="i-lucide-triangle-alert"
            color="warning"
            variant="subtle"
            :title="`${openHints.length} ${openHints.length === 1 ? 'hint' : 'hints'} before publishing`"
            :description="openHints.map(hint => hint.suggestion).join(' ')"
          />

          <UAlert
            v-else
            icon="i-lucide-circle-check"
            color="success"
            variant="subtle"
            title="All quality hints are met"
            description="The entry can be submitted for review."
          />
        </template>

        <div class="flex flex-wrap items-center justify-between gap-3 border-t border-default pt-4">
          <UButton
            v-if="!singlePage"
            label="Back"
            leading-icon="i-lucide-arrow-left"
            color="neutral"
            variant="outline"
            :disabled="step === 0"
            @click="step--"
          />
          <div class="flex items-center gap-2">
            <UButton
              label="Save as draft"
              icon="i-lucide-save"
              color="neutral"
              variant="outline"
              @click="emit('saveDraft', values())"
            />
            <UButton
              v-if="!singlePage && step < steps.length - 1"
              label="Continue"
              trailing-icon="i-lucide-arrow-right"
              :disabled="!canContinue"
              @click="step++"
            />
            <UButton
              v-else
              :label="submitLabel"
              icon="i-lucide-send"
              :disabled="singlePage && !isComplete"
              @click="emit('submit', values())"
            />
          </div>
        </div>
      </div>

      <!-- Quality sidebar (FR-18) -->
      <UCard class="lg:sticky lg:top-4">
        <template #header>
          <h2 class="font-semibold text-highlighted">
            Metadata quality
          </h2>
        </template>

        <div class="flex flex-col gap-4">
          <div>
            <div class="flex items-baseline gap-2">
              <span class="text-2xl font-semibold text-highlighted">{{ qualityScore }}</span>
              <span class="text-sm text-muted">of {{ qualityMax }} points</span>
            </div>
            <UProgress
              :model-value="qualityScore"
              :max="qualityMax"
              :color="qualityScore >= qualityMax * 0.8 ? 'success' : qualityScore >= qualityMax * 0.5 ? 'warning' : 'error'"
              class="mt-2"
            />
          </div>

          <ul class="flex flex-col gap-2 text-sm">
            <li v-for="hint in hints" :key="hint.id" class="flex items-start gap-2">
              <UIcon
                :name="hint.done ? 'i-lucide-circle-check' : 'i-lucide-circle-dashed'"
                class="mt-0.5 size-4 shrink-0"
                :class="hint.done ? 'text-success' : 'text-dimmed'"
              />
              <span :class="hint.done ? 'text-muted' : 'text-toned'">
                {{ hint.label }}
                <span class="text-dimmed">({{ hint.points }} points)</span>
              </span>
            </li>
          </ul>

          <p class="text-xs text-dimmed">
            Simplified version of the Metadata Quality Assessment (MQA). The full MQA rates up to
            {{ QUALITY_MAX }} points; this form checks {{ qualityMax }} of them.
          </p>
        </div>
      </UCard>
    </div>
  </div>
</template>
