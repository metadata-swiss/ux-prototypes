<script setup lang="ts">
import type { StepperItem } from '@nuxt/ui'
import { emptyDraft, showcaseQuestions } from '~/composables/useShowcaseDrafts'
import { showcaseAuthorTypes, showcaseContentTypes } from '~/data/vocabularies'

// Showcase submission in two steps with editorial review (FR-32).
// Reference: context/sources/Layouts/showcase/showcase-submit.html and Submission workflow.md
definePageMeta({ layout: 'portal' })

useSeoMeta({ title: 'Submit a showcase', description: 'Show how you reuse open data from metadata.swiss.' })

const { themes, catalog, getItem } = useCatalog()
const { saveDraft, submitDraft } = useShowcaseDrafts()
const toast = useToast()

const draft = ref(emptyDraft())
const step = ref(0)
const submitted = ref(false)
const savedAt = ref<string>()

// Step 2 can only be reached once the required fields of step 1 are filled in
const steps = computed<StepperItem[]>(() => [
  { title: 'Basic information', description: 'Title, link, type and data used', icon: 'i-lucide-file-text' },
  { title: 'Tell us a little more', description: 'Optional questions for the description', icon: 'i-lucide-message-square-text', disabled: !canContinue.value }
])

const contentTypes = Object.entries(showcaseContentTypes).map(([value, entry]) => ({ label: entry.label, value }))
const authorTypes = Object.entries(showcaseAuthorTypes).map(([value, entry]) => ({ label: entry.label, value }))

const themeOptions = computed(() => themes.map(theme => ({ label: theme.label, value: theme.id })))

/** Only published entries can be referenced */
const itemOptions = computed(() => catalog
  .filter(item => item.publicationStatus === 'published')
  .map(item => ({ label: item.title, value: item.id })))

const answeredCount = computed(() => showcaseQuestions.filter(question => (draft.value.answers[question.id] ?? '').trim()).length)

const canContinue = computed(() => Boolean(
  draft.value.title.trim()
  && draft.value.subtitle.trim()
  && /^https?:\/\/.+/.test(draft.value.url)
  && draft.value.email.trim()
  && draft.value.themeIds.length
  && draft.value.itemIds.length
))

function save() {
  saveDraft(draft.value)
  savedAt.value = new Date().toISOString()
  toast.add({ title: 'Draft saved', description: 'You can continue later in this browser.', icon: 'i-lucide-save', color: 'success' })
}

function submit() {
  if (!canContinue.value) {
    return
  }
  submitDraft(draft.value)
  submitted.value = true
}

function reset() {
  draft.value = emptyDraft()
  step.value = 0
  submitted.value = false
  savedAt.value = undefined
}

const selectedItems = computed(() => draft.value.itemIds
  .map(id => getItem(id))
  .filter((item): item is NonNullable<typeof item> => Boolean(item)))
</script>

<template>
  <UContainer class="max-w-3xl pb-16">
    <UPageHeader
      title="Submit a showcase"
      description="Show how you reuse data from metadata.swiss. Your showcase is reviewed by the editorial team before it is published."
    />

    <UAlert
      v-if="submitted"
      class="mt-6"
      icon="i-lucide-circle-check"
      color="success"
      variant="subtle"
      title="Thank you for your contribution"
      description="Your showcase has been submitted and will now be reviewed by the editorial team. You will be notified once it is published."
      :actions="[
        { label: 'All showcases', to: '/showcases', color: 'success', variant: 'solid' },
        { label: 'Submit another', color: 'neutral', variant: 'outline', onClick: reset }
      ]"
    />

    <template v-else>
      <UStepper v-model="step" :items="steps" class="mt-8" />

      <UAlert
        class="mt-6"
        icon="i-lucide-info"
        color="neutral"
        variant="subtle"
        title="What happens with your answers"
        description="Your submission is sent to the editorial team (info@metadata.swiss). The team uses your answers to write the description of the showcase, may shorten it, and publishes it after a check. Images and videos can be added later in agreement with the team."
      />

      <div v-if="step === 0" class="mt-8 flex flex-col gap-6">
        <UFormField label="Title" required>
          <UInput v-model="draft.title" placeholder="A short, descriptive title" class="w-full" />
        </UFormField>

        <UFormField label="Subtitle" required hint="One sentence that describes the showcase">
          <UInput v-model="draft.subtitle" placeholder="What does your showcase show?" class="w-full" />
        </UFormField>

        <UFormField label="Link to the showcase" required hint="https://…">
          <UInput v-model="draft.url" placeholder="https://example.ch/my-showcase" class="w-full" />
        </UFormField>

        <UFormField label="Type of content" required>
          <USelect v-model="draft.contentType" :items="contentTypes" class="w-full" />
        </UFormField>

        <div class="grid gap-4 sm:grid-cols-2">
          <UFormField label="Author type">
            <USelect v-model="draft.authorType" :items="authorTypes" class="w-full" />
          </UFormField>
          <UFormField label="Author">
            <UInput v-model="draft.authorName" placeholder="Name or organisation" class="w-full" />
          </UFormField>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <UFormField label="E-mail address" required hint="Not published">
            <UInput
              v-model="draft.email"
              type="email"
              placeholder="name@example.ch"
              class="w-full"
            />
          </UFormField>
          <UFormField label="GitHub account" hint="Optional">
            <UInput v-model="draft.github" placeholder="username" class="w-full" />
          </UFormField>
        </div>

        <UFormField label="Categories" required hint="Based on the EU data themes">
          <USelectMenu
            v-model="draft.themeIds"
            :items="themeOptions"
            value-key="value"
            multiple
            placeholder="Choose themes"
            class="w-full"
          />
        </UFormField>

        <UFormField label="Tags" hint="Press Enter to add a tag">
          <UInputTags v-model="draft.keywords" placeholder="Add a tag" class="w-full" />
        </UFormField>

        <UFormField label="Datasets used" required hint="Which entries of metadata.swiss does your showcase use?">
          <USelectMenu
            v-model="draft.itemIds"
            :items="itemOptions"
            value-key="value"
            multiple
            placeholder="Search for an entry"
            class="w-full"
          />
        </UFormField>

        <UAlert
          v-if="selectedItems.length"
          icon="i-lucide-database"
          color="neutral"
          variant="subtle"
          :title="`${selectedItems.length} ${selectedItems.length === 1 ? 'entry' : 'entries'} selected`"
          :description="selectedItems.map(item => item.title).join(' · ')"
        />

        <div class="flex flex-wrap items-center justify-between gap-3 border-t border-default pt-4">
          <div class="flex items-center gap-2">
            <UButton
              label="Save as draft"
              icon="i-lucide-save"
              color="neutral"
              variant="outline"
              @click="save"
            />
            <span v-if="savedAt" class="text-sm text-muted">
              Draft saved {{ formatDateTime(savedAt) }}
            </span>
          </div>
          <UButton
            label="Continue"
            trailing-icon="i-lucide-arrow-right"
            :disabled="!canContinue"
            @click="step = 1"
          />
        </div>
      </div>

      <div v-else class="mt-8 flex flex-col gap-6">
        <UAlert
          icon="i-lucide-info"
          color="info"
          variant="subtle"
          title="All questions are optional"
          description="Answer only the questions that matter to you. The editorial team uses your answers to write the description of your showcase."
        />

        <UFormField
          v-for="question in showcaseQuestions"
          :key="question.id"
          :label="question.label"
        >
          <UTextarea v-model="draft.answers[question.id]" :rows="2" class="w-full" />
        </UFormField>

        <p class="text-sm text-muted">
          {{ answeredCount }} of {{ showcaseQuestions.length }} questions answered.
        </p>

        <div class="flex flex-wrap items-center justify-between gap-3 border-t border-default pt-4">
          <UButton
            label="Back"
            leading-icon="i-lucide-arrow-left"
            color="neutral"
            variant="outline"
            @click="step = 0"
          />
          <div class="flex items-center gap-2">
            <UButton
              label="Save as draft"
              icon="i-lucide-save"
              color="neutral"
              variant="outline"
              @click="save"
            />
            <UButton
              label="Submit showcase"
              icon="i-lucide-send"
              :disabled="!canContinue"
              @click="submit"
            />
          </div>
        </div>
      </div>
    </template>
  </UContainer>
</template>
