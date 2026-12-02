<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { StructureAttribute } from '~/types/catalog'
import { attributeDataTypes } from '~/data/vocabularies'

// Attributes of a data structure: name, data type (with the code list that defines the values), required flag and
// meaning (GAP analysis ch. 10.3). Shared by the page of the data structure itself (CatalogCodeList) and the
// section "Data structure" on datasets and APIs that use it (CatalogDataStructure).
defineProps<{
  attributes: StructureAttribute[]
}>()

const { getItem } = useCatalog()

const columns: TableColumn<StructureAttribute>[] = [
  {
    accessorKey: 'name',
    header: 'Attribute',
    // Real I14Y structures often have no label of their own: the label is then left out instead of repeating the name
    cell: ({ row }) => h('div', { class: 'flex flex-col' }, [
      h('span', { class: 'font-mono text-highlighted' }, row.original.name),
      row.original.label && row.original.label !== row.original.name
        ? h('span', { class: 'text-xs text-muted' }, row.original.label)
        : null
    ])
  },
  {
    id: 'type',
    header: 'Data type',
    cell: ({ row }) => {
      const concept = row.original.conceptId ? getItem(row.original.conceptId) : undefined
      return h('div', { class: 'flex flex-col gap-0.5' }, [
        h('span', { class: 'text-toned' }, attributeDataTypes[row.original.dataType].label),
        concept
          ? h(resolveComponent('ULink'), { to: concept.codeSample?.length ? `/catalogue/${concept.id}/codes` : `/catalogue/${concept.id}`, class: 'text-xs text-primary underline underline-offset-2 hover:decoration-2' }, () => `Values: ${concept.title.split('(')[0]!.trim()}`)
          : null
      ])
    }
  },
  {
    id: 'required',
    header: 'Required',
    cell: ({ row }) => row.original.required
      ? h(resolveComponent('UBadge'), { label: 'Required', color: 'neutral', variant: 'subtle', size: 'sm' })
      : h('span', { class: 'text-xs text-muted' }, 'Optional')
  },
  {
    accessorKey: 'description',
    header: 'Meaning',
    cell: ({ row }) => h('span', { class: 'text-sm text-muted whitespace-normal' }, row.original.description ?? '')
  }
]
</script>

<template>
  <UTable
    tabindex="0"
    role="region"
    aria-label="Attributes of the data structure"
    :data="attributes"
    :columns="columns"
    class="rounded-lg border border-default"
  />
</template>
