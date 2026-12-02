<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { CatalogItem, Distribution, Preview } from '~/types/catalog'

// Preview of one file before downloading it (FR-07, OA-4). Opened with "Preview" from "Data access" and from the
// distribution page. Which file gets which view is decided in app/utils/filePreview.ts:
// - Table: CSV, Excel, PC-Axis … – the first rows with a row filter and the column descriptions.
// - Map: geodata – the schematic map and, on request, the layer of map.geo.admin.ch (swisstopo).
// - Content: JSON, XML, RDF … – the first lines as code.
// - Document: PDF – the first page and the table of contents.
// - Archive: ZIP, GTFS – the files inside, with the first rows of one of them.
// - File: PDF, images and videos of real records – the file itself.
// External content (map.geo.admin.ch, files of real records) is loaded only after a click, so that opening the
// panel does not contact a third party and the prototype keeps working offline.
// The download button sits at the bottom: people decide after they have seen the content.
const props = defineProps<{
  item: CatalogItem
  distribution?: Distribution
  /** On the distribution page itself the link to its details would point to the same page */
  hideDetailsLink?: boolean
}>()

const open = defineModel<boolean>('open', { default: false })

const filePreview = computed(() => props.distribution ? getFilePreview(props.item, props.distribution) : undefined)
const table = computed(() => filePreview.value?.table)
const text = computed(() => filePreview.value?.text)
const documentPreview = computed(() => filePreview.value?.document)
const archive = computed(() => filePreview.value?.archive)
const media = computed(() => filePreview.value?.media)
const layer = computed(() => props.item.geoAdminLayer)

type View = 'table' | 'profile' | 'map' | 'content' | 'document' | 'archive' | 'media'

const tabs = computed(() => {
  const preview = filePreview.value
  if (!preview) {
    return []
  }
  return [
    preview.table && { label: 'Table', icon: 'i-lucide-table', value: 'table' },
    // Column profile of the same rows (FR-47 profiling)
    preview.table && { label: 'Profile', icon: 'i-lucide-chart-column', value: 'profile' },
    preview.map && { label: 'Map', icon: 'i-lucide-map', value: 'map' },
    preview.text && { label: 'Content', icon: 'i-lucide-file-code', value: 'content' },
    preview.document && { label: 'First page', icon: 'i-lucide-file-text', value: 'document' },
    preview.archive && { label: 'Files in the archive', icon: 'i-lucide-folder-archive', value: 'archive' },
    preview.media && { label: 'File', icon: 'i-lucide-eye', value: 'media' }
  ].filter((tab): tab is { label: string, icon: string, value: View } => Boolean(tab))
})

const view = ref<View>('table')
const filter = ref('')
const externalLoaded = ref(false)

// A new file starts with its first view, an empty filter and no external content loaded
watch(() => props.distribution?.id, () => {
  view.value = tabs.value[0]?.value ?? 'table'
  filter.value = ''
  externalLoaded.value = false
}, { immediate: true })

// External content is loaded again only after a new click: when the tab changes or the panel is reopened
watch(view, () => {
  externalLoaded.value = false
})
watch(open, (isOpen) => {
  if (isOpen) {
    externalLoaded.value = false
  }
})

type Row = Record<string, string | number | null>

function columnsOf(preview: Preview): TableColumn<Row>[] {
  return preview.columns.map(column => ({
    accessorKey: column.key,
    header: column.label,
    cell: ({ row }) => {
      const value = row.getValue(column.key)
      return value === null || value === undefined || value === '' ? '–' : String(value)
    }
  }))
}

const rows = computed(() => {
  const all = table.value?.rows ?? []
  const term = filter.value.trim().toLowerCase()
  return term ? all.filter(row => Object.values(row).some(value => String(value ?? '').toLowerCase().includes(term))) : all
})

const tableFacts = computed(() => {
  if (!table.value || !props.distribution) {
    return ''
  }
  const shown = table.value.rows.length
  return [
    table.value.totalRows ? `First ${shown} of ${formatNumber(table.value.totalRows)} rows` : `First ${shown} rows`,
    `${table.value.columns.length} columns`,
    // Sheet and separator belong to one file format; a table shared by several files of the entry keeps them
    // only for the matching format (no "separator" for an Excel file)
    table.value.sheet && ['XLSX', 'XLS'].includes(props.distribution.format) ? `Sheet “${table.value.sheet}”` : undefined,
    table.value.delimiter && props.distribution.format === 'CSV' ? `Separator “${table.value.delimiter}”` : undefined,
    props.distribution.format === 'PX' ? 'Data cube, shown as a table' : undefined,
    props.distribution.encoding
  ].filter(Boolean).join(' · ')
})

const syntaxLabels: Record<string, string> = { json: 'JSON', xml: 'XML', turtle: 'RDF (Turtle)', text: 'Text', markdown: 'Markdown', sql: 'SQL' }

const textFacts = computed(() => {
  if (!text.value) {
    return ''
  }
  const lines = text.value.content.split('\n').length
  return [
    text.value.summary ?? (text.value.totalLines ? `First ${lines} of ${formatNumber(text.value.totalLines)} lines` : `First ${lines} lines`),
    syntaxLabels[text.value.syntax],
    props.distribution?.encoding
  ].filter(Boolean).join(' · ')
})

const { copy, copied, isSupported: canCopy } = useClipboard({ copiedDuring: 2000 })

const mediaLabels: Record<string, string> = { pdf: 'the document', image: 'the image', video: 'the video' }

const description = computed(() => props.distribution
  ? [props.distribution.format, props.distribution.size].filter(Boolean).join(' · ')
  : '')
</script>

<template>
  <USlideover
    v-model:open="open"
    :title="distribution ? `Preview: ${distribution.title}` : 'Preview'"
    :description="description"
    :ui="{ content: 'sm:max-w-3xl', body: 'flex flex-col gap-4' }"
  >
    <template #body>
      <template v-if="distribution && filePreview">
        <UTabs
          v-if="tabs.length > 1"
          v-model="view"
          :items="tabs"
          :content="false"
          variant="link"
          class="w-full"
        />

        <!-- Table -->
        <div v-if="view === 'table' && table" class="flex flex-col gap-3">
          <p class="text-sm text-muted">
            {{ tableFacts }}
          </p>

          <UInput
            v-model="filter"
            icon="i-lucide-search"
            placeholder="Filter the preview rows …"
            aria-label="Filter the preview rows"
            class="w-full sm:max-w-xs"
          />

          <div
            class="overflow-x-auto rounded-lg border border-default"
            tabindex="0"
            role="region"
            aria-label="Preview table, scrollable"
          >
            <UTable
              :data="rows"
              :columns="columnsOf(table)"
              :aria-label="`First rows of ${distribution.title}`"
              :ui="{ th: 'whitespace-normal align-top', td: 'whitespace-nowrap' }"
            >
              <template #empty>
                <span class="text-sm text-muted">No row of the preview contains “{{ filter }}”. The full file may contain it.</span>
              </template>
            </UTable>
          </div>

          <UCollapsible>
            <UButton
              :label="`About the columns (${table.columns.length})`"
              icon="i-lucide-info"
              trailing-icon="i-lucide-chevron-down"
              color="neutral"
              variant="ghost"
              class="-ms-2.5 group"
              :ui="{ trailingIcon: 'group-data-[state=open]:rotate-180 transition-transform duration-200' }"
            />
            <template #content>
              <dl class="mt-2 grid grid-cols-1 gap-x-6 gap-y-2 rounded-lg bg-elevated/50 p-4 text-sm sm:grid-cols-[auto_1fr]">
                <template v-for="column in table.columns" :key="column.key">
                  <dt class="font-medium text-toned">
                    {{ column.label }}
                  </dt>
                  <dd :class="column.description ? 'text-muted' : 'text-dimmed italic'">
                    {{ column.description ?? 'No description provided by the publisher.' }}
                  </dd>
                </template>
              </dl>
            </template>
          </UCollapsible>
        </div>

        <!-- Column profile -->
        <CatalogColumnProfile
          v-if="view === 'profile' && table"
          :table="table"
          :basis="`the ${table.rows.length} rows of the preview${table.totalRows ? ` (the real platform profiles all ${formatNumber(table.totalRows)} rows)` : ''}`"
        />

        <!-- Map -->
        <div v-if="view === 'map' && filePreview.map" class="flex flex-col gap-4">
          <CatalogMapPreview v-if="item.mapPreview" :map="item.mapPreview" />

          <div v-if="layer" class="flex flex-col gap-3 rounded-lg border border-default p-4">
            <div class="flex items-start gap-3">
              <UIcon name="i-lucide-map" class="mt-0.5 size-5 shrink-0 text-muted" />
              <div class="min-w-0">
                <h3 class="font-medium text-highlighted">
                  Interactive map: {{ layer.label }}
                </h3>
                <p class="text-sm text-muted">
                  The same data on map.geo.admin.ch, the federal geoportal of swisstopo. Zoom in, click on objects and
                  combine the layer with other maps.
                </p>
              </div>
            </div>

            <iframe
              v-if="externalLoaded"
              :src="geoAdminEmbedUrl(layer)"
              :title="`Interactive map from map.geo.admin.ch: ${layer.label}`"
              class="h-96 w-full rounded-md border border-default"
              loading="lazy"
              allow="geolocation"
            />
            <p v-else class="text-xs text-dimmed">
              The map is loaded from map.geo.admin.ch only when you click the button.
            </p>

            <div class="flex flex-wrap gap-2">
              <UButton
                v-if="!externalLoaded"
                label="Load interactive map"
                icon="i-lucide-map-pinned"
                @click="externalLoaded = true"
              />
              <UButton
                label="Open in map.geo.admin.ch"
                trailing-icon="i-lucide-external-link"
                :to="geoAdminMapUrl(layer)"
                target="_blank"
                external
                color="neutral"
                variant="outline"
              />
            </div>
          </div>
          <p v-else class="text-sm text-muted">
            This dataset is not published on map.geo.admin.ch. The schematic map shows some of the locations; open the
            file in a GIS application to see all of them.
          </p>
        </div>

        <!-- Content of text files -->
        <div v-if="view === 'content' && text" class="flex flex-col gap-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <p class="text-sm text-muted">
              {{ textFacts }}
            </p>
            <UButton
              v-if="canCopy"
              :label="copied ? 'Copied' : 'Copy'"
              :icon="copied ? 'i-lucide-check' : 'i-lucide-copy'"
              color="neutral"
              variant="ghost"
              size="sm"
              @click="copy(text.content)"
            />
          </div>
          <pre
            class="max-h-[60vh] overflow-auto rounded-lg border border-default bg-elevated/50 p-4 font-mono text-xs leading-relaxed text-default"
            tabindex="0"
            role="region"
            :aria-label="`First lines of ${distribution.title}`"
          ><code>{{ text.content }}</code></pre>
        </div>

        <!-- First page of a document -->
        <div v-if="view === 'document' && documentPreview" class="flex flex-col gap-4">
          <p class="text-sm text-muted">
            Page 1 of {{ documentPreview.pages }} · PDF
          </p>
          <div class="grid gap-4 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <article
              class="flex aspect-[1/1.414] flex-col gap-3 overflow-hidden rounded-sm border border-default bg-default p-6 shadow-md"
              :aria-label="`First page of ${documentPreview.title}`"
            >
              <h3 class="text-base font-bold text-highlighted">
                {{ documentPreview.title }}
              </h3>
              <p v-for="(paragraph, index) in documentPreview.excerpt" :key="index" class="text-xs leading-relaxed text-toned">
                {{ paragraph }}
              </p>
            </article>
            <div>
              <h3 class="text-sm font-semibold text-highlighted">
                Contents
              </h3>
              <ol class="mt-2 list-decimal space-y-1 ps-5 text-sm text-muted">
                <li v-for="entry in documentPreview.outline" :key="entry">
                  {{ entry }}
                </li>
              </ol>
            </div>
          </div>
        </div>

        <!-- Files in an archive -->
        <div v-if="view === 'archive' && archive" class="flex flex-col gap-4">
          <p class="text-sm text-muted">
            {{ archive.files.length }} files in the archive · {{ distribution.format }}
          </p>
          <ul class="divide-y divide-default rounded-lg border border-default">
            <li v-for="file in archive.files" :key="file.name" class="flex items-start gap-3 px-4 py-2.5 text-sm">
              <UIcon name="i-lucide-file" class="mt-0.5 size-4 shrink-0 text-dimmed" />
              <div class="min-w-0 flex-1">
                <p class="font-mono text-toned">
                  {{ file.name }}
                </p>
                <p v-if="file.description" class="text-muted">
                  {{ file.description }}
                </p>
              </div>
              <span v-if="file.size" class="shrink-0 text-muted">{{ file.size }}</span>
            </li>
          </ul>
          <template v-if="archive.sample">
            <h3 class="text-sm font-semibold text-highlighted">
              First rows of {{ archive.sample.file }}
            </h3>
            <div
              class="overflow-x-auto rounded-lg border border-default"
              tabindex="0"
              role="region"
              :aria-label="`First rows of ${archive.sample.file}, scrollable`"
            >
              <UTable
                :data="archive.sample.preview.rows"
                :columns="columnsOf(archive.sample.preview)"
                :ui="{ th: 'whitespace-normal align-top', td: 'whitespace-nowrap' }"
              />
            </div>
          </template>
        </div>

        <!-- The file itself (real records only) -->
        <div v-if="view === 'media' && media" class="flex flex-col gap-3">
          <p class="text-sm text-muted">
            This is a real record: the preview loads {{ mediaLabels[media.type] }} from the publisher's server, only when
            you click the button.
          </p>
          <template v-if="externalLoaded">
            <iframe
              v-if="media.type === 'pdf'"
              :src="media.url"
              :title="`Preview of ${distribution.title}`"
              class="h-[70vh] w-full rounded-md border border-default"
            />
            <img
              v-else-if="media.type === 'image'"
              :src="media.url"
              :alt="`Preview of ${distribution.title}`"
              class="max-h-[70vh] w-full rounded-md border border-default object-contain"
            >
            <video
              v-else
              :aria-label="`Preview of ${distribution.title}`"
              :src="media.url"
              controls
              preload="metadata"
              class="w-full rounded-md border border-default"
            />
          </template>
          <UButton
            v-else
            label="Load preview"
            icon="i-lucide-eye"
            class="self-start"
            @click="externalLoaded = true"
          />
        </div>
      </template>
    </template>

    <template #footer="{ close }">
      <div v-if="distribution" class="flex w-full flex-wrap items-center gap-2">
        <UButton
          :label="distribution.size ? `Download (${distribution.size})` : 'Download'"
          icon="i-lucide-download"
          :to="distribution.url"
          target="_blank"
          external
          :aria-label="`Download ${distribution.title} (${distribution.format})`"
        />
        <UButton
          v-if="!hideDetailsLink"
          label="File details"
          :to="`/catalogue/${item.id}/distributions/${distribution.id}`"
          color="neutral"
          variant="ghost"
          @click="close"
        />
      </div>
    </template>
  </USlideover>
</template>
