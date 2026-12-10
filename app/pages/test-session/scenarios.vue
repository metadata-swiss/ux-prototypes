<script setup lang="ts">
import type { ScenarioOutcome } from '~/composables/useScenarioRunner'
import { scenarioOutcomes } from '~/composables/useScenarioRunner'
import { getScenario, scenarioGroups, scenarios } from '~/data/scenarios'

// Scenario runner for moderated usability tests: start a scenario, let the participant work,
// record the outcome. Every start and finish is stored as a task event (see /admin/feedback).
// Source of the wording: context/SCENARIOS.md
definePageMeta({ layout: 'portal' })

useSeoMeta({ title: 'Scenario runner' })

const { session } = useTestSession()
const { runs, active, start, finish, clear, runsFor } = useScenarioRunner()
const toast = useToast()

// Runs live in localStorage, so they are only read after mounting (avoids hydration mismatches)
const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})

const groupFilter = ref<string>('all')
const groupOptions = computed(() => [
  { label: 'All groups', value: 'all' },
  ...Object.entries(scenarioGroups).map(([value, group]) => ({ label: group.label, value }))
])

const visible = computed(() => groupFilter.value === 'all'
  ? scenarios
  : scenarios.filter(scenario => scenario.group === groupFilter.value))

const grouped = computed(() => Object.entries(scenarioGroups)
  .map(([key, group]) => ({
    key,
    ...group,
    items: visible.value.filter(scenario => scenario.group === key)
  }))
  .filter(group => group.items.length))

const finishedRuns = computed(() => (isMounted.value ? runs.value : []).filter(run => run.finishedAt))

const summary = computed(() => {
  const counts = { 'solved': 0, 'solved-with-help': 0, 'not-solved': 0, 'abandoned': 0 }
  for (const run of finishedRuns.value) {
    if (run.outcome) {
      counts[run.outcome] += 1
    }
  }
  return counts
})

const averageDuration = computed(() => {
  const durations = finishedRuns.value.map(run => run.durationSeconds).filter((value): value is number => Boolean(value))
  return durations.length ? Math.round(durations.reduce((sum, value) => sum + value, 0) / durations.length) : 0
})

const activeScenario = computed(() => active.value ? getScenario(active.value.scenarioId) : undefined)

const elapsed = ref(0)
let timer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  timer = setInterval(() => {
    elapsed.value = active.value ? Math.round((Date.now() - Date.parse(active.value.startedAt)) / 1000) : 0
  }, 1000)
})

onBeforeUnmount(() => {
  if (timer) {
    clearInterval(timer)
  }
})

const finishOpen = ref(false)
const finishOutcome = ref<ScenarioOutcome>('solved')
const finishNotes = ref('')

function begin(scenarioId: string) {
  start(scenarioId)
  toast.add({
    title: `Scenario ${scenarioId} started`,
    description: 'Read the task aloud and let the participant work. Do not explain the interface.',
    icon: 'i-lucide-play',
    color: 'info'
  })
}

function openFinish() {
  finishOutcome.value = 'solved'
  finishNotes.value = ''
  finishOpen.value = true
}

function confirmFinish() {
  if (!active.value) {
    return
  }
  finish(active.value.scenarioId, finishOutcome.value, finishNotes.value)
  finishOpen.value = false
  toast.add({
    title: 'Outcome recorded',
    description: `${scenarioOutcomes[finishOutcome.value].label} – stored with the test session.`,
    icon: scenarioOutcomes[finishOutcome.value].icon,
    color: scenarioOutcomes[finishOutcome.value].color
  })
}

function formatDuration(seconds?: number) {
  if (!seconds) {
    return '–'
  }
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return minutes ? `${minutes} min ${rest} s` : `${rest} s`
}
</script>

<template>
  <UContainer class="max-w-5xl pb-16">
    <UPageHeader
      title="Scenario runner"
      description="Run the tasks from the scenario list with a participant and record the outcome. Everything is stored with the test session."
      :links="[
        { label: 'Evaluation', icon: 'i-lucide-table', to: '/admin/feedback', color: 'neutral', variant: 'outline' },
        { label: 'Test session', icon: 'i-lucide-user-check', to: '/test-session', color: 'neutral', variant: 'outline' }
      ]"
    />

    <UAlert
      v-if="isMounted && !session"
      class="mt-6"
      icon="i-lucide-triangle-alert"
      color="warning"
      variant="subtle"
      title="No test session set"
      description="Set a session code first, otherwise the results of different participants cannot be told apart."
      :actions="[{ label: 'Set session code', to: '/test-session', color: 'warning', variant: 'solid' }]"
    />

    <!-- Running scenario -->
    <UCard v-if="activeScenario" class="mt-6 border-primary">
      <div class="flex flex-col gap-4">
        <div class="flex flex-wrap items-center gap-2">
          <UBadge :label="`Scenario ${activeScenario.id}`" color="primary" variant="subtle" />
          <UBadge
            :label="`${formatDuration(elapsed)} running`"
            color="neutral"
            variant="outline"
            icon="i-lucide-timer"
          />
          <UBadge
            v-if="session"
            :label="`Session ${session}`"
            color="neutral"
            variant="outline"
          />
        </div>

        <div>
          <h2 class="text-lg font-semibold text-highlighted">
            {{ activeScenario.title }}
          </h2>
          <p class="mt-2 rounded-lg bg-elevated/60 p-4 text-toned">
            {{ activeScenario.task }}
          </p>
        </div>

        <UCollapsible>
          <UButton
            label="Solution (moderator only)"
            icon="i-lucide-eye-off"
            trailing-icon="i-lucide-chevron-down"
            color="neutral"
            variant="ghost"
            size="sm"
            class="-ms-2.5 group"
            :ui="{ trailingIcon: 'group-data-[state=open]:rotate-180 transition-transform duration-200' }"
          />
          <template #content>
            <p class="mt-2 rounded-lg border border-dashed border-default p-3 text-sm text-muted">
              {{ activeScenario.solution }}
            </p>
          </template>
        </UCollapsible>

        <div class="flex flex-wrap gap-2 border-t border-default pt-4">
          <UButton label="Record outcome" icon="i-lucide-flag" @click="openFinish" />
          <UButton
            label="Abandon"
            icon="i-lucide-circle-slash"
            color="neutral"
            variant="outline"
            @click="finish(activeScenario.id, 'abandoned')"
          />
        </div>
      </div>
    </UCard>

    <!-- Summary -->
    <div v-if="finishedRuns.length" class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <UCard>
        <p class="text-sm text-muted">
          Scenarios run
        </p>
        <p class="text-2xl font-semibold text-highlighted">
          {{ formatNumber(finishedRuns.length) }}
        </p>
      </UCard>
      <UCard>
        <p class="text-sm text-muted">
          Solved independently
        </p>
        <p class="text-2xl font-semibold text-success">
          {{ formatNumber(summary.solved) }}
        </p>
      </UCard>
      <UCard>
        <p class="text-sm text-muted">
          With help
        </p>
        <p class="text-2xl font-semibold text-warning">
          {{ formatNumber(summary['solved-with-help']) }}
        </p>
      </UCard>
      <UCard>
        <p class="text-sm text-muted">
          Not solved
        </p>
        <p class="text-2xl font-semibold text-error">
          {{ formatNumber(summary['not-solved']) }}
        </p>
      </UCard>
      <UCard>
        <p class="text-sm text-muted">
          Average duration
        </p>
        <p class="text-2xl font-semibold text-highlighted">
          {{ formatDuration(averageDuration) }}
        </p>
      </UCard>
    </div>

    <!-- Scenario list -->
    <div class="mt-8 flex flex-wrap items-center gap-3">
      <USelect
        v-model="groupFilter"
        :items="groupOptions"
        icon="i-lucide-filter"
        class="w-64"
        aria-label="Filter by group"
      />
      <UButton
        v-if="finishedRuns.length"
        label="Clear recorded runs"
        icon="i-lucide-trash-2"
        color="neutral"
        variant="ghost"
        size="sm"
        class="ms-auto"
        @click="clear()"
      />
    </div>

    <div class="mt-4 flex flex-col gap-8">
      <section v-for="group in grouped" :key="group.key">
        <h2 class="mb-3 flex items-center gap-2 text-sm font-semibold tracking-wide text-muted uppercase">
          <UIcon :name="group.icon" class="size-4" />
          {{ group.label }}
        </h2>

        <ul class="flex flex-col gap-3">
          <li v-for="scenario in group.items" :key="scenario.id">
            <UCard :ui="{ body: 'p-4 sm:p-4' }">
              <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <UBadge
                      :label="scenario.id"
                      color="neutral"
                      variant="subtle"
                      size="sm"
                    />
                    <p class="font-medium text-highlighted">
                      {{ scenario.title }}
                    </p>
                  </div>
                  <p class="mt-1 text-sm text-muted">
                    {{ scenario.task }}
                  </p>
                  <p class="mt-1 text-xs text-dimmed">
                    {{ scenario.personas.length ? scenario.personas.join(', ') : 'Moderator' }} · {{ scenario.requirements.join(', ') }}
                  </p>

                  <div v-if="isMounted && runsFor(scenario.id).length" class="mt-2 flex flex-wrap gap-1">
                    <UBadge
                      v-for="run in runsFor(scenario.id)"
                      :key="run.startedAt"
                      :label="`${run.outcome ? scenarioOutcomes[run.outcome].label : 'running'}${run.durationSeconds ? ` · ${formatDuration(run.durationSeconds)}` : ''}`"
                      :color="run.outcome ? scenarioOutcomes[run.outcome].color : 'neutral'"
                      variant="subtle"
                      size="sm"
                    />
                  </div>
                </div>

                <UButton
                  label="Start"
                  icon="i-lucide-play"
                  size="sm"
                  class="shrink-0"
                  :disabled="Boolean(active)"
                  @click="begin(scenario.id)"
                />
              </div>
            </UCard>
          </li>
        </ul>
      </section>
    </div>

    <UAlert
      class="mt-8"
      icon="i-lucide-info"
      color="neutral"
      variant="subtle"
      title="How to moderate"
      description="Read the task aloud, do not explain the interface, ask the participant to think aloud. After each task ask: what was easy, what was unclear? The wording of the tasks is in context/SCENARIOS.md."
    />
  </UContainer>

  <UModal
    v-model:open="finishOpen"
    title="Record the outcome"
    description="How did the participant solve the task? The observation is stored with the test session."
  >
    <template #body>
      <div class="flex flex-col gap-4">
        <div class="flex flex-col gap-2">
          <UButton
            v-for="(meta, value) in scenarioOutcomes"
            :key="value"
            :label="meta.label"
            :icon="meta.icon"
            :color="finishOutcome === value ? meta.color : 'neutral'"
            :variant="finishOutcome === value ? 'solid' : 'outline'"
            block
            class="justify-start"
            @click="finishOutcome = value as ScenarioOutcome"
          />
        </div>

        <UFormField label="Observation (optional)" description="What was easy, what was unclear?">
          <UTextarea
            v-model="finishNotes"
            :rows="3"
            placeholder="e.g. found the preview quickly, but did not notice the broken link"
            class="w-full"
          />
        </UFormField>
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
        <UButton label="Save outcome" icon="i-lucide-check" @click="confirmFinish" />
      </div>
    </template>
  </UModal>
</template>
