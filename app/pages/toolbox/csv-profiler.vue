<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { Preview } from '~/types/catalog'

// Toolbox: profile a CSV file (FR-41, FR-47). The file is read in the browser and never uploaded – the prototype
// has no server for it and the data may be confidential. The example file lets test participants try it without
// a file of their own.
definePageMeta({ layout: 'portal' })
useSeoMeta({ title: 'Profile a CSV file', description: 'See the columns, data types and empty values of a CSV file before you describe it.' })

const MAX_BYTES = 2 * 1024 * 1024

const file = ref<File | null>(null)
const result = ref<(Preview & { delimiter: string, totalRows: number, name: string, truncated: boolean })>()
const error = ref('')

const EXAMPLE = [
  'Gemeinde;BFS-Nr;Kanton;Einwohner;Stand',
  'Zürich;261;ZH;447082;2025-12-31',
  'Bern;351;BE;146101;2025-12-31',
  'Biel/Bienne;371;BE;56210;2025-12-31',
  'Thun;942;BE;44830;',
  'Lugano;5192;TI;62615;2025-12-31',
  'Lausanne;5586;VD;144873;2025-12-31'
].join('\n')

function analyse(text: string, name: string, truncated: boolean) {
  const parsed = parseCsv(text)
  if (parsed.columns.length < 2) {
    error.value = 'The file does not look like a table: no separator (; , tab or |) was found in the first lines.'
    result.value = undefined
    return
  }
  error.value = ''
  result.value = { ...parsed, name, truncated }
}

watch(file, async (selected) => {
  if (!selected) {
    result.value = undefined
    return
  }
  const truncated = selected.size > MAX_BYTES
  const text = await selected.slice(0, MAX_BYTES).text()
  // Cut a half line at the end of a truncated file
  analyse(truncated ? text.slice(0, text.lastIndexOf('\n')) : text, selected.name, truncated)
})

function useExample() {
  file.value = null
  analyse(EXAMPLE, 'example-municipalities.csv', false)
}

const separatorNames: Record<string, string> = { ';': 'semicolon', ',': 'comma', '\t': 'tab', '|': 'vertical bar' }

const firstRows = computed(() => result.value?.rows.slice(0, 10) ?? [])
const rowColumns = computed<TableColumn<Record<string, string | number | null>>[]>(() => (result.value?.columns ?? []).map(column => ({
  accessorKey: column.key,
  header: column.label,
  cell: ({ row }) => row.getValue(column.key) || '–'
})))
</script>

<template>
  <UContainer class="pb-16">
    <UPageHeader
      title="Profile a CSV file"
      description="See the columns, data types, empty values and most frequent values of a table before you describe it in the catalogue."
      headline="Toolbox"
    />

    <div class="mt-6 flex flex-col gap-6">
      <UAlert
        icon="i-lucide-shield-check"
        color="info"
        variant="subtle"
        title="Your file stays on your computer"
        description="The file is read in your browser only and is not uploaded. Files larger than 2 MB are profiled on their first 2 MB."
      />

      <div class="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] md:items-start">
        <UFileUpload
          v-model="file"
          accept=".csv,.txt,text/csv,text/plain"
          label="Drop a CSV file here"
          description="or click to choose one – separators ; , tab and | are recognised"
          layout="list"
          class="w-full"
        />
        <div class="flex flex-col gap-2 text-sm text-muted">
          <p>No file at hand?</p>
          <UButton
            label="Try it with an example"
            icon="i-lucide-file-spreadsheet"
            color="neutral"
            variant="outline"
            class="self-start"
            @click="useExample"
          />
        </div>
      </div>

      <UAlert
        v-if="error"
        icon="i-lucide-triangle-alert"
        color="warning"
        variant="subtle"
        title="The file could not be profiled"
        :description="error"
      />

      <template v-if="result">
        <p class="text-sm text-toned">
          <span class="font-medium text-highlighted">{{ result.name }}</span>
          · {{ formatNumber(result.totalRows) }} rows<template v-if="result.truncated">
            in the first 2 MB
          </template>
          · {{ result.columns.length }} columns · separator: {{ separatorNames[result.delimiter] ?? result.delimiter }}
        </p>

        <CatalogColumnProfile
          :table="result"
          :basis="result.rows.length < result.totalRows ? `the first ${formatNumber(result.rows.length)} rows` : `all ${formatNumber(result.rows.length)} rows`"
        />

        <section aria-labelledby="first-rows-title" class="flex flex-col gap-2">
          <h2 id="first-rows-title" class="font-semibold text-highlighted">
            First rows
          </h2>
          <div
            class="overflow-x-auto rounded-lg border border-default"
            tabindex="0"
            role="region"
            aria-label="First rows of the file, scrollable"
          >
            <UTable :data="firstRows" :columns="rowColumns" :ui="{ td: 'whitespace-nowrap' }" />
          </div>
        </section>

        <div class="flex flex-wrap gap-2">
          <UButton
            label="Describe it as a new entry"
            icon="i-lucide-square-plus"
            to="/publish/new"
          />
          <UButton
            label="Back to the toolbox"
            icon="i-lucide-arrow-left"
            to="/toolbox"
            color="neutral"
            variant="ghost"
          />
        </div>
      </template>
    </div>
  </UContainer>
</template>
