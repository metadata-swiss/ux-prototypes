<script setup lang="ts">
import type { PrototypeVariants } from '~/composables/usePrototypeVariants'
import { describeVariants, variantOptions } from '~/composables/usePrototypeVariants'

// Test session: the moderator sets a short code (e.g. T3) before each usability test, so that all
// feedback, questions, requests and events of that participant are stored together.
// See context/TEST-ROUND-1.md.
definePageMeta({ layout: 'portal' })

useSeoMeta({ title: 'Test session' })

const { session, setSession, clearSession } = useTestSession()
const { storageStatus } = useFeedback()

// The storage status depends on a request that may resolve differently on server and client,
// so it is only rendered after mounting (avoids a hydration mismatch).
const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})
const toast = useToast()

// The session code may be adopted from ?session= on the client, so the field is filled after
// mounting (avoids a hydration mismatch between server and client).
const input = ref('')
onMounted(() => {
  input.value = session.value ?? ''
})

const suggestions = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6']

function save() {
  setSession(input.value)
  toast.add({
    title: input.value ? `Test session ${session.value}` : 'Test session cleared',
    description: input.value
      ? 'All feedback from this browser is now stored under this code.'
      : 'Feedback is stored without a session code.',
    icon: 'i-lucide-user-check',
    color: 'success'
  })
}

function useSuggestion(code: string) {
  input.value = code
  save()
}

// Variants of the open research questions (USER-RESEARCH.md §4), set per participant
const { variants, isDefault, setVariant, resetVariants } = usePrototypeVariants()
const { track } = useTestEvents()

function chooseVariant<K extends keyof PrototypeVariants>(key: K, value: PrototypeVariants[K]) {
  setVariant(key, value)
  track({ type: 'variants', detail: describeVariants(variants.value) })
}

function resetAllVariants() {
  resetVariants()
  track({ type: 'variants', detail: describeVariants(variants.value) })
}

function reset() {
  input.value = ''
  clearSession()
  toast.add({ title: 'Test session cleared', icon: 'i-lucide-user-x', color: 'neutral' })
}
</script>

<template>
  <UContainer class="max-w-2xl pb-16">
    <UPageHeader
      title="Test session"
      description="Set a short code before each usability test. All feedback, questions and task events from this browser are then stored under that code."
    />

    <UAlert
      class="mt-6"
      icon="i-lucide-flask-conical"
      color="neutral"
      variant="subtle"
      title="For moderated tests only"
      description="Participants do not need to do anything: the code is stored in a cookie and attached automatically."
    />

    <UCard class="mt-6">
      <div class="flex flex-col gap-4">
        <UFormField label="Session code" description="Letters, digits and dashes, e.g. T3 or PILOT-2.">
          <UInput
            v-model="input"
            placeholder="T3"
            class="w-full"
            @keyup.enter="save"
          />
        </UFormField>

        <div class="flex flex-wrap gap-2">
          <UButton
            v-for="code in suggestions"
            :key="code"
            :label="code"
            color="neutral"
            variant="outline"
            size="sm"
            @click="useSuggestion(code)"
          />
        </div>

        <div class="flex flex-wrap items-center gap-2 border-t border-default pt-4">
          <UButton label="Save session code" icon="i-lucide-check" @click="save" />
          <UButton
            v-if="isMounted && session"
            label="Clear"
            icon="i-lucide-x"
            color="neutral"
            variant="ghost"
            @click="reset"
          />
          <UBadge
            v-if="isMounted && session"
            :label="`Active: ${session}`"
            color="primary"
            variant="subtle"
            class="ms-auto"
          />
        </div>
      </div>
    </UCard>

    <UCard class="mt-6">
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="font-semibold text-highlighted">
              Variants for this participant
            </h2>
            <p class="text-sm text-muted">
              Open research questions are tested with two or three variants. The choice is stored with every scenario result.
            </p>
          </div>
          <UButton
            v-if="!isDefault"
            label="Back to the defaults"
            icon="i-lucide-rotate-ccw"
            color="neutral"
            variant="ghost"
            size="sm"
            @click="resetAllVariants"
          />
        </div>
      </template>
      <div class="flex flex-col gap-6">
        <UFormField
          v-for="(definition, key) in variantOptions"
          :key="key"
          :label="definition.label"
          :description="definition.question"
        >
          <URadioGroup
            :model-value="variants[key]"
            :items="definition.options.map(option => ({ ...option }))"
            orientation="horizontal"
            class="mt-2"
            :ui="{ fieldset: 'flex-wrap gap-x-6 gap-y-2' }"
            @update:model-value="(value) => chooseVariant(key, value as PrototypeVariants[typeof key])"
          />
        </UFormField>
      </div>
    </UCard>

    <UAlert
      v-if="isMounted && storageStatus !== 'checking'"
      class="mt-6"
      :icon="storageStatus === 'server' ? 'i-lucide-database' : 'i-lucide-hard-drive'"
      :color="storageStatus === 'server' ? 'success' : 'warning'"
      variant="subtle"
      :title="storageStatus === 'server' ? 'Feedback is stored in the test database' : 'Feedback is stored in this browser only'"
      :description="storageStatus === 'server'
        ? 'The test lead can evaluate it under /admin/feedback and export it as CSV.'
        : 'The database is not available (static build). Feedback stays in this browser and must be copied or sent by e-mail.'"
    />

    <div class="mt-6 flex flex-wrap gap-2">
      <UButton
        label="Scenario runner"
        icon="i-lucide-list-checks"
        to="/test-session/scenarios"
        color="primary"
        variant="solid"
      />
      <UButton
        label="Evaluation"
        icon="i-lucide-table"
        to="/admin/feedback"
        color="neutral"
        variant="outline"
      />
      <UButton
        label="Test guide"
        icon="i-lucide-book-open"
        to="/about"
        color="neutral"
        variant="ghost"
      />
    </div>
  </UContainer>
</template>
