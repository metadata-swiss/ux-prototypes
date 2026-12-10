<script setup lang="ts">
import { conceptKinds, fieldLabels, languages as languageLabels, licenses, linkStatuses, resourceIcons } from '~/data/vocabularies'

// Distribution detail page (UX brief, scope "distribution detail page"; dataset detail v8: full metadata per
// distribution). Shows one file or access address of an entry with its own metadata and link status.
// Team workshop (November 2026): an "embedded subpage" of the entry (CatalogSubpage, the same frame as the other
// sub-resources). Team review, 9 December 2026: the full preview (all views, filter, profile) is part of this page;
// it is the only place where a file can be previewed (no pop-up on the entry, no panel).
definePageMeta({ layout: 'portal' })

const route = useRoute()
const distributionId = String(route.params.distributionId)
const { getRelations } = useCatalog()
const { item, baseItem, mockItem } = await useSubresourceEntry('Download not found')

const distribution = computed(() => item.value.distributions.find(entry => entry.id === distributionId))
// A download that was added in the editor only exists after mounting: until then, a missing one is no error
if (!baseItem.distributions.some(entry => entry.id === distributionId) && !mockItem) {
  throw createError({ statusCode: 404, statusMessage: 'Download not found' })
}

useSeoMeta({ title: () => `${distribution.value?.title ?? 'Download'} – ${item.value.title}` })

const status = computed(() => distribution.value ? linkStatuses[distribution.value.linkStatus] : undefined)
// Preview before downloading (FR-07): table for CSV files, map for geodata
const filePreview = computed(() => distribution.value ? getFilePreview(item.value, distribution.value) : undefined)
const structures = computed(() => getRelations(item.value).filter(relation => relation.type === 'usesConcept' && relation.item.conceptKind === 'datastructure').map(relation => relation.item))
const others = computed(() => item.value.distributions.filter(entry => entry.id !== distributionId))

const rows = computed(() => {
  const entry = distribution.value
  if (!entry) {
    return []
  }
  return [
    { label: fieldLabels.format, value: entry.format },
    { label: fieldLabels.size, value: entry.size },
    { label: fieldLabels.encoding, value: entry.encoding },
    { label: fieldLabels.languages, value: entry.language ? languageLabels[entry.language].label : item.value.languages.map(code => languageLabels[code].label).join(', ') },
    { label: fieldLabels.firstPublished, value: entry.issued ? formatDate(entry.issued) : undefined },
    // Shown as icons (CatalogLicenseIcons), like in the hero of the entry
    { label: 'Terms of use', value: item.value.license !== 'none' ? licenses[item.value.license].label : 'See the entry', license: item.value.license !== 'none' },
    { label: fieldLabels.address, value: entry.url }
  ].filter(row => row.value)
})

const headerLinks = computed(() => distribution.value && distribution.value.linkStatus !== 'broken'
  ? [{
      label: distribution.value.format === 'API' ? 'Open' : 'Download',
      icon: distribution.value.format === 'API' ? 'i-lucide-external-link' : 'i-lucide-download',
      to: distribution.value.url,
      target: '_blank',
      external: true
    }]
  : [])
</script>

<template>
  <UContainer v-if="!distribution" class="pb-16">
    <UEmpty
      icon="i-lucide-file-x"
      title="Download not found"
      description="This entry has no such download."
      :actions="[{ label: 'Go to the entry', to: `/catalogue/${item.id}` }]"
      class="py-16"
    />
  </UContainer>

  <CatalogSubpage
    v-else
    :item="item"
    :title="distribution.title"
    :description="distribution.description ?? `A download of “${item.title}”.`"
    :icon="resourceIcons.distribution"
    back-anchor="data-access"
    :links="headerLinks"
  >
    <template #header>
      <div class="mt-4 flex flex-wrap items-center gap-3">
        <UBadge :label="distribution.format" color="neutral" variant="outline" />
        <UBadge
          v-if="status"
          :label="status.label"
          :icon="status.icon"
          :color="status.color"
          variant="subtle"
        />
        <span class="text-sm text-muted">
          {{ distribution.lastChecked ? `Checked on ${formatDate(distribution.lastChecked)}` : 'Not checked yet' }}
        </span>
      </div>
    </template>

    <template #top>
      <UAlert
        v-if="distribution.linkStatus === 'broken'"
        class="mt-6"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-x"
        title="This download is currently not working"
        description="The publisher has been informed automatically. See the entry for other files and questions about it."
        :actions="[{ label: 'Go to the entry', to: `/catalogue/${item.id}#data-access`, color: 'neutral', variant: 'outline' }]"
      />
    </template>

    <!-- The whole preview on the page: table, profile, map, content … as tabs (FR-07) -->
    <section v-if="filePreview" aria-labelledby="distribution-preview" class="flex flex-col gap-3">
      <h2 id="distribution-preview" class="text-lg font-semibold text-highlighted">
        Preview
      </h2>
      <CatalogFilePreview :item="item" :distribution="distribution" />
    </section>

    <!-- Placeholder when there is nothing to preview (prototype: map or table appear here once available) -->
    <section v-else-if="distribution.linkStatus !== 'broken'" aria-labelledby="distribution-preview" class="flex flex-col gap-3">
      <h2 id="distribution-preview" class="text-lg font-semibold text-highlighted">
        Preview
      </h2>
      <div class="flex items-start gap-3 rounded-lg border border-dashed border-accented p-4 text-sm">
        <UIcon name="i-lucide-eye-off" class="mt-0.5 size-5 shrink-0 text-muted" />
        <p class="text-muted">
          No preview is available for this {{ distribution.format === 'API' ? 'access address' : 'file' }}. Tables and maps are shown here when the publisher provides them.
        </p>
      </div>
    </section>

    <section aria-labelledby="distribution-metadata" class="flex flex-col gap-4">
      <h2 id="distribution-metadata" class="text-lg font-semibold text-highlighted">
        About this download
      </h2>
      <dl class="grid grid-cols-1 gap-x-6 gap-y-3 rounded-lg border border-default p-4 text-sm sm:grid-cols-[12rem_1fr]">
        <template v-for="row in rows" :key="row.label">
          <dt class="font-medium text-toned">
            {{ row.label }}
          </dt>
          <dd v-if="row.license" class="min-w-0">
            <CatalogLicenseIcons :license="item.license" :to="`/catalogue/${item.id}#data-usage`" />
          </dd>
          <dd v-else class="min-w-0 break-all text-muted">
            {{ row.value }}
          </dd>
        </template>
      </dl>
    </section>

    <!-- Copyable examples (USER-RESEARCH finding 4: access with one click, wish for API access) -->
    <section
      v-if="distribution.linkStatus !== 'broken' && distribution.format !== 'API'"
      aria-labelledby="distribution-code"
      class="flex flex-col gap-3"
    >
      <h2 id="distribution-code" class="text-lg font-semibold text-highlighted">
        Use it in your code
      </h2>
      <p class="text-sm text-muted">
        Load this file directly into your analysis instead of downloading it by hand.
      </p>
      <CatalogCodeSnippets :url="distribution.url" :format="distribution.format" kind="file" />
    </section>

    <section v-if="structures.length || item.structure?.length" aria-labelledby="distribution-structure" class="flex flex-col gap-3">
      <h2 id="distribution-structure" class="text-lg font-semibold text-highlighted">
        Structure of the data
      </h2>
      <p class="text-sm text-muted">
        The content of this download follows a published data structure. It describes every attribute, its data type
        and the code list that defines the allowed values.
      </p>
      <UButton
        v-for="structure in structures"
        :key="structure.id"
        :label="structure.title"
        :icon="conceptKinds.datastructure.icon"
        :to="`/catalogue/${structure.id}/structure`"
        color="neutral"
        variant="outline"
        class="max-w-full self-start"
      />
      <!-- Real I14Y datasets describe their structure themselves: it has its own sub-page of the dataset -->
      <UButton
        v-if="item.structure?.length"
        :label="`Data structure of the dataset (${item.structure.length} attributes)`"
        :icon="conceptKinds.datastructure.icon"
        :to="`/catalogue/${item.id}/structure`"
        color="neutral"
        variant="outline"
        class="max-w-full self-start"
      />
    </section>

    <template v-if="others.length" #aside>
      <h2 class="font-semibold text-highlighted">
        Other downloads of this entry
      </h2>
      <ul class="divide-y divide-default rounded-lg border border-default">
        <li v-for="other in others" :key="other.id">
          <ULink :to="`/catalogue/${item.id}/distributions/${other.id}`" class="flex items-center gap-3 p-3 hover:bg-elevated/50">
            <UIcon :name="resourceIcons.distribution" class="size-4 shrink-0 text-muted" />
            <UBadge :label="other.format" color="neutral" variant="outline" />
            <span class="min-w-0 truncate text-sm text-toned">{{ other.title }}</span>
          </ULink>
        </li>
      </ul>
    </template>
  </CatalogSubpage>
</template>
