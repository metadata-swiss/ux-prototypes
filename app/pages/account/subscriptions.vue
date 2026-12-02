<script setup lang="ts">
import { resourceIcons } from '~/data/vocabularies'
import { digestOptions } from '~/composables/useAccount'

// Subscriptions of the signed-in user (FR-22). Reference: context/sources/Layouts/my-ogd-datauser.html,
// panel "Subscriptions": entries, themes and saved searches, each with an active/paused switch, plus the
// e-mail digest. The prototype does not send e-mails; the setting shows what the platform would do.
useSeoMeta({ title: 'Subscriptions' })

const { getItem, getTheme, getSeries, getTypeIcon } = useCatalog()
const { subscriptions, toggleSubscription } = useFeedback()
const { settings, isPaused, setPaused } = useAccount()
const { saved: savedSearches } = useSavedSearches()
const toast = useToast()

const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})

interface Row {
  key: string
  kind: string
  icon: string
  label: string
  to: string
}

const rows = computed<Row[]>(() => {
  if (!isMounted.value) {
    return []
  }
  return subscriptions.value.flatMap<Row>((key) => {
    if (key.startsWith('item:')) {
      const item = getItem(key.slice(5))
      return item ? [{ key, kind: 'Entry', icon: getTypeIcon(item), label: item.title, to: `/catalogue/${item.id}` }] : []
    }
    if (key.startsWith('theme:')) {
      const theme = getTheme(key.slice(6))
      return theme ? [{ key, kind: 'Theme', icon: theme.icon, label: theme.label, to: `/search?theme=${theme.id}` }] : []
    }
    if (key.startsWith('series:')) {
      const entry = getSeries(key.slice(7))
      return entry ? [{ key, kind: 'Dataset series', icon: resourceIcons.series, label: entry.title, to: `/series/${entry.id}` }] : []
    }
    if (key.startsWith('search:')) {
      const search = savedSearches.value.find(entry => entry.id === key.slice(7))
      return search ? [{ key, kind: 'Saved search', icon: 'i-lucide-bookmark', label: search.label, to: `/search?${search.query}` }] : []
    }
    return []
  })
})

const unsubscribedSearches = computed(() => isMounted.value
  ? savedSearches.value.filter(entry => !subscriptions.value.includes(`search:${entry.id}`))
  : [])

function unsubscribe(row: Row) {
  toggleSubscription(row.key)
  setPaused(row.key, false)
  toast.add({ title: 'Subscription removed', description: row.label, icon: 'i-lucide-bell-off', color: 'neutral' })
}

function subscribeSearch(id: string, label: string) {
  toggleSubscription(`search:${id}`)
  toast.add({ title: 'Subscribed to new results', description: label, icon: 'i-lucide-bell', color: 'success' })
}
</script>

<template>
  <UDashboardPanel id="account-subscriptions">
    <template #header>
      <UDashboardNavbar title="Subscriptions">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-col gap-6">
        <div>
          <h1 class="text-xl font-semibold text-highlighted">
            Subscriptions
          </h1>
          <p class="mt-1 text-sm text-muted">
            Entries, themes and saved searches you follow. Pause a subscription to keep it without being notified.
          </p>
        </div>

        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              E-mail digest
            </h2>
          </template>
          <UFormField
            label="How often do you want to receive e-mails about your subscriptions?"
            description="Prototype: no e-mails are sent. Notifications appear under “Notifications”."
          >
            <URadioGroup
              v-model="settings.digest"
              :items="digestOptions"
              orientation="horizontal"
              class="mt-2"
            />
          </UFormField>
        </UCard>

        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              I follow ({{ rows.length }})
            </h2>
          </template>

          <ul v-if="rows.length" class="divide-y divide-default">
            <li v-for="row in rows" :key="row.key" class="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
              <div class="flex min-w-0 flex-1 items-start gap-2">
                <UIcon :name="row.icon" class="mt-0.5 size-4 shrink-0 text-muted" />
                <div class="min-w-0">
                  <ULink :to="row.to" class="font-medium text-toned hover:underline">
                    {{ row.label }}
                  </ULink>
                  <p class="text-xs text-muted">
                    {{ row.kind }}
                  </p>
                </div>
              </div>
              <div class="flex shrink-0 items-center gap-3">
                <USwitch
                  :model-value="!isPaused(row.key)"
                  :label="isPaused(row.key) ? 'Paused' : 'Active'"
                  @update:model-value="(value: boolean) => setPaused(row.key, !value)"
                />
                <UButton
                  label="Unsubscribe"
                  icon="i-lucide-bell-off"
                  color="neutral"
                  variant="ghost"
                  size="xs"
                  @click="unsubscribe(row)"
                />
              </div>
            </li>
          </ul>
          <UEmpty
            v-else-if="isMounted"
            icon="i-lucide-bell"
            title="No subscriptions yet"
            description="Use “Subscribe to changes” on a detail page or a dataset series, or follow a saved search below."
            variant="naked"
          />
        </UCard>

        <UCard v-if="unsubscribedSearches.length">
          <template #header>
            <h2 class="font-semibold text-highlighted">
              Saved searches you do not follow yet
            </h2>
          </template>
          <ul class="divide-y divide-default">
            <li v-for="entry in unsubscribedSearches" :key="entry.id" class="flex items-center justify-between gap-3 py-2">
              <ULink :to="`/search?${entry.query}`" class="min-w-0 truncate text-sm text-toned hover:underline">
                {{ entry.label }}
              </ULink>
              <UButton
                label="Notify me about new results"
                icon="i-lucide-bell-plus"
                color="neutral"
                variant="outline"
                size="xs"
                @click="subscribeSearch(entry.id, entry.label)"
              />
            </li>
          </ul>
        </UCard>
      </div>
    </template>
  </UDashboardPanel>
</template>
