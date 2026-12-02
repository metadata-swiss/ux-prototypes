<script setup lang="ts">
import { harvestStatuses, publicationStatuses, registrationStatuses } from '~/data/vocabularies'

// MyMDS dashboard: what needs doing in the entries of my organisation (FR-19, FR-30).
// Reference: context/sources/Layouts/my-mds.html
useSeoMeta({ title: 'Overview' })

const { organization, user, canManageOrganisation } = usePrototype()
const { subscriptions, toggleSubscription } = useFeedback()
const { getItem, getTheme } = useCatalog()
const { getOrganizationItems, getQuestions, getHarvestSource, getQualityRating, hasBrokenLink } = useCatalog()
const { openProposals } = useProposals()
const { withEdits } = useEntryEdits()

const orgId = computed(() => organization.value?.id)

// Browser state (decisions, subscriptions) is only rendered after mounting (avoids hydration mismatch)
const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})

// The publisher area also shows drafts and entries in review, with the changes made in the editor
const items = computed(() => orgId.value
  ? getOrganizationItems(orgId.value, { includeChildren: true, includeUnpublished: true }).map(item => isMounted.value ? withEdits(item) : item)
  : [])

const drafts = computed(() => items.value.filter(item => item.publicationStatus === 'draft'))
const inReview = computed(() => items.value.filter(item => item.publicationStatus === 'review'))
const brokenLinks = computed(() => items.value.filter(item => hasBrokenLink(item)))
const lowQuality = computed(() => items.value
  .filter(item => item.qualityScore < 221)
  .sort((a, b) => a.qualityScore - b.qualityScore))

const openQuestions = computed(() => items.value.flatMap(item =>
  getQuestions(item.id)
    .filter(question => question.status === 'open')
    .map(question => ({ ...question, item }))
))

// Status proposals are reviewed by the coordinating data provider (local data steward); decisions are kept in
// the browser, so the list is only shown after mounting
const proposals = computed(() => canManageOrganisation.value && isMounted.value ? openProposals.value : [])

// Subscriptions of the signed-in user (FR-22)
const subscribedEntries = computed(() => subscriptions.value
  .filter(key => key.startsWith('item:'))
  .map(key => getItem(key.slice(5)))
  .filter((item): item is NonNullable<typeof item> => Boolean(item)))

const subscribedThemes = computed(() => subscriptions.value
  .filter(key => key.startsWith('theme:'))
  .map(key => getTheme(key.slice(6)))
  .filter((theme): theme is NonNullable<typeof theme> => Boolean(theme)))

const harvestSources = computed(() => orgId.value
  ? [...new Set(items.value.map(item => item.harvestSourceId).filter(Boolean))]
      .map(id => getHarvestSource(id!))
      .filter((source): source is NonNullable<typeof source> => Boolean(source))
  : [])

const averageQuality = computed(() => {
  if (!items.value.length) {
    return 0
  }
  return Math.round(items.value.reduce((sum, item) => sum + item.qualityScore, 0) / items.value.length)
})

const averageRating = computed(() => getQualityRating(averageQuality.value))

const stats = computed(() => [
  { label: 'Entries', value: items.value.length, icon: 'i-lucide-database', to: '/publish/entries' },
  { label: 'Drafts', value: drafts.value.length, icon: 'i-lucide-pencil', to: '/publish/entries?status=draft' },
  { label: 'In review', value: inReview.value.length, icon: 'i-lucide-hourglass', to: '/publish/entries?status=review' },
  { label: 'Open questions', value: openQuestions.value.length, icon: 'i-lucide-message-circle-question', to: '/publish/entries' }
])

const todoGroups = computed(() => [
  {
    title: 'Drafts to finish',
    icon: 'i-lucide-pencil',
    color: 'text-neutral',
    items: drafts.value.map(item => ({ id: item.id, title: item.title, meta: `Quality ${item.qualityScore} of 405` }))
  },
  {
    title: 'Entries in review',
    icon: 'i-lucide-hourglass',
    color: 'text-info',
    items: inReview.value.map(item => ({ id: item.id, title: item.title, meta: publicationStatuses[item.publicationStatus].label }))
  },
  {
    title: 'Broken links',
    icon: 'i-lucide-circle-x',
    color: 'text-error',
    items: brokenLinks.value.map(item => ({ id: item.id, title: item.title, meta: 'At least one download does not work' }))
  },
  {
    title: 'Low metadata quality',
    icon: 'i-lucide-gauge',
    color: 'text-warning',
    items: lowQuality.value.map(item => ({ id: item.id, title: item.title, meta: `${getQualityRating(item.qualityScore).label} (${item.qualityScore} of 405)` }))
  },
  {
    title: 'Open questions',
    icon: 'i-lucide-message-circle-question',
    color: 'text-warning',
    items: openQuestions.value.map(question => ({ id: question.item.id, title: question.item.title, meta: question.text }))
  },
  {
    title: 'Status proposals to review',
    icon: 'i-lucide-git-pull-request-arrow',
    color: 'text-info',
    items: proposals.value.map((proposal) => {
      const item = items.value.find(entry => entry.id === proposal.itemId)
      return {
        id: proposal.itemId,
        to: '/publish/proposals',
        title: item?.title ?? proposal.itemId,
        meta: `${registrationStatuses[proposal.from].label} → ${registrationStatuses[proposal.to].label}, proposed by ${proposal.proposedBy}`
      }
    })
  }
].filter(group => group.items.length))
</script>

<template>
  <UDashboardPanel id="publish">
    <template #header>
      <UDashboardNavbar title="Overview">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-col gap-6">
        <div>
          <h1 class="text-xl font-semibold text-highlighted">
            Welcome back{{ user ? `, ${user.firstName}` : '' }}
          </h1>
          <p class="mt-1 text-sm text-muted">
            {{ organization?.name ?? 'Your organisation' }} · {{ items.length }} {{ items.length === 1 ? 'entry' : 'entries' }} in the catalogue
          </p>
        </div>

        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <UCard v-for="stat in stats" :key="stat.label">
            <ULink :to="stat.to" class="flex flex-col gap-1">
              <span class="flex items-center gap-1.5 text-sm text-muted">
                <UIcon :name="stat.icon" class="size-4" />
                {{ stat.label }}
              </span>
              <span class="text-2xl font-semibold text-highlighted">{{ formatNumber(stat.value) }}</span>
            </ULink>
          </UCard>
        </div>

        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              Metadata quality of your entries
            </h2>
          </template>

          <div class="flex flex-wrap items-center gap-4">
            <div class="flex items-baseline gap-2">
              <span class="text-3xl font-semibold text-highlighted">{{ formatNumber(averageQuality) }}</span>
              <span class="text-sm text-muted">of 405 points on average</span>
            </div>
            <UBadge :label="averageRating.label" :color="averageRating.color" variant="subtle" />
            <UButton
              label="Quality of my entries"
              trailing-icon="i-lucide-arrow-right"
              to="/publish/quality"
              color="neutral"
              variant="outline"
              size="sm"
              class="ms-auto"
            />
          </div>
        </UCard>

        <div v-if="todoGroups.length" class="flex flex-col gap-4">
          <h2 class="text-lg font-semibold text-highlighted">
            Needs my attention
          </h2>

          <UCard v-for="group in todoGroups" :key="group.title">
            <template #header>
              <div class="flex items-center gap-2">
                <UIcon :name="group.icon" class="size-4" :class="group.color" />
                <h3 class="font-medium text-highlighted">
                  {{ group.title }} ({{ group.items.length }})
                </h3>
              </div>
            </template>

            <ul class="divide-y divide-default">
              <li v-for="entry in group.items" :key="`${group.title}-${entry.id}`">
                <ULink
                  :to="'to' in entry && entry.to ? entry.to : `/catalogue/${entry.id}`"
                  class="flex flex-col gap-0.5 py-2 hover:bg-elevated/50 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <span class="min-w-0 truncate font-medium text-toned">{{ entry.title }}</span>
                  <span class="shrink-0 text-sm text-muted">{{ entry.meta }}</span>
                </ULink>
              </li>
            </ul>
          </UCard>
        </div>

        <UEmpty
          v-else
          icon="i-lucide-circle-check"
          title="Nothing needs your attention"
          description="All entries of your organisation are published and have no open questions."
          variant="naked"
          class="py-12"
        />

        <UCard v-if="isMounted && (subscribedEntries.length || subscribedThemes.length)">
          <template #header>
            <h2 class="font-semibold text-highlighted">
              My subscriptions
            </h2>
          </template>

          <div class="flex flex-col gap-4">
            <div v-if="subscribedEntries.length">
              <p class="mb-2 text-sm font-medium text-toned">
                Entries
              </p>
              <ul class="divide-y divide-default">
                <li
                  v-for="entry in subscribedEntries"
                  :key="entry.id"
                  class="flex items-center justify-between gap-3 py-2"
                >
                  <ULink :to="`/catalogue/${entry.id}`" class="min-w-0 truncate text-sm text-toned hover:underline">
                    {{ entry.title }}
                  </ULink>
                  <UButton
                    label="Unsubscribe"
                    icon="i-lucide-bell-off"
                    color="neutral"
                    variant="ghost"
                    size="xs"
                    @click="toggleSubscription(`item:${entry.id}`)"
                  />
                </li>
              </ul>
            </div>

            <div v-if="subscribedThemes.length">
              <p class="mb-2 text-sm font-medium text-toned">
                Themes
              </p>
              <ul class="divide-y divide-default">
                <li
                  v-for="theme in subscribedThemes"
                  :key="theme.id"
                  class="flex items-center justify-between gap-3 py-2"
                >
                  <ULink :to="`/search?theme=${theme.id}`" class="min-w-0 truncate text-sm text-toned hover:underline">
                    {{ theme.label }}
                  </ULink>
                  <UButton
                    label="Unsubscribe"
                    icon="i-lucide-bell-off"
                    color="neutral"
                    variant="ghost"
                    size="xs"
                    @click="toggleSubscription(`theme:${theme.id}`)"
                  />
                </li>
              </ul>
            </div>
          </div>
        </UCard>

        <UCard v-if="harvestSources.length">
          <template #header>
            <h2 class="font-semibold text-highlighted">
              Harvesting
            </h2>
          </template>

          <ul class="divide-y divide-default">
            <li v-for="source in harvestSources" :key="source.id" class="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div class="min-w-0">
                <p class="font-medium text-toned">
                  {{ source.name }}
                </p>
                <p class="text-sm text-muted">
                  {{ source.schedule }} · last run {{ formatDateTime(source.lastRun) }}
                </p>
                <p v-if="source.message" class="text-sm text-warning">
                  {{ source.message }}
                </p>
              </div>
              <UBadge
                :label="harvestStatuses[source.status].label"
                :color="harvestStatuses[source.status].color"
                variant="subtle"
              />
            </li>
          </ul>

          <template v-if="canManageOrganisation" #footer>
            <UButton
              label="All harvesters"
              trailing-icon="i-lucide-arrow-right"
              to="/publish/harvesting"
              color="neutral"
              variant="outline"
              size="sm"
            />
          </template>
        </UCard>
      </div>
    </template>
  </UDashboardPanel>
</template>
