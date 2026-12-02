<script setup lang="ts">
import type { CatalogItem } from '~/types/catalog'
import { exportFormats, serialiseItem } from '~/utils/metadataExport'

// Machine-readable metadata export (FR-11, wireframe "Export metadata").
// The file is generated in the browser, so the prototype stays a static site.
const props = defineProps<{
  item: CatalogItem
  permalink: string
}>()

const { getOrganization } = useCatalog()
const toast = useToast()

const publisher = computed(() => getOrganization(props.item.publisherId))

function download(format: typeof exportFormats[number]) {
  const content = serialiseItem(format.value, props.item, publisher.value, props.permalink)
  const blob = new Blob([content], { type: `${format.mime};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${props.item.id}.${format.extension}`
  link.click()
  URL.revokeObjectURL(url)
  toast.add({
    title: `${format.label} downloaded`,
    description: 'The file contains the metadata of this entry, not the data itself.',
    icon: 'i-lucide-download',
    color: 'success'
  })
}
</script>

<template>
  <UCard
    id="export"
    as="section"
    aria-labelledby="export-title"
    class="scroll-mt-14"
    :ui="{ body: 'flex flex-col gap-3' }"
  >
    <div>
      <h2 id="export-title" class="flex items-center gap-1 font-semibold text-highlighted">
        Export metadata
        <CatalogTermHelp term="metadata-export" />
      </h2>
      <p class="text-sm text-muted">
        Machine-readable serialisations of this record, for reuse in other catalogues and applications.
      </p>
    </div>

    <div class="flex flex-wrap gap-2">
      <UButton
        v-for="format in exportFormats"
        :key="format.value"
        :label="format.label"
        icon="i-lucide-download"
        color="neutral"
        variant="outline"
        size="sm"
        @click="download(format)"
      />
    </div>
  </UCard>
</template>
