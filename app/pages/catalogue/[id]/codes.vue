<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { CodeEntry } from '~/types/catalog'
import { conceptKinds, registrationStatuses } from '~/data/vocabularies'

// Sub-resource page "Codes" of a code list or nomenclature (team workshop, November 2026: code lists get an
// "embedded subpage" like the distribution). All codes the prototype knows, with a filter; the detail page keeps a
// short extract in its section "Codes". The prototype only has an extract of the codes (`codeSample`): the page
// says how many codes the list has in total.
definePageMeta({ layout: 'portal' })

const { getRelations, getTypeIcon } = useCatalog()
const { item } = await useSubresourceEntry('Code list not found')

if (!item.value.codeSample?.length || !['codelist', 'nomenclature'].includes(item.value.conceptKind ?? 'codelist')) {
  throw createError({ statusCode: 404, statusMessage: 'This entry has no codes' })
}

const kind = computed(() => conceptKinds[item.value.conceptKind ?? 'codelist'])
const codes = computed(() => item.value.codeSample ?? [])
const total = computed(() => item.value.codeCount ?? codes.value.length)
const status = computed(() => item.value.registrationStatus ? registrationStatuses[item.value.registrationStatus] : undefined)

useSeoMeta({ title: () => `Codes – ${item.value.title}` })

const filter = ref('')
const shown = computed(() => {
  const term = filter.value.trim().toLowerCase()
  return term ? codes.value.filter(entry => `${entry.code} ${entry.label}`.toLowerCase().includes(term)) : codes.value
})

const columns: TableColumn<CodeEntry>[] = [
  { accessorKey: 'code', header: 'Code', meta: { class: { td: 'font-mono' } } },
  { accessorKey: 'label', header: 'Label' }
]

/** APIs that deliver the current version of the list */
const apis = computed(() => getRelations(item.value).filter(relation => relation.type === 'servedBy').map(relation => relation.item))
/** Data structures and datasets that use the list */
const usedBy = computed(() => getRelations(item.value).filter(relation => relation.type === 'usedBy').map(relation => relation.item))
</script>

<template>
  <CatalogSubpage
    :item="item"
    :title="`Codes of ${item.title}`"
    :description="`The values of this ${kind.label.toLowerCase()}: a code and its label.`"
    :icon="kind.icon!"
    kind="Codes"
    back-anchor="content"
  >
    <section aria-labelledby="codes-title" class="flex flex-col gap-3">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <h2 id="codes-title" class="text-lg font-semibold text-highlighted">
          Codes
        </h2>
        <UInput
          v-model="filter"
          icon="i-lucide-list-filter"
          placeholder="Filter by code or label …"
          aria-label="Filter codes"
          class="w-full sm:w-64"
        />
      </div>
      <p class="text-sm text-muted" aria-live="polite">
        <template v-if="filter">
          {{ shown.length }} of {{ codes.length }} codes shown.
        </template>
        <template v-if="total > codes.length">
          The prototype shows an extract of {{ codes.length }} of {{ formatNumber(total) }} codes.
        </template>
      </p>
      <UTable
        v-if="shown.length"
        tabindex="0"
        role="region"
        aria-label="Codes"
        :data="shown"
        :columns="columns"
        class="rounded-lg border border-default"
      />
      <p v-else class="rounded-lg border border-dashed border-accented p-4 text-sm text-muted">
        No code matches “{{ filter }}”.
      </p>
    </section>

    <template #aside>
      <section aria-labelledby="codes-facts" class="flex flex-col gap-3 rounded-lg border border-default p-4 text-sm">
        <h2 id="codes-facts" class="font-semibold text-highlighted">
          In brief
        </h2>
        <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
          <dt class="text-muted">
            Kind
          </dt>
          <dd class="text-default">
            {{ kind.label }}
          </dd>
          <dt class="text-muted">
            Number of codes
          </dt>
          <dd class="text-default">
            {{ formatNumber(total) }}
          </dd>
          <template v-if="item.version">
            <dt class="text-muted">
              Version
            </dt>
            <dd class="text-default">
              {{ formatVersion(item.version) }}
            </dd>
          </template>
          <template v-if="status">
            <dt class="text-muted">
              Status
            </dt>
            <dd>
              <UBadge :label="status.label" :color="status.color" variant="subtle" />
            </dd>
          </template>
        </dl>
      </section>

      <section v-if="apis.length" aria-labelledby="codes-apis" class="flex flex-col gap-2 text-sm">
        <h2 id="codes-apis" class="font-semibold text-highlighted">
          Always use the current version
        </h2>
        <p class="text-muted">
          Applications can retrieve the list automatically through these APIs.
        </p>
        <UButton
          v-for="api in apis"
          :key="api.id"
          :label="api.title.split(':')[0]"
          :icon="getTypeIcon(api)"
          :to="`/catalogue/${api.id}`"
          color="neutral"
          variant="outline"
          size="sm"
          class="self-start"
        />
      </section>

      <section v-if="usedBy.length" aria-labelledby="codes-used-by" class="flex flex-col gap-2">
        <h2 id="codes-used-by" class="font-semibold text-highlighted">
          Used by ({{ usedBy.length }})
        </h2>
        <ul class="divide-y divide-default rounded-lg border border-default">
          <li v-for="entry in usedBy" :key="entry.id">
            <ULink :to="`/catalogue/${entry.id}`" class="flex items-start gap-2 p-3 text-sm text-toned hover:bg-elevated/50">
              <CatalogTypeIcon :item="entry" class="mt-0.5" />
              <span class="min-w-0">{{ entry.title }}</span>
            </ULink>
          </li>
        </ul>
      </section>
    </template>
  </CatalogSubpage>
</template>
