<script setup lang="ts">
import type { CatalogItem, RelationType } from '~/types/catalog'
import { accessRights, relationTypes, signals } from '~/data/vocabularies'
import { STORAGE_PREFIX } from '~/composables/usePrototype'

// Relationships to other entries, grouped by type (prototype B, step 3, FR-08).
// Prototype F: the same relationships as a graph. Both variants are switchable so that the tests can compare
// them (APPROACH.md, "variants instead of discussions"); the choice is kept in the browser.
const props = defineProps<{
  item: CatalogItem
}>()

const { getRelations, getOrganization, getTypeLabel, getTypeIcon } = useCatalog()
const { localized } = useContentLanguage()

const view = useLocalStorage<'list' | 'graph'>(`${STORAGE_PREFIX}relations-view`, 'list')
const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})
// The stored choice is only applied after mounting (server and client must render the same first)
const activeView = computed({
  get: () => isMounted.value ? view.value : 'list',
  set: (value: 'list' | 'graph') => {
    view.value = value
  }
})
const viewItems = [
  { label: 'List', value: 'list', icon: 'i-lucide-list' },
  { label: 'Graph', value: 'graph', icon: 'i-lucide-git-fork' }
]
const { published: publishedShowcases } = useShowcases()
const showcases = computed(() => publishedShowcases.value.filter(showcase => showcase.itemIds.includes(props.item.id)))

const ORDER: RelationType[] = ['replacedBy', 'usesConcept', 'servedBy', 'serves', 'usedBy', 'replaces', 'related']
const VISIBLE = 5

const groups = computed(() => {
  const relations = getRelations(props.item)
  return ORDER
    .map(type => ({
      type,
      ...relationTypes[type],
      items: relations.filter(relation => relation.type === type).map(relation => relation.item)
    }))
    .filter(group => group.items.length)
})

const expanded = ref<Partial<Record<RelationType, boolean>>>({})

/** External references of imported records (geocat.ch permalinks, legal bases …) */
const externalLinks = computed(() => props.item.externalLinks ?? [])

/** Host name of an external link, for the small hint on the right */
function hostOf(url: string) {
  try {
    return new URL(url).host
  } catch {
    return ''
  }
}
</script>

<template>
  <section
    v-if="groups.length || externalLinks.length"
    id="relations"
    aria-labelledby="relations-title"
    class="flex scroll-mt-14 flex-col gap-4"
  >
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 id="relations-title" class="flex items-center gap-1 text-lg font-semibold text-highlighted">
        Relationships
        <CatalogTermHelp term="relationships" />
      </h2>
      <UTabs
        v-if="groups.length"
        v-model="activeView"
        :items="viewItems"
        :content="false"
        size="xs"
        aria-label="Show relationships as"
      />
    </div>

    <CatalogRelationGraph v-if="activeView === 'graph' && groups.length" :item="item" :showcases="showcases" />

    <div v-if="externalLinks.length" class="flex flex-col gap-2">
      <div>
        <h3 class="flex items-center gap-1.5 font-medium text-toned">
          <UIcon name="i-lucide-external-link" class="size-4 shrink-0" />
          External references ({{ externalLinks.length }})
        </h3>
        <p class="text-sm text-muted">
          Links to other websites that describe this data, e.g. a geocat.ch permalink or a legal basis.
        </p>
      </div>

      <ul class="divide-y divide-default rounded-lg border border-default">
        <li v-for="link in externalLinks" :key="link.url">
          <ULink
            :to="link.url"
            target="_blank"
            external
            class="flex items-center gap-2 p-3 text-sm hover:bg-elevated/50"
          >
            <UIcon name="i-lucide-arrow-up-right" class="size-4 shrink-0 text-dimmed" />
            <span class="min-w-0 flex-1 truncate text-toned">{{ link.label }}</span>
            <span class="hidden shrink-0 text-xs text-dimmed sm:inline">{{ hostOf(link.url) }}</span>
          </ULink>
        </li>
      </ul>
    </div>

    <div v-for="group in (activeView === 'list' ? groups : [])" :key="group.type" class="flex flex-col gap-2">
      <div>
        <h3 class="flex items-center gap-1.5 font-medium" :class="group.color === 'warning' ? 'text-warning' : 'text-toned'">
          <UIcon :name="group.icon!" class="size-4 shrink-0" />
          {{ group.label }} ({{ group.items.length }})
        </h3>
        <p class="text-sm text-muted">
          {{ group.description }}
        </p>
      </div>

      <ul class="divide-y divide-default rounded-lg border border-default">
        <li v-for="related in (expanded[group.type] ? group.items : group.items.slice(0, VISIBLE))" :key="related.id">
          <ULink
            :to="`/catalogue/${related.id}`"
            class="flex flex-col gap-1 p-3 hover:bg-elevated/50 sm:flex-row sm:items-center sm:gap-3"
          >
            <span class="flex min-w-0 flex-1 items-start gap-2">
              <UIcon :name="getTypeIcon(related)" class="mt-0.5 size-4 shrink-0 text-muted" />
              <span class="min-w-0">
                <span class="block font-medium text-highlighted" :lang="localized(related).lang">{{ localized(related).title }}</span>
                <span class="block text-sm text-muted">
                  {{ getTypeLabel(related) }} · {{ getOrganization(related.publisherId)?.shortName }}
                </span>
              </span>
            </span>
            <UBadge
              v-if="related.isOpenData"
              :label="signals.openData.label"
              :color="signals.openData.color"
              variant="subtle"
              size="sm"
              class="ms-6 self-start sm:ms-0 sm:self-center"
            />
            <UBadge
              v-else
              :label="accessRights[related.accessRights].label"
              :color="accessRights[related.accessRights].color"
              variant="subtle"
              size="sm"
              class="ms-6 self-start sm:ms-0 sm:self-center"
            />
          </ULink>
        </li>
      </ul>

      <UButton
        v-if="group.items.length > VISIBLE"
        :label="expanded[group.type] ? 'Show fewer' : `Show all ${group.items.length}`"
        :trailing-icon="expanded[group.type] ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'"
        color="neutral"
        variant="link"
        size="sm"
        class="self-start px-0"
        @click="expanded[group.type] = !expanded[group.type]"
      />
    </div>
  </section>
</template>
