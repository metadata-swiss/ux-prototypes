<script setup lang="ts">
import type { BreadcrumbItem } from '@nuxt/ui'
import { periodicities } from '~/data/vocabularies'

// Dataset series detail page (UX brief, scope "dataset series detail page"; dcat:DatasetSeries, FR-24).
// Shows what the series is about and all its datasets in time order, newest first.
definePageMeta({ layout: 'portal' })

const route = useRoute()
const { getSeries, getSeriesItems, getOrganization, getTheme, getTypeLabel, getTypeIcon } = useCatalog()
const { isOpenDataView } = useCatalogueView()
const { toggleSubscription, isSubscribed } = useFeedback()
const toast = useToast()

const series = getSeries(String(route.params.id))
if (!series) {
  throw createError({ statusCode: 404, statusMessage: 'Series not found' })
}

useSeoMeta({ title: series.title, description: series.description })

const publisher = getOrganization(series.publisherId)
const themes = series.themeIds.map(id => getTheme(id)).filter(theme => !!theme)

// The open data view only lists the open data of the series
const items = computed(() => getSeriesItems(series.id)
  .filter(item => !isOpenDataView.value || item.isOpenData)
  .sort((a, b) => (b.temporal?.start ?? b.issued).localeCompare(a.temporal?.start ?? a.issued)))

function period(item: { temporal?: { start: string, end?: string } }) {
  if (!item.temporal) {
    return undefined
  }
  const start = item.temporal.start.slice(0, 4)
  const end = item.temporal.end?.slice(0, 4)
  return end ? (end === start ? start : `${start}–${end}`) : `since ${start}`
}

const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})
const key = `series:${series.id}`
const subscribed = computed(() => isMounted.value && isSubscribed(key))

function subscribe() {
  const wasSubscribed = subscribed.value
  toggleSubscription(key)
  toast.add({
    title: wasSubscribed ? 'Subscription removed' : 'Subscribed to the series',
    description: wasSubscribed ? undefined : 'You will be notified when a new dataset is added to the series.',
    icon: wasSubscribed ? 'i-lucide-bell-off' : 'i-lucide-bell',
    color: wasSubscribed ? 'neutral' : 'success'
  })
}

const breadcrumb: BreadcrumbItem[] = [
  { label: 'Search', icon: 'i-lucide-search', to: '/search' },
  { label: 'Series' },
  { label: series.title }
]
</script>

<template>
  <UContainer class="pb-16">
    <UBreadcrumb :items="breadcrumb" class="pt-6" :ui="{ list: 'flex-wrap' }" />

    <UPageHeader :title="series.title" :description="series.description" :ui="{ root: 'pt-4' }">
      <template #headline>
        <span class="inline-flex items-center gap-0.5">
          Dataset series
          <CatalogTermHelp term="dataset-series" />
        </span>
        <template v-if="publisher">
          <span class="mx-1">·</span>
          <ULink :to="`/organisations/${publisher.id}`" class="hover:underline">
            {{ publisher.name }}
          </ULink>
        </template>
      </template>

      <template #links>
        <UButton
          :label="subscribed ? 'Subscribed' : 'Notify me about new datasets'"
          :icon="subscribed ? 'i-lucide-bell-ring' : 'i-lucide-bell'"
          :color="subscribed ? 'primary' : 'neutral'"
          :variant="subscribed ? 'soft' : 'outline'"
          @click="subscribe"
        />
      </template>

      <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
        <span class="flex items-center gap-1">
          <UIcon name="i-lucide-repeat" class="size-4 shrink-0" />
          New datasets: {{ periodicities[series.periodicity].label.toLowerCase() }}
        </span>
        <span v-if="series.since" class="flex items-center gap-1">
          <UIcon name="i-lucide-calendar-range" class="size-4 shrink-0" />
          Since {{ series.since }}
        </span>
        <span class="flex items-center gap-1">
          <UIcon name="i-lucide-layers" class="size-4 shrink-0" />
          {{ items.length }} {{ items.length === 1 ? 'dataset' : 'datasets' }}
        </span>
        <ULink
          v-for="theme in themes"
          :key="theme.id"
          :to="`/search?theme=${theme.id}`"
          class="flex items-center gap-1 hover:underline"
        >
          <UIcon :name="theme.icon" class="size-4 shrink-0" />
          {{ theme.label }}
        </ULink>
      </div>
    </UPageHeader>

    <section aria-labelledby="series-items" class="flex flex-col gap-4 pt-8">
      <h2 id="series-items" class="text-lg font-semibold text-highlighted">
        Datasets of the series, newest first
      </h2>
      <ol v-if="items.length" class="flex flex-col gap-3 border-s-2 border-default ps-4">
        <li v-for="item in items" :key="item.id" class="relative">
          <span class="absolute -start-[1.4rem] top-4 size-2.5 rounded-full bg-primary" aria-hidden="true" />
          <UPageCard
            :title="item.title"
            :description="item.description"
            :to="`/catalogue/${item.id}`"
            :ui="{ description: 'line-clamp-2' }"
          >
            <template #leading>
              <UBadge :label="period(item) ?? formatDate(item.issued)" color="neutral" variant="subtle" />
            </template>
            <template #footer>
              <p class="flex items-center gap-1 text-xs text-muted">
                <UIcon :name="getTypeIcon(item)" class="size-3.5 shrink-0" />
                {{ getTypeLabel(item) }} · Updated {{ formatDate(item.modified) }}{{ item.isOpenData ? ' · Open data' : '' }}
              </p>
            </template>
          </UPageCard>
        </li>
      </ol>
      <UEmpty
        v-else
        icon="i-lucide-layers"
        title="No datasets in this view"
        description="The datasets of this series are not open data. Switch to metadata.swiss to see them."
      />
    </section>
  </UContainer>
</template>
