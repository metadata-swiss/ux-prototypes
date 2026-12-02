<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { CatalogItem } from '~/types/catalog'

// Preview of the data as a table with column descriptions (prototype B, step 2, FR-07)
const props = defineProps<{
  item: CatalogItem
}>()

type PreviewRow = Record<string, string | number | null>

/** Entry preview, or else the first file with its own preview (e.g. the CSV table of a geodata entry) */
const fileWithPreview = computed(() => props.item.preview ? undefined : props.item.distributions.find(d => d.preview && d.linkStatus !== 'broken'))
const preview = computed(() => props.item.preview ?? fileWithPreview.value?.preview)

/** The file the preview is taken from */
const source = computed(() => fileWithPreview.value ?? getEntryPreviewSource(props.item))

/** Files with a preview of their own (button "Preview" under "Data access") */
const previewableFiles = computed(() => props.item.distributions.filter(d => getFilePreview(props.item, d)).length)

const columns = computed<TableColumn<PreviewRow>[]>(() => (preview.value?.columns ?? []).map(column => ({
  accessorKey: column.key,
  header: column.label,
  cell: ({ row }) => row.getValue(column.key) ?? '–'
})))

const describedColumns = computed(() => preview.value?.columns.filter(column => column.description) ?? [])
const undescribedCount = computed(() => (preview.value?.columns.length ?? 0) - describedColumns.value.length)

/** Only datasets with downloads get a preview section */
const showSection = computed(() => props.item.type === 'dataset' && props.item.distributions.length > 0)
</script>

<template>
  <section
    v-if="showSection"
    id="preview"
    aria-labelledby="preview-title"
    class="flex scroll-mt-14 flex-col gap-4"
  >
    <div>
      <h2 id="preview-title" class="text-lg font-semibold text-highlighted">
        Preview
      </h2>
      <p v-if="preview" class="text-sm text-muted">
        First {{ preview.rows.length }} rows<template v-if="source">
          of “{{ source.title }}” ({{ source.format }})
        </template> – check the content before you download.
      </p>
      <p v-if="preview && previewableFiles > 1" class="text-sm text-muted">
        Use “Preview” under <ULink to="#data-access" class="text-primary underline underline-offset-2">Data access</ULink> to look into the other files.
      </p>
    </div>

    <CatalogMapPreview v-if="item.mapPreview" :map="item.mapPreview" />

    <template v-if="preview">
      <!-- The table scrolls sideways on small screens instead of widening the page -->
      <div
        class="overflow-x-auto rounded-lg border border-default"
        tabindex="0"
        role="region"
        aria-label="Preview table, scrollable"
      >
        <UTable
          :data="preview.rows"
          :columns="columns"
          tabindex="0"
          aria-label="Preview of the first rows"
          :ui="{ th: 'whitespace-normal align-top', td: 'whitespace-nowrap' }"
        />
      </div>

      <p v-if="preview.columns.length > 3" class="-mt-2 flex items-center gap-1 text-xs text-dimmed sm:hidden">
        <UIcon name="i-lucide-move-horizontal" class="size-4 shrink-0" />
        Scroll sideways to see all {{ preview.columns.length }} columns.
      </p>

      <UCollapsible>
        <UButton
          :label="`About the columns (${preview.columns.length})`"
          icon="i-lucide-info"
          trailing-icon="i-lucide-chevron-down"
          color="neutral"
          variant="ghost"
          class="-ms-2.5 group"
          :ui="{ trailingIcon: 'group-data-[state=open]:rotate-180 transition-transform duration-200' }"
        />

        <template #content>
          <dl class="mt-2 grid grid-cols-1 gap-x-6 gap-y-2 rounded-lg bg-elevated/50 p-4 text-sm sm:grid-cols-[auto_1fr]">
            <template v-for="column in preview.columns" :key="column.key">
              <dt class="font-medium text-toned">
                {{ column.label }}
              </dt>
              <dd :class="column.description ? 'text-muted' : 'text-dimmed italic'">
                {{ column.description ?? 'No description provided by the publisher.' }}
              </dd>
            </template>
          </dl>
          <p v-if="undescribedCount" class="mt-2 text-xs text-dimmed">
            {{ undescribedCount }} of {{ preview.columns.length }} columns have no description yet.
          </p>
        </template>
      </UCollapsible>
    </template>

    <div v-else-if="!item.mapPreview" class="flex items-start gap-3 rounded-lg border border-dashed border-default p-4 text-sm text-muted">
      <UIcon :name="previewableFiles ? 'i-lucide-eye' : 'i-lucide-eye-off'" class="mt-0.5 size-4 shrink-0" />
      <p v-if="previewableFiles">
        There is no table preview for this dataset. Use “Preview” under
        <ULink to="#data-access" class="text-primary underline underline-offset-2">Data access</ULink> to look into the files.
      </p>
      <p v-else>
        No preview is available for this dataset. Download a file to see its content.
      </p>
    </div>
  </section>
</template>
