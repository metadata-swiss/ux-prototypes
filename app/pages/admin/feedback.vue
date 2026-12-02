<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import { getScenario } from '~/data/scenarios'

// Evaluation of the usability tests: everything participants wrote or did, grouped by session.
// Data comes from /api/admin/feedback (SQLite). CSV export: /api/admin/feedback.csv
definePageMeta({ layout: 'portal' })

useSeoMeta({ title: 'Test evaluation' })

interface FeedbackRow {
  id: string
  sessionId: string | null
  kind: string
  message: string
  page: string | null
  role: string | null
  view: string | null
  itemId: string | null
  createdAt: string
}

interface QuestionRow {
  id: string
  sessionId: string | null
  itemId: string
  authorName: string
  date: string
  text: string
  status: string
  createdAt: string
}

interface EventRow {
  id: number
  sessionId: string | null
  type: string
  scenario: string | null
  path: string | null
  itemId: string | null
  detail: string | null
  createdAt: string
}

interface SessionRow {
  sessionId: string
  events: number
  firstSeen: string
  lastSeen: string
}

interface Evaluation {
  feedback: FeedbackRow[]
  questions: QuestionRow[]
  events: EventRow[]
  sessions: SessionRow[]
}

// The evaluation is only meaningful in the browser (the database is local to the dev machine),
// so it is loaded on the client only – this also avoids a hydration mismatch.
const { data, error, refresh } = await useAsyncData<Evaluation>('test-evaluation', () =>
  $fetch<Evaluation>('/api/admin/feedback'), { server: false, default: () => undefined })

const sessionFilter = ref<string>('all')

const sessionOptions = computed(() => [
  { label: 'All sessions', value: 'all' },
  ...(data.value?.sessions ?? []).map(session => ({ label: session.sessionId, value: session.sessionId })),
  { label: 'Without session', value: 'none' }
])

function matches(sessionId: string | null) {
  if (sessionFilter.value === 'all') {
    return true
  }
  if (sessionFilter.value === 'none') {
    return !sessionId
  }
  return sessionId === sessionFilter.value
}

const feedback = computed(() => (data.value?.feedback ?? []).filter(row => matches(row.sessionId)))
const questions = computed(() => (data.value?.questions ?? []).filter(row => matches(row.sessionId)))
const events = computed(() => (data.value?.events ?? []).filter(row => matches(row.sessionId)))

const counts = computed(() => ({
  feedback: feedback.value.length,
  questions: questions.value.length,
  events: events.value.length
}))

/** Scenario runs, derived from the task events (scenario-started / scenario-finished) */
interface ScenarioSummary {
  scenarioId: string
  title: string
  started: number
  solved: number
  withHelp: number
  notSolved: number
  abandoned: number
  averageSeconds: number
}

const scenarioSummaries = computed<ScenarioSummary[]>(() => {
  const byScenario = new Map<string, ScenarioSummary>()
  // Events come newest first, so they are reversed to read them in order
  for (const event of [...events.value].reverse()) {
    if (!event.scenario || !event.type.startsWith('scenario-')) {
      continue
    }
    const scenario = getScenario(event.scenario)
    const entry = byScenario.get(event.scenario) ?? {
      scenarioId: event.scenario,
      title: scenario?.title ?? `Scenario ${event.scenario}`,
      started: 0,
      solved: 0,
      withHelp: 0,
      notSolved: 0,
      abandoned: 0,
      averageSeconds: 0
    }
    if (event.type === 'scenario-started') {
      entry.started += 1
    }
    if (event.type === 'scenario-finished') {
      const detail = event.detail ?? ''
      if (detail.startsWith('solved-with-help')) {
        entry.withHelp += 1
      } else if (detail.startsWith('solved')) {
        entry.solved += 1
      } else if (detail.startsWith('not-solved')) {
        entry.notSolved += 1
      } else if (detail.startsWith('abandoned')) {
        entry.abandoned += 1
      }
      const seconds = Number(detail.match(/after (\d+)s/)?.[1] ?? 0)
      if (seconds) {
        const finished = entry.solved + entry.withHelp + entry.notSolved + entry.abandoned
        entry.averageSeconds = Math.round(((entry.averageSeconds * (finished - 1)) + seconds) / finished)
      }
    }
    byScenario.set(event.scenario, entry)
  }
  return [...byScenario.values()].sort((a, b) => Number(a.scenarioId) - Number(b.scenarioId))
})

const scenarioColumns: TableColumn<ScenarioSummary>[] = [
  { accessorKey: 'scenarioId', header: '#', cell: ({ row }) => `Scenario ${row.original.scenarioId}` },
  { accessorKey: 'title', header: 'Task' },
  { accessorKey: 'started', header: 'Started' },
  {
    id: 'outcome',
    header: 'Outcome',
    cell: ({ row }) => h('div', { class: 'flex flex-wrap gap-1' }, [
      row.original.solved ? h(resolveComponent('UBadge'), { label: `${row.original.solved} solved`, color: 'success', variant: 'subtle', size: 'sm' }) : null,
      row.original.withHelp ? h(resolveComponent('UBadge'), { label: `${row.original.withHelp} with help`, color: 'warning', variant: 'subtle', size: 'sm' }) : null,
      row.original.notSolved ? h(resolveComponent('UBadge'), { label: `${row.original.notSolved} not solved`, color: 'error', variant: 'subtle', size: 'sm' }) : null,
      row.original.abandoned ? h(resolveComponent('UBadge'), { label: `${row.original.abandoned} abandoned`, color: 'neutral', variant: 'subtle', size: 'sm' }) : null
    ].filter(Boolean))
  },
  {
    id: 'duration',
    header: 'Average time',
    cell: ({ row }) => row.original.averageSeconds ? `${Math.floor(row.original.averageSeconds / 60)} min ${row.original.averageSeconds % 60} s` : '–'
  }
]

const feedbackColumns: TableColumn<FeedbackRow>[] = [
  { accessorKey: 'sessionId', header: 'Session', cell: ({ row }) => row.original.sessionId ?? '–' },
  { accessorKey: 'message', header: 'Feedback' },
  { accessorKey: 'page', header: 'Page', cell: ({ row }) => row.original.page ?? '–' },
  { accessorKey: 'role', header: 'Role', cell: ({ row }) => row.original.role ?? '–' },
  { accessorKey: 'createdAt', header: 'When', cell: ({ row }) => formatDateTime(row.original.createdAt) }
]

const questionColumns: TableColumn<QuestionRow>[] = [
  { accessorKey: 'sessionId', header: 'Session', cell: ({ row }) => row.original.sessionId ?? '–' },
  { accessorKey: 'itemId', header: 'Entry' },
  { accessorKey: 'text', header: 'Question' },
  { accessorKey: 'authorName', header: 'Author' },
  { accessorKey: 'createdAt', header: 'When', cell: ({ row }) => formatDateTime(row.original.createdAt) }
]

const eventColumns: TableColumn<EventRow>[] = [
  { accessorKey: 'sessionId', header: 'Session', cell: ({ row }) => row.original.sessionId ?? '–' },
  { accessorKey: 'type', header: 'Event' },
  { accessorKey: 'scenario', header: 'Scenario', cell: ({ row }) => row.original.scenario ?? '–' },
  { accessorKey: 'path', header: 'Page', cell: ({ row }) => row.original.path ?? '–' },
  { accessorKey: 'detail', header: 'Detail', cell: ({ row }) => row.original.detail ?? '–' },
  { accessorKey: 'createdAt', header: 'When', cell: ({ row }) => formatDateTime(row.original.createdAt) }
]
</script>

<template>
  <UContainer class="pb-16">
    <UPageHeader
      title="Test evaluation"
      description="Feedback, questions and task events from the usability tests, grouped by session."
      :links="[
        { label: 'Export CSV', icon: 'i-lucide-download', to: '/api/admin/feedback.csv', external: true, color: 'primary', variant: 'solid' },
        { label: 'Scenario runner', icon: 'i-lucide-list-checks', to: '/test-session/scenarios', color: 'neutral', variant: 'outline' },
        { label: 'Test session', icon: 'i-lucide-user-check', to: '/test-session', color: 'neutral', variant: 'outline' }
      ]"
    />

    <UAlert
      v-if="error"
      class="mt-6"
      icon="i-lucide-triangle-alert"
      color="warning"
      variant="subtle"
      title="The database is not available"
      description="Build it with npm run db:build, then reload this page."
    />

    <template v-else>
      <div class="flex flex-wrap items-center gap-3 py-6">
        <USelect
          v-model="sessionFilter"
          :items="sessionOptions"
          icon="i-lucide-filter"
          class="w-56"
          aria-label="Filter by test session"
        />
        <UButton
          label="Refresh"
          icon="i-lucide-refresh-cw"
          color="neutral"
          variant="outline"
          size="sm"
          @click="refresh()"
        />
      </div>

      <div class="grid gap-4 pb-8 sm:grid-cols-3">
        <UCard>
          <p class="text-sm text-muted">
            Feedback
          </p>
          <p class="text-2xl font-semibold text-highlighted">
            {{ formatNumber(counts.feedback) }}
          </p>
        </UCard>
        <UCard>
          <p class="text-sm text-muted">
            Questions
          </p>
          <p class="text-2xl font-semibold text-highlighted">
            {{ formatNumber(counts.questions) }}
          </p>
        </UCard>
        <UCard>
          <p class="text-sm text-muted">
            Task events
          </p>
          <p class="text-2xl font-semibold text-highlighted">
            {{ formatNumber(counts.events) }}
          </p>
        </UCard>
      </div>

      <div class="flex flex-col gap-6">
        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              Scenarios ({{ scenarioSummaries.length }})
            </h2>
          </template>

          <UTable
            v-if="scenarioSummaries.length"
            tabindex="0"
            :data="scenarioSummaries"
            :columns="scenarioColumns"
            class="rounded-lg border border-default"
          />
          <p v-else class="text-sm text-muted">
            No scenarios run yet. Start one under “Scenario runner”.
          </p>
        </UCard>

        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              Sessions ({{ data?.sessions.length ?? 0 }})
            </h2>
          </template>

          <UTable
            v-if="data?.sessions.length"
            tabindex="0"
            :data="data.sessions"
            :columns="[
              { accessorKey: 'sessionId', header: 'Session' },
              { accessorKey: 'events', header: 'Events' },
              { accessorKey: 'firstSeen', header: 'First activity', cell: ({ row }) => formatDateTime(row.original.firstSeen) },
              { accessorKey: 'lastSeen', header: 'Last activity', cell: ({ row }) => formatDateTime(row.original.lastSeen) }
            ]"
            class="rounded-lg border border-default"
          />
          <p v-else class="text-sm text-muted">
            No sessions yet. Set a code under “Test session” before the next test.
          </p>
        </UCard>

        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              Feedback ({{ counts.feedback }})
            </h2>
          </template>

          <UTable
            v-if="feedback.length"
            tabindex="0"
            :data="feedback"
            :columns="feedbackColumns"
            class="rounded-lg border border-default"
          />
          <p v-else class="text-sm text-muted">
            No feedback in this selection.
          </p>
        </UCard>

        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              Questions asked in the platform ({{ counts.questions }})
            </h2>
          </template>

          <UTable
            v-if="questions.length"
            tabindex="0"
            :data="questions"
            :columns="questionColumns"
            class="rounded-lg border border-default"
          />
          <p v-else class="text-sm text-muted">
            No questions in this selection.
          </p>
        </UCard>

        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              Task events ({{ counts.events }})
            </h2>
          </template>

          <UTable
            v-if="events.length"
            tabindex="0"
            :data="events"
            :columns="eventColumns"
            class="rounded-lg border border-default"
          />
          <p v-else class="text-sm text-muted">
            No events in this selection.
          </p>
        </UCard>
      </div>
    </template>
  </UContainer>
</template>
