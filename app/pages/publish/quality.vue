<script setup lang="ts">
import type { CatalogItem, Distribution } from '~/types/catalog'
import { linkStatuses, QUALITY_MAX } from '~/data/vocabularies'

// Quality of the entries of my organisation (FR-18, FR-21, FR-30). Data providers see the five MQA
// dimensions, the entries to correct with a concrete fix, and can run the link check (scenario 36).
// Reference: context/sources/Layouts/my-ogd-lds.html ("Quality dashboard", "Resources to correct").
useSeoMeta({ title: 'Quality of my entries' })

const { organization } = usePrototype()
const { getOrganizationItems, getQualityRating } = useCatalog()
const { withEdits } = useEntryEdits()

const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})

const federal = computed(() => organization.value?.level === 'federal')

const items = computed<CatalogItem[]>(() => organization.value
  ? getOrganizationItems(organization.value.id, { includeChildren: true, includeUnpublished: true })
      .map(item => isMounted.value ? withEdits(item) : item)
  : [])

const average = computed(() => items.value.length
  ? Math.round(items.value.reduce((sum, item) => sum + item.qualityScore, 0) / items.value.length)
  : 0)
const rating = computed(() => getQualityRating(average.value))
const breakdown = computed(() => averageBreakdown(items.value, () => federal.value))

// Entries with open checks, lowest quality first
const toCorrect = computed(() => items.value
  .map(item => ({ item, fixes: qualityChecks(item, { federal: federal.value }).filter(check => !check.done) }))
  .filter(entry => entry.fixes.length)
  .sort((a, b) => a.item.qualityScore - b.item.qualityScore))

// --- link check (simulated) ---------------------------------------------------------------------
interface LinkRow {
  item: CatalogItem
  distribution: Distribution
}

const linkRows = computed<LinkRow[]>(() => items.value.flatMap(item => item.distributions.map(distribution => ({ item, distribution }))))
const checking = ref(false)
const checkedAt = ref<string>()

async function runLinkCheck() {
  checking.value = true
  // The prototype does not call the addresses; it shows the stored result of the last check after a short wait
  await new Promise(resolve => setTimeout(resolve, 900))
  checking.value = false
  checkedAt.value = new Date().toISOString()
}

const problemLinks = computed(() => linkRows.value.filter(row => row.distribution.linkStatus !== 'ok'))
</script>

<template>
  <UDashboardPanel id="publish-quality">
    <template #header>
      <UDashboardNavbar title="Quality of my entries">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-col gap-6">
        <div>
          <h1 class="text-xl font-semibold text-highlighted">
            Quality of my entries
          </h1>
          <p class="mt-1 text-sm text-muted">
            {{ organization?.name }} · {{ items.length }} entries, including drafts. The score follows the metadata quality
            assessment (MQA) of data.europa.eu
            <CatalogTermHelp term="metadata-quality" />.
          </p>
        </div>

        <div class="grid gap-6 lg:grid-cols-3">
          <UCard>
            <template #header>
              <h2 class="font-semibold text-highlighted">
                Average
              </h2>
            </template>
            <div class="flex items-baseline gap-2">
              <span class="text-4xl font-semibold text-highlighted">{{ formatNumber(average) }}</span>
              <span class="text-sm text-muted">of {{ QUALITY_MAX }} points</span>
            </div>
            <UBadge
              :label="rating.label"
              :color="rating.color"
              variant="subtle"
              class="mt-2"
            />
          </UCard>

          <UCard class="lg:col-span-2">
            <template #header>
              <h2 class="font-semibold text-highlighted">
                Quality by dimension
              </h2>
            </template>
            <QualityDimensions :breakdown="breakdown" explain />
          </UCard>
        </div>

        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              Entries to correct ({{ toCorrect.length }})
            </h2>
          </template>
          <ul v-if="toCorrect.length" class="divide-y divide-default">
            <li v-for="entry in toCorrect" :key="entry.item.id" class="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 md:flex-row md:items-start">
              <div class="min-w-0 flex-1">
                <ULink :to="`/catalogue/${entry.item.id}`" class="font-medium text-toned hover:underline">
                  {{ entry.item.title }}
                </ULink>
                <p class="text-xs text-muted">
                  {{ entry.item.qualityScore }} of {{ QUALITY_MAX }} · {{ getQualityRating(entry.item.qualityScore).label }}
                </p>
                <ul class="mt-2 flex flex-col gap-1">
                  <li v-for="fix in entry.fixes" :key="fix.id" class="flex items-start gap-2 text-sm">
                    <UIcon name="i-lucide-circle-dashed" class="mt-0.5 size-4 shrink-0 text-warning" />
                    <span class="text-toned">
                      <span class="font-medium">{{ fix.label }}:</span> {{ fix.fix }}
                      <span class="text-muted">(+{{ fix.points }} points)</span>
                    </span>
                  </li>
                </ul>
              </div>
              <UButton
                label="Edit the entry"
                icon="i-lucide-pencil"
                :to="`/publish/entries/${entry.item.id}`"
                color="neutral"
                variant="outline"
                size="sm"
                class="shrink-0"
              />
            </li>
          </ul>
          <p v-else class="text-sm text-muted">
            All entries meet the quality checks.
          </p>
        </UCard>

        <UCard id="link-check" class="scroll-mt-24">
          <template #header>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 class="font-semibold text-highlighted">
                Link check
                <CatalogTermHelp term="link-check" />
              </h2>
              <UButton
                label="Check all download links now"
                icon="i-lucide-link-2"
                :loading="checking"
                size="sm"
                @click="runLinkCheck"
              />
            </div>
          </template>

          <p class="text-sm text-muted">
            The platform checks every download address once a day. Run the check yourself before publishing
            ({{ linkRows.length }} addresses).
          </p>

          <UAlert
            v-if="checkedAt"
            class="mt-4"
            :color="problemLinks.length ? 'warning' : 'success'"
            variant="subtle"
            :icon="problemLinks.length ? 'i-lucide-triangle-alert' : 'i-lucide-circle-check'"
            :title="problemLinks.length ? `${problemLinks.length} of ${linkRows.length} addresses need attention` : 'All addresses work'"
            :description="`Checked on ${formatDateTime(checkedAt)}.`"
          />

          <ul v-if="checkedAt && problemLinks.length" class="mt-4 divide-y divide-default">
            <li v-for="row in problemLinks" :key="`${row.item.id}-${row.distribution.id}`" class="flex flex-col gap-1 py-2 sm:flex-row sm:items-center sm:justify-between">
              <div class="min-w-0">
                <p class="truncate text-sm font-medium text-toned">
                  {{ row.distribution.title }} ({{ row.distribution.format }})
                </p>
                <p class="truncate text-xs text-muted">
                  {{ row.item.title }}
                </p>
              </div>
              <div class="flex shrink-0 items-center gap-2">
                <UBadge
                  :label="linkStatuses[row.distribution.linkStatus].label"
                  :color="linkStatuses[row.distribution.linkStatus].color"
                  variant="subtle"
                  size="sm"
                />
                <UButton
                  label="Fix"
                  :to="`/publish/entries/${row.item.id}`"
                  color="neutral"
                  variant="ghost"
                  size="xs"
                />
              </div>
            </li>
          </ul>
        </UCard>
      </div>
    </template>
  </UDashboardPanel>
</template>
