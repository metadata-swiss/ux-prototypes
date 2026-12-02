<script setup lang="ts">
import type { CatalogItem, Distribution, LinkStatus } from '~/types/catalog'
import { linkStatuses, resourceIcons } from '~/data/vocabularies'

// Data access: downloads with link status and "last checked" (FR-06), plus the APIs that provide the same
// data (UX brief: "distributions / data services" at the top of the detail page). Each download has its own
// detail page with the full metadata of the distribution. CSV files and geodata can be previewed before
// downloading: tables, maps, text, documents and archives ("Preview" opens CatalogFilePreview, FR-07).
const props = defineProps<{
  item: CatalogItem
}>()

const { getAccessGroup, getQuestions, getRelations } = useCatalog()
const { track } = useTestEvents()

const previewOpen = ref(false)
const previewFile = ref<Distribution>()

// "Download all files" (USER-RESEARCH finding 4: data access is rarely possible in bulk). The prototype shows the
// concept and records the click as a test event; the real platform would deliver one ZIP file.
const downloadable = computed(() => props.item.distributions.filter(d => d.linkStatus !== 'broken' && d.format !== 'API'))
const toast = useToast()

function downloadAll() {
  track({ type: 'download-all', itemId: props.item.id, detail: `${downloadable.value.length} files` })
  toast.add({
    title: `${downloadable.value.length} files as one ZIP`,
    description: 'The platform would now download all working files of this entry in one ZIP file. The prototype only shows the idea.',
    icon: 'i-lucide-folder-down',
    color: 'info'
  })
}

function openPreview(distribution: Distribution) {
  previewFile.value = distribution
  previewOpen.value = true
  // Usability tests: did people use the preview before downloading?
  track({ type: 'file-preview', itemId: props.item.id, detail: `${distribution.id} (${distribution.format})` })
}

function previewLabel(distribution: Distribution) {
  const preview = getFilePreview(props.item, distribution)
  return preview ? describeFilePreview(preview) : undefined
}

const apis = computed(() => getRelations(props.item).filter(relation => relation.type === 'servedBy').map(relation => relation.item))

const broken = computed(() => props.item.distributions.filter(d => d.linkStatus === 'broken'))
const lastChecked = computed(() => broken.value.map(d => d.lastChecked).filter(Boolean).sort().at(-1))
const workingOthers = computed(() => props.item.distributions.some(d => d.linkStatus !== 'broken'))

/** Open questions that were already asked about this entry (e.g. reporting the broken link, scenario 3) */
const openQuestions = computed(() => getQuestions(props.item.id).filter(q => q.status === 'open'))

const alertDescription = computed(() => {
  const intro = `The link did not work at the last automatic check on ${formatDate(lastChecked.value ?? '')}. The publisher has been informed automatically.`
  if (openQuestions.value.length) {
    return `${intro} Someone has already asked the publisher about it – see “Questions and answers”.`
  }
  return `${intro}${workingOthers.value ? ' You can try another file below or' : ' You can'} ask the publisher when it will be available again.`
})

const alertActions = computed(() => openQuestions.value.length
  ? [{ label: 'See the question', icon: 'i-lucide-arrow-down', to: '#questions', color: 'neutral' as const, variant: 'outline' as const }]
  : [{ label: 'Ask the publisher', icon: 'i-lucide-mail', to: mailto.value, external: true, color: 'neutral' as const, variant: 'outline' as const }])

const mailto = computed(() => `mailto:${props.item.contactPoint.email}?subject=${encodeURIComponent(`Broken link: ${props.item.title}`)}`)

const statusClasses: Record<string, string> = {
  success: 'text-success',
  warning: 'text-warning',
  error: 'text-error'
}

function statusClass(status: LinkStatus) {
  return statusClasses[linkStatuses[status].color ?? ''] ?? 'text-muted'
}

const emptyText = computed(() => {
  if (props.item.type === 'publicservice') {
    return 'This is a public service. It has no files to download.'
  }
  const group = getAccessGroup(props.item)
  if (group === 'restricted') {
    return 'There are no public downloads. The data is available on request – see “Can I use this data?”.'
  }
  if (group === 'non-public') {
    return 'There are no public downloads. The data is available to authorised administrative units only.'
  }
  return 'There are no downloads for this entry.'
})
</script>

<template>
  <section id="data-access" aria-labelledby="downloads-title" class="flex scroll-mt-14 flex-col gap-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 id="downloads-title" class="flex items-center gap-1 text-lg font-semibold text-highlighted">
        Data access
        <CatalogTermHelp term="link-check" />
      </h2>
      <UButton
        v-if="downloadable.length > 1"
        label="Download all files"
        icon="i-lucide-folder-down"
        color="neutral"
        variant="outline"
        size="sm"
        @click="downloadAll"
      />
    </div>

    <UAlert
      v-if="broken.length"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-x"
      :title="broken.length === 1 ? '1 download is currently not working' : `${broken.length} downloads are currently not working`"
      :description="alertDescription"
      :actions="alertActions"
    />

    <!-- @container: the buttons move below the description when the reading column is narrow, not the screen -->
    <ul v-if="item.distributions.length" class="@container divide-y divide-default rounded-lg border border-default">
      <li
        v-for="distribution in item.distributions"
        :key="distribution.id"
        class="flex flex-col gap-3 p-4 @3xl:flex-row @3xl:items-center"
      >
        <div class="flex min-w-0 flex-1 items-start gap-3">
          <!-- Fixed-width format column: the text of every row starts at the same position -->
          <div class="flex min-w-24 shrink-0 justify-start">
            <UBadge
              :label="distribution.format"
              color="neutral"
              variant="outline"
              class="mt-0.5"
            />
          </div>
          <div class="min-w-0">
            <ULink
              :to="`/catalogue/${item.id}/distributions/${distribution.id}`"
              class="inline-flex items-start gap-1.5 font-medium text-highlighted hover:underline"
            >
              <UIcon :name="resourceIcons.distribution" class="mt-0.5 size-4 shrink-0 text-muted" />
              {{ distribution.title }}
            </ULink>
            <p v-if="distribution.description" class="text-sm text-muted">
              {{ distribution.description }}
            </p>
            <p class="flex items-center gap-1 text-sm" :class="statusClass(distribution.linkStatus)">
              <UIcon :name="linkStatuses[distribution.linkStatus].icon!" class="size-4 shrink-0" />
              {{ linkStatuses[distribution.linkStatus].label }}
            </p>
            <p class="text-sm text-muted">
              {{ [distribution.lastChecked ? `Checked on ${formatDate(distribution.lastChecked)}` : 'Not checked yet', distribution.size].filter(Boolean).join(' · ') }}
            </p>
          </div>
        </div>

        <div class="flex shrink-0 flex-wrap gap-2 self-start @3xl:self-center">
          <UButton
            v-if="previewLabel(distribution)"
            label="Preview"
            icon="i-lucide-eye"
            color="neutral"
            variant="outline"
            :aria-label="`Preview ${distribution.title} (${previewLabel(distribution)})`"
            @click="openPreview(distribution)"
          />
          <UButton
            v-if="distribution.linkStatus === 'broken'"
            label="Not available"
            icon="i-lucide-circle-x"
            color="neutral"
            variant="outline"
            disabled
          />
          <UButton
            v-else
            :label="distribution.format === 'API' ? 'Open' : 'Download'"
            :icon="distribution.format === 'API' ? 'i-lucide-external-link' : 'i-lucide-download'"
            :to="distribution.url"
            target="_blank"
            external
            :aria-label="`${distribution.format === 'API' ? 'Open' : 'Download'} ${distribution.title} (${distribution.format})`"
          />
        </div>
      </li>
    </ul>

    <p v-else class="rounded-lg border border-dashed border-default p-4 text-sm text-muted">
      {{ emptyText }}
    </p>

    <ul v-if="apis.length" class="divide-y divide-default rounded-lg border border-default" aria-label="APIs that provide this data">
      <li v-for="api in apis" :key="api.id" class="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div class="flex min-w-0 flex-1 items-start gap-3">
          <div class="flex min-w-24 shrink-0 justify-start">
            <UBadge
              label="API"
              icon="i-lucide-plug"
              color="info"
              variant="subtle"
              class="mt-0.5"
            />
          </div>
          <div class="min-w-0">
            <p class="font-medium text-highlighted">
              {{ api.title }}
            </p>
            <p class="text-sm text-muted">
              The same data for software, retrieved automatically.{{ api.accessNote ? ` ${api.accessNote}` : '' }}
            </p>
          </div>
        </div>
        <UButton
          label="Use the API"
          trailing-icon="i-lucide-arrow-right"
          :to="`/catalogue/${api.id}`"
          color="neutral"
          variant="outline"
          class="self-start sm:self-center"
        />
      </li>
    </ul>

    <CatalogFilePreview v-model:open="previewOpen" :item="item" :distribution="previewFile" />
  </section>
</template>
