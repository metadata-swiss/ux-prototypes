<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { Preview } from '~/types/catalog'
import type { ColumnProfile } from '~/utils/profile'

// Column profile of a table (FR-47 profiling, FR-41 toolbox): type, empty values, distinct values, range and the
// most frequent values per column. Shared by the "Profile" tab of the file preview and the CSV profiler.
const props = defineProps<{
  table: Preview
  /** Says what the profile is based on, e.g. "the 6 rows of the preview" */
  basis: string
}>()

const profile = computed(() => profileTable(props.table))
const rows = computed(() => props.table.rows.length)

const columns: TableColumn<ColumnProfile>[] = [
  {
    accessorKey: 'label',
    header: 'Column',
    cell: ({ row }) => h('span', { class: 'font-medium text-highlighted' }, [
      row.original.label,
      row.original.isKey ? h('span', { class: 'ms-1.5 text-xs font-normal text-muted' }, '(unique)') : null
    ])
  },
  { accessorKey: 'type', header: 'Type' },
  {
    accessorKey: 'empty',
    header: 'Empty',
    cell: ({ row }) => h('span', { class: row.original.empty ? 'text-warning' : 'text-muted' }, row.original.empty
      ? `${row.original.empty} of ${rows.value}`
      : 'none')
  },
  { accessorKey: 'distinct', header: 'Different values' },
  {
    id: 'range',
    header: 'From – to',
    cell: ({ row }) => row.original.min !== undefined ? `${row.original.min} – ${row.original.max}` : '–'
  },
  {
    id: 'top',
    header: 'Most frequent',
    cell: ({ row }) => row.original.top.filter(entry => entry.count > 1).map(entry => `${entry.value} (${entry.count})`).join(', ') || '–'
  }
]
</script>

<template>
  <div class="flex flex-col gap-3">
    <p class="text-sm text-muted">
      Profile of {{ basis }}: what each column contains. Check it before you describe or combine the data.
    </p>
    <div
      class="overflow-x-auto rounded-lg border border-default"
      tabindex="0"
      role="region"
      aria-label="Column profile, scrollable"
    >
      <UTable
        :data="profile"
        :columns="columns"
        aria-label="Column profile"
        :ui="{ th: 'whitespace-nowrap', td: 'whitespace-nowrap' }"
      />
    </div>
    <p class="text-xs text-dimmed">
      Types are guessed from the values: Number, Date, Yes/No or Text. “Unique” columns have a different value in every row
      and may be identifiers.
    </p>
  </div>
</template>
