<script setup lang="ts">
import type { ShowcaseDraft } from '~/composables/useShowcaseDrafts'
import { showcaseQuestions } from '~/composables/useShowcaseDrafts'
import { showcaseStatuses } from '~/data/vocabularies'

// Editorial review of submitted showcases (FR-32).
// Reference: context/sources/Layouts/showcase/Submission workflow.md
useSeoMeta({ title: 'Showcase review' })

const { showcases, getTheme, getItem } = useCatalog()
const { published: publishedShowcases } = useShowcases()
const { drafts, startReview, reviewDraft, setEditedDescription } = useShowcaseDrafts()
const toast = useToast()

// Drafts live in localStorage, so they are only read after mounting (avoids hydration mismatches)
const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})

const statusMeta = showcaseStatuses

/** Showcases from the mock data that are waiting for a decision */
const dataQueue = computed(() => showcases.filter(showcase => showcase.status !== 'published'))

/** Submitted drafts from the browser, without the ones still being written */
const draftQueue = computed(() => isMounted.value ? drafts.value.filter(draft => draft.status !== 'draft') : [])

const queue = computed(() => [
  ...dataQueue.value.map(showcase => ({
    key: showcase.id,
    title: showcase.title,
    subtitle: showcase.subtitle,
    author: showcase.authorName,
    email: undefined as string | undefined,
    url: showcase.url,
    status: showcase.status as ShowcaseDraft['status'],
    updated: showcase.published,
    themeIds: showcase.themeIds,
    itemIds: showcase.itemIds,
    answers: {} as Record<string, string>,
    reviewNote: undefined as string | undefined,
    editedDescription: undefined as string | undefined,
    fromData: true
  })),
  ...draftQueue.value.map(draft => ({
    key: draft.id,
    title: draft.title,
    subtitle: draft.subtitle,
    author: draft.authorName || draft.email,
    email: draft.email,
    url: draft.url,
    status: draft.status,
    updated: draft.updated,
    themeIds: draft.themeIds,
    itemIds: draft.itemIds,
    answers: draft.answers,
    reviewNote: draft.reviewNote,
    editedDescription: draft.editedDescription,
    fromData: false
  }))
])

const open = ref(false)
const selected = ref<(typeof queue.value)[number]>()
const note = ref('')
/** Description for publication: the editorial team rewrites the answers of the author (Submission workflow.md) */
const description = ref('')

const counts = computed(() => ({
  submitted: queue.value.filter(entry => entry.status === 'submitted').length,
  inReview: queue.value.filter(entry => entry.status === 'in-review').length,
  published: publishedShowcases.value.length
}))

function openReview(entry: (typeof queue.value)[number]) {
  selected.value = entry
  note.value = entry.reviewNote ?? ''
  description.value = entry.editedDescription
    ?? Object.values(entry.answers).filter(answer => answer?.trim()).join('\n\n')
  open.value = true
}

function decide(decision: 'published' | 'rejected') {
  const entry = selected.value
  if (!entry) {
    return
  }
  if (entry.fromData) {
    toast.add({
      title: 'Demo entry',
      description: 'Showcases from the mock data cannot be changed. Submit your own showcase to try the review workflow.',
      icon: 'i-lucide-info',
      color: 'info'
    })
    return
  }
  setEditedDescription(entry.key, description.value)
  reviewDraft(entry.key, decision, note.value.trim() || undefined)
  toast.add({
    title: decision === 'published' ? 'Showcase published' : 'Showcase rejected',
    description: decision === 'published'
      ? `“${entry.title}” is now visible on the showcases page.`
      : `“${entry.title}” was rejected. The author sees your note.`,
    icon: decision === 'published' ? 'i-lucide-circle-check' : 'i-lucide-circle-x',
    color: decision === 'published' ? 'success' : 'error'
  })
  open.value = false
}

function moveToReview(entry: (typeof queue.value)[number]) {
  if (entry.fromData) {
    toast.add({ title: 'Demo entry', description: 'Only submitted showcases can be moved.', icon: 'i-lucide-info', color: 'info' })
    return
  }
  startReview(entry.key)
  toast.add({ title: 'Moved to review', description: `“${entry.title}” is now in editorial review.`, icon: 'i-lucide-eye', color: 'info' })
}
</script>

<template>
  <UDashboardPanel id="showcase-review">
    <template #header>
      <UDashboardNavbar title="Showcase review">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-col gap-6">
        <div>
          <h1 class="text-xl font-semibold text-highlighted">
            Showcase review
          </h1>
          <p class="mt-1 text-sm text-muted">
            Submitted showcases are checked by the editorial team before they appear on the public page.
          </p>
        </div>

        <div class="grid gap-4 sm:grid-cols-3">
          <UCard>
            <p class="text-sm text-muted">
              Waiting for review
            </p>
            <p class="text-2xl font-semibold text-highlighted">
              {{ formatNumber(counts.submitted) }}
            </p>
          </UCard>
          <UCard>
            <p class="text-sm text-muted">
              In review
            </p>
            <p class="text-2xl font-semibold text-highlighted">
              {{ formatNumber(counts.inReview) }}
            </p>
          </UCard>
          <UCard>
            <p class="text-sm text-muted">
              Published
            </p>
            <p class="text-2xl font-semibold text-highlighted">
              {{ formatNumber(counts.published) }}
            </p>
          </UCard>
        </div>

        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              Queue ({{ queue.length }})
            </h2>
          </template>

          <ul v-if="queue.length" class="divide-y divide-default">
            <li
              v-for="entry in queue"
              :key="entry.key"
              class="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 lg:flex-row lg:items-start lg:justify-between"
            >
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <p class="font-medium text-highlighted">
                    {{ entry.title }}
                  </p>
                  <UBadge
                    :label="statusMeta[entry.status].label"
                    :color="statusMeta[entry.status].color"
                    :icon="statusMeta[entry.status].icon"
                    variant="subtle"
                    size="sm"
                  />
                  <UBadge
                    v-if="entry.fromData"
                    label="Demo data"
                    color="neutral"
                    variant="outline"
                    size="sm"
                  />
                </div>
                <p class="mt-1 text-sm text-muted">
                  {{ entry.subtitle }}
                </p>
                <p class="mt-1 text-xs text-dimmed">
                  {{ entry.author }} · {{ formatDate(entry.updated) }} ·
                  {{ entry.itemIds.length }} {{ entry.itemIds.length === 1 ? 'dataset' : 'datasets' }}
                </p>
                <div class="mt-2 flex flex-wrap gap-1">
                  <UBadge
                    v-for="themeId in entry.themeIds"
                    :key="themeId"
                    :label="getTheme(themeId)?.label ?? themeId"
                    color="neutral"
                    variant="subtle"
                    size="sm"
                  />
                </div>
                <p v-if="entry.reviewNote" class="mt-2 text-sm text-error">
                  Note: {{ entry.reviewNote }}
                </p>
              </div>

              <div class="flex shrink-0 flex-wrap items-center gap-2">
                <UButton
                  label="Open link"
                  icon="i-lucide-external-link"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  :to="entry.url"
                  target="_blank"
                />
                <UButton
                  v-if="entry.status === 'submitted'"
                  label="Start review"
                  icon="i-lucide-eye"
                  color="neutral"
                  variant="outline"
                  size="sm"
                  @click="moveToReview(entry)"
                />
                <UButton
                  label="Decide"
                  icon="i-lucide-gavel"
                  size="sm"
                  @click="openReview(entry)"
                />
              </div>
            </li>
          </ul>

          <p v-else class="text-sm text-muted">
            Nothing to review. New submissions appear here.
          </p>
        </UCard>

        <UAlert
          icon="i-lucide-lightbulb"
          color="info"
          variant="subtle"
          title="Try the workflow"
          description="Submit a showcase on /showcases/submit, then come back here to publish or reject it."
          :actions="[{ label: 'Submit a showcase', to: '/showcases/submit', color: 'info', variant: 'solid' }]"
        />
      </div>
    </template>
  </UDashboardPanel>

  <UModal
    v-model:open="open"
    :title="selected ? `Review: ${selected.title}` : 'Review'"
    description="Publishing makes the showcase visible on the public page. A rejection sends your note to the author."
  >
    <template #body>
      <div v-if="selected" class="flex flex-col gap-4">
        <div class="rounded-lg border border-default p-3">
          <p class="text-sm font-medium text-highlighted">
            {{ selected.subtitle }}
          </p>
          <p class="mt-1 text-xs text-muted">
            {{ selected.author }} · {{ selected.url }}
          </p>
        </div>

        <div v-if="Object.keys(selected.answers).length">
          <p class="mb-2 text-sm font-medium text-highlighted">
            Answers from the author
          </p>
          <dl class="flex flex-col gap-2">
            <div v-for="(answer, key) in selected.answers" :key="key">
              <dt class="text-xs text-muted">
                {{ showcaseQuestions.find(question => question.id === key)?.label ?? key }}
              </dt>
              <dd class="text-sm text-toned">
                {{ answer || '–' }}
              </dd>
            </div>
          </dl>
        </div>

        <div>
          <p class="mb-2 text-sm font-medium text-highlighted">
            Datasets used
          </p>
          <ul class="flex flex-col gap-1">
            <li v-for="itemId in selected.itemIds" :key="itemId" class="text-sm text-toned">
              {{ getItem(itemId)?.title ?? itemId }}
            </li>
          </ul>
        </div>

        <UFormField
          v-if="!selected.fromData"
          label="Description for publication"
          description="Starts with the answers of the author. Shorten and rewrite it; separate paragraphs with an empty line."
        >
          <UTextarea
            v-model="description"
            :rows="6"
            autoresize
            class="w-full"
          />
        </UFormField>

        <UFormField label="Note to the author (optional)" description="Shown to the author when you reject the showcase.">
          <UTextarea
            v-model="note"
            :rows="3"
            placeholder="What should be improved?"
            class="w-full"
          />
        </UFormField>
      </div>
    </template>

    <template #footer="{ close }">
      <div class="flex w-full flex-wrap justify-end gap-2">
        <UButton
          label="Cancel"
          color="neutral"
          variant="ghost"
          @click="close"
        />
        <UButton
          label="Reject"
          icon="i-lucide-circle-x"
          color="error"
          variant="outline"
          @click="decide('rejected')"
        />
        <UButton
          label="Publish"
          icon="i-lucide-circle-check"
          color="success"
          @click="decide('published')"
        />
      </div>
    </template>
  </UModal>
</template>
