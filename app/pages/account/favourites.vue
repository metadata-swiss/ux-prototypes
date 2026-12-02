<script setup lang="ts">
// Favourites and saved searches of the signed-in user (FR-36, FR-42, permission matrix "Favourites").
// Reference: context/sources/Layouts/my-ogd-datauser.html and my-mds.html.
import type { FacetKey } from '~/composables/useCatalogSearch'
import { describeQuery } from '~/composables/useSavedSearches'

useSeoMeta({ title: 'Favourites' })

const { getItem } = useCatalog()
const { favourites, toggleFavourite } = useFeedback()
const { saved: savedSearches, remove: removeSavedSearch, rename: renameSavedSearch } = useSavedSearches()
const { filterLabel } = useCatalogSearch()
const toast = useToast()

// localStorage/server state is only known on the client
const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})

const favouriteItems = computed(() => favourites.value
  .map(id => getItem(id))
  .filter((item): item is NonNullable<typeof item> => Boolean(item)))

function removeFavourite(itemId: string) {
  toggleFavourite(itemId)
}

// --- saved searches (FR-42) ---------------------------------------------------------------------
const renameOpen = ref(false)
const renameTarget = ref<string>()
const renameLabel = ref('')

function openRename(id: string, current: string) {
  renameTarget.value = id
  renameLabel.value = current
  renameOpen.value = true
}

function confirmRename() {
  if (renameTarget.value) {
    renameSavedSearch(renameTarget.value, renameLabel.value)
    renameOpen.value = false
    toast.add({ title: 'Search renamed', icon: 'i-lucide-check', color: 'success' })
  }
}

function searchSummary(query: string) {
  return describeQuery(query, { facet: (key, value) => filterLabel(key as FacetKey, value), facetName: key => key })
}
</script>

<template>
  <UDashboardPanel id="account-favourites">
    <template #header>
      <UDashboardNavbar title="Favourites">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-col gap-6">
        <div>
          <h1 class="text-xl font-semibold text-highlighted">
            Favourites and saved searches
          </h1>
          <p class="mt-1 text-sm text-muted">
            Entries you saved and searches you want to run again. Subscriptions and notifications have their own pages.
          </p>
        </div>

        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              Favourites ({{ isMounted ? favouriteItems.length : 0 }})
            </h2>
          </template>

          <ul v-if="isMounted && favouriteItems.length" class="divide-y divide-default">
            <li v-for="item in favouriteItems" :key="item.id" class="flex items-center justify-between gap-3 py-2">
              <ULink :to="`/catalogue/${item.id}`" class="flex min-w-0 items-center gap-2 text-sm text-toned hover:underline">
                <CatalogTypeIcon :item="item" />
                <span class="truncate">{{ item.title }}</span>
              </ULink>
              <UButton
                label="Remove"
                icon="i-lucide-star-off"
                color="neutral"
                variant="ghost"
                size="xs"
                @click="removeFavourite(item.id)"
              />
            </li>
          </ul>
          <p v-else-if="isMounted" class="text-sm text-muted">
            No favourites yet. Use “Add to favourites” on a detail page.
          </p>
        </UCard>

        <UCard>
          <template #header>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 class="font-semibold text-highlighted">
                Saved searches ({{ isMounted ? savedSearches.length : 0 }})
              </h2>
              <UButton
                label="New search"
                icon="i-lucide-search"
                color="neutral"
                variant="outline"
                size="xs"
                to="/search"
              />
            </div>
          </template>

          <ul v-if="isMounted && savedSearches.length" class="divide-y divide-default">
            <li v-for="entry in savedSearches" :key="entry.id" class="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
              <div class="min-w-0">
                <ULink :to="`/search?${entry.query}`" class="font-medium text-toned hover:underline">
                  {{ entry.label }}
                </ULink>
                <p class="text-xs text-muted">
                  {{ searchSummary(entry.query) }} · {{ formatNumber(entry.resultCount) }} entries when saved
                </p>
              </div>
              <div class="flex shrink-0 gap-1">
                <UButton
                  label="Open"
                  icon="i-lucide-arrow-right"
                  color="neutral"
                  variant="ghost"
                  size="xs"
                  :to="`/search?${entry.query}`"
                />
                <UButton
                  label="Rename"
                  icon="i-lucide-pencil"
                  color="neutral"
                  variant="ghost"
                  size="xs"
                  @click="openRename(entry.id, entry.label)"
                />
                <UButton
                  label="Remove"
                  icon="i-lucide-trash-2"
                  color="neutral"
                  variant="ghost"
                  size="xs"
                  @click="removeSavedSearch(entry.id)"
                />
              </div>
            </li>
          </ul>
          <p v-else-if="isMounted" class="text-sm text-muted">
            No saved searches yet. Search for something and use the bookmark button next to the result count.
          </p>
        </UCard>
      </div>
    </template>
  </UDashboardPanel>

  <UModal v-model:open="renameOpen" title="Rename saved search">
    <template #body>
      <UFormField label="Name">
        <UInput v-model="renameLabel" class="w-full" @keyup.enter="confirmRename" />
      </UFormField>
    </template>
    <template #footer="{ close }">
      <div class="flex w-full justify-end gap-2">
        <UButton
          label="Cancel"
          color="neutral"
          variant="ghost"
          @click="close"
        />
        <UButton label="Save" icon="i-lucide-check" @click="confirmRename" />
      </div>
    </template>
  </UModal>
</template>
