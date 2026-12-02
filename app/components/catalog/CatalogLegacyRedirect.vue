<script setup lang="ts">
import { legacyDatasetNames, opendataIdFor } from '~/data/legacyAddresses'

// Old opendata.swiss address /<language>/dataset/<name> (FR-23, OA-9). A known name leads with a permanent
// redirect (301) to the detail page, which explains the move. An unknown name gets a page that says so and offers
// a search for the words of the old address, instead of a bare "page not found".
const props = defineProps<{
  name: string
}>()

const { getItem } = useCatalog()
const { getItem: getDatabaseItem } = useCatalogueDatabase()

const name = props.name.toLowerCase()
const curatedId = legacyDatasetNames[name]
// useAsyncData hands the result from the server to the browser, so the database is asked only once
const { data: targetId } = await useAsyncData(`legacy-address-${name}`, async () => curatedId && getItem(curatedId)
  ? curatedId
  : (await getDatabaseItem(opendataIdFor(name)))?.id ?? null)

if (targetId.value) {
  await navigateTo({ path: `/catalogue/${targetId.value}`, query: { moved: 'opendata.swiss', from: name } }, { redirectCode: 301, replace: true })
}

// The friendly page still answers "not found" for search engines and scripts
if (!targetId.value && import.meta.server) {
  setResponseStatus(useRequestEvent()!, 404, 'Old address not found')
}

const words = name.replace(/[-_]+/g, ' ').trim()
</script>

<template>
  <UContainer class="py-12">
    <UPageHeader
      title="This address no longer exists"
      :description="`opendata.swiss is now part of metadata.swiss. We could not find an entry for the old address “${name}” – it may have been renamed or withdrawn.`"
      headline="Old opendata.swiss address"
    />
    <div class="mt-6 flex flex-wrap gap-3">
      <UButton
        :label="`Search for “${words}”`"
        icon="i-lucide-search"
        :to="{ path: '/search', query: { q: words } }"
      />
      <UButton
        label="How old addresses and APIs move"
        icon="i-lucide-book-open"
        to="/handbook/hb-migration"
        color="neutral"
        variant="outline"
      />
    </div>
  </UContainer>
</template>
