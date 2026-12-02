// Scenario runner for moderated usability tests: the moderator starts a scenario, the participant
// works on the task, the moderator records the outcome. Every step is stored as a task event, so the
// evaluation can show which scenario was run and how it ended.
// See context/SCENARIOS.md and context/TEST-ROUND-1.md.
import { describeVariants } from '~/composables/usePrototypeVariants'
import { STORAGE_PREFIX } from '~/composables/usePrototype'
import { getScenario } from '~/data/scenarios'

export type ScenarioOutcome = 'solved' | 'solved-with-help' | 'not-solved' | 'abandoned'

export const scenarioOutcomes: Record<ScenarioOutcome, { label: string, color: 'success' | 'warning' | 'error' | 'neutral', icon: string }> = {
  'solved': { label: 'Solved independently', color: 'success', icon: 'i-lucide-circle-check' },
  'solved-with-help': { label: 'Solved with help', color: 'warning', icon: 'i-lucide-hand-helping' },
  'not-solved': { label: 'Not solved', color: 'error', icon: 'i-lucide-circle-x' },
  'abandoned': { label: 'Abandoned', color: 'neutral', icon: 'i-lucide-circle-slash' }
}

export interface ScenarioRun {
  scenarioId: string
  /** ISO timestamp when the moderator started the scenario */
  startedAt: string
  /** ISO timestamp when the outcome was recorded */
  finishedAt?: string
  outcome?: ScenarioOutcome
  /** Free-text observation of the moderator */
  notes?: string
  /** Seconds between start and finish */
  durationSeconds?: number
}

export function useScenarioRunner() {
  const { variants } = usePrototypeVariants()
  const { track } = useTestEvents()
  const runs = useLocalStorage<ScenarioRun[]>(`${STORAGE_PREFIX}scenario-runs`, [])

  /** The scenario currently being worked on (only one at a time) */
  const active = computed(() => runs.value.find(run => !run.finishedAt))

  function start(scenarioId: string) {
    const scenario = getScenario(scenarioId)
    if (!scenario) {
      return undefined
    }
    // Close a scenario that was left open, so that the list stays consistent
    const open = runs.value.find(run => !run.finishedAt)
    if (open) {
      finish(open.scenarioId, 'abandoned')
    }
    const run: ScenarioRun = { scenarioId, startedAt: new Date().toISOString() }
    runs.value = [...runs.value, run]
    track({ type: 'scenario-started', scenario: scenarioId, detail: scenario.title })
    return run
  }

  function finish(scenarioId: string, outcome: ScenarioOutcome, notes?: string) {
    const index = runs.value.findIndex(run => run.scenarioId === scenarioId && !run.finishedAt)
    if (index < 0) {
      return undefined
    }
    const run = runs.value[index]!
    const finishedAt = new Date().toISOString()
    const updated: ScenarioRun = {
      ...run,
      finishedAt,
      outcome,
      notes: notes?.trim() || undefined,
      durationSeconds: Math.max(1, Math.round((Date.parse(finishedAt) - Date.parse(run.startedAt)) / 1000))
    }
    runs.value[index] = updated
    // The variants of the research questions travel with the result, so that /admin/feedback can compare them
    track({
      type: 'scenario-finished',
      scenario: scenarioId,
      detail: `${outcome}${updated.durationSeconds ? ` after ${updated.durationSeconds}s` : ''}${updated.notes ? ` – ${updated.notes}` : ''} [${describeVariants(variants.value)}]`
    })
    return updated
  }

  function clear() {
    runs.value = []
  }

  /** Runs of one scenario, newest first */
  function runsFor(scenarioId: string) {
    return runs.value.filter(run => run.scenarioId === scenarioId).reverse()
  }

  return { runs, active, start, finish, clear, runsFor }
}
