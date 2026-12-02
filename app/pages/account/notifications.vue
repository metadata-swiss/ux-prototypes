<script setup lang="ts">
import type { TabsItem } from '@nuxt/ui'
import type { NotificationCategory } from '~/data/account'
import { notificationCategories } from '~/data/account'

// Notification log of the signed-in user (FR-22). Reference: context/sources/Layouts/my-ogd-datauser.html
// (tabs All / Subscriptions / Feedback / System) and my-mds.html (additional tab for organisation activity).
useSeoMeta({ title: 'Notifications' })

const { canPublish } = usePrototype()
const { notifications, unreadCount, loadNotifications, markRead } = useAccount()
const toast = useToast()

const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
  loadNotifications()
})

const filter = ref<'all' | NotificationCategory>('all')

const categories = computed<NotificationCategory[]>(() => canPublish.value
  ? ['subscription', 'feedback', 'organisation', 'system']
  : ['subscription', 'feedback', 'system'])

const tabs = computed<TabsItem[]>(() => [
  { label: 'All', value: 'all', badge: isMounted.value ? String(notifications.value.length) : undefined },
  ...categories.value.map(category => ({
    label: notificationCategories[category].label,
    value: category,
    icon: notificationCategories[category].icon
  }))
])

const visible = computed(() => isMounted.value
  ? notifications.value.filter(entry => filter.value === 'all' || entry.category === filter.value)
  : [])

async function markAllRead() {
  await markRead(visible.value.filter(entry => !entry.read).map(entry => entry.id))
  toast.add({ title: 'Marked as read', icon: 'i-lucide-check', color: 'success' })
}
</script>

<template>
  <UDashboardPanel id="account-notifications">
    <template #header>
      <UDashboardNavbar title="Notifications">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-col gap-6">
        <div class="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 class="text-xl font-semibold text-highlighted">
              Notifications
            </h1>
            <p class="mt-1 text-sm text-muted">
              {{ isMounted ? unreadCount : 0 }} unread. Notifications about subscriptions appear when an entry you follow changes.
            </p>
          </div>
          <div class="flex gap-2">
            <UButton
              label="Refresh"
              icon="i-lucide-refresh-cw"
              color="neutral"
              variant="ghost"
              size="sm"
              @click="loadNotifications"
            />
            <UButton
              label="Mark as read"
              icon="i-lucide-check-check"
              color="neutral"
              variant="outline"
              size="sm"
              :disabled="!visible.some(entry => !entry.read)"
              @click="markAllRead"
            />
          </div>
        </div>

        <UTabs
          v-model="filter"
          :items="tabs"
          :content="false"
          variant="link"
          class="overflow-x-auto"
        />

        <ul v-if="visible.length" class="flex flex-col gap-2">
          <li v-for="entry in visible" :key="entry.id">
            <UCard :ui="{ body: 'p-3 sm:p-4' }" :class="entry.read ? '' : 'ring-primary/50'">
              <div class="flex flex-col gap-1">
                <div class="flex flex-wrap items-center gap-2">
                  <UChip
                    v-if="!entry.read"
                    inset
                    standalone
                    color="primary"
                  />
                  <UIcon :name="notificationCategories[entry.category].icon" class="size-4 text-muted" />
                  <span class="font-medium text-highlighted">{{ entry.title }}</span>
                  <span class="ms-auto text-xs text-muted">{{ formatDateTime(entry.createdAt) }}</span>
                </div>
                <p v-if="entry.body" class="text-sm text-muted">
                  {{ entry.body }}
                </p>
                <div class="flex gap-3">
                  <ULink v-if="entry.itemId" :to="`/catalogue/${entry.itemId}`" class="text-sm text-primary underline underline-offset-2 hover:decoration-2">
                    Open the entry
                  </ULink>
                  <ULink v-else-if="entry.to" :to="entry.to" class="text-sm text-primary underline underline-offset-2 hover:decoration-2">
                    Open
                  </ULink>
                  <UButton
                    v-if="!entry.read"
                    label="Mark as read"
                    color="neutral"
                    variant="link"
                    size="xs"
                    class="p-0"
                    @click="markRead([entry.id])"
                  />
                </div>
              </div>
            </UCard>
          </li>
        </ul>
        <UEmpty
          v-else-if="isMounted"
          icon="i-lucide-inbox"
          title="No notifications"
          description="Subscribe to an entry or a theme to be notified about changes."
          variant="naked"
          class="py-8"
        />
      </div>
    </template>
  </UDashboardPanel>
</template>
