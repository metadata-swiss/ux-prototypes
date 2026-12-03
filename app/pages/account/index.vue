<script setup lang="ts">
import { notificationCategories } from '~/data/account'
import { questions } from '~/data/questions'

// Account overview of every signed-in user (FR-30). Reference: context/sources/Layouts/my-ogd-datauser.html
// ("Welcome back", four metric tiles, "Needs my attention").
useSeoMeta({ title: 'My account' })

const { user, roleDefinition, canPublish, organization } = usePrototype()
const { getItem, hasBrokenLink } = useCatalog()
const { favourites, subscriptions, localQuestions } = useFeedback()
const { notifications, unreadCount, loadNotifications, isPaused } = useAccount()
const { saved: savedSearches } = useSavedSearches()

const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
  loadNotifications()
})

const firstName = computed(() => user.value?.firstName ?? '')

const myQuestions = computed(() => [
  ...questions.filter(question => question.authorName === firstName.value),
  ...(isMounted.value ? localQuestions.value : [])
])

const activeSubscriptions = computed(() => isMounted.value ? subscriptions.value.filter(key => !isPaused(key)) : [])

const stats = computed(() => [
  { label: 'Active subscriptions', value: activeSubscriptions.value.length, icon: 'i-lucide-bell', to: '/account/subscriptions' },
  { label: 'Favourites and saved searches', value: isMounted.value ? favourites.value.length + savedSearches.value.length : 0, icon: 'i-lucide-star', to: '/account/favourites' },
  { label: 'My questions', value: myQuestions.value.length, icon: 'i-lucide-message-square', to: '/account/feedback' },
  { label: 'Unread notifications', value: isMounted.value ? unreadCount.value : 0, icon: 'i-lucide-inbox', to: '/account/notifications' }
])

// "Needs my attention": answers to my questions, unread notifications, broken links in my favourites
const answered = computed(() => myQuestions.value.filter(question => question.status === 'answered'))
const unread = computed(() => isMounted.value ? notifications.value.filter(entry => !entry.read).slice(0, 5) : [])
const brokenFavourites = computed(() => isMounted.value
  ? favourites.value.map(id => getItem(id)).filter((item): item is NonNullable<typeof item> => Boolean(item && hasBrokenLink(item)))
  : [])
</script>

<template>
  <UDashboardPanel id="account">
    <template #header>
      <UDashboardNavbar title="My account">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-col gap-6">
        <div class="flex flex-wrap items-center gap-4">
          <UAvatar :src="assetPath(user?.avatar)" :alt="firstName" size="xl" />
          <div>
            <h1 class="text-xl font-semibold text-highlighted">
              Welcome back{{ firstName ? `, ${firstName}` : '' }}
            </h1>
            <p class="mt-1 text-sm text-muted">
              {{ roleDefinition.description }}{{ organization ? ` · ${organization.name}` : '' }}
            </p>
          </div>
          <UButton
            v-if="canPublish"
            label="Dashboard of my organisation"
            trailing-icon="i-lucide-arrow-right"
            to="/publish"
            color="neutral"
            variant="outline"
            class="ms-auto"
          />
        </div>

        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <UCard v-for="stat in stats" :key="stat.label">
            <ULink :to="stat.to" class="flex flex-col gap-1">
              <span class="flex items-center gap-1.5 text-sm text-muted">
                <UIcon :name="stat.icon" class="size-4 shrink-0" />
                {{ stat.label }}
              </span>
              <span class="text-2xl font-semibold text-highlighted">{{ formatNumber(stat.value) }}</span>
            </ULink>
          </UCard>
        </div>

        <h2 class="text-lg font-semibold text-highlighted">
          Needs my attention
        </h2>

        <UCard v-if="answered.length">
          <template #header>
            <h3 class="flex items-center gap-2 font-medium text-highlighted">
              <UIcon name="i-lucide-message-circle-reply" class="size-4 text-success" />
              Answers to my questions ({{ answered.length }})
            </h3>
          </template>
          <ul class="divide-y divide-default">
            <li v-for="question in answered" :key="question.id">
              <ULink :to="`/catalogue/${question.itemId}#questions`" class="flex flex-col gap-0.5 py-2 hover:bg-elevated/50">
                <span class="flex items-center gap-1.5 font-medium text-toned"><CatalogTypeIcon :id="question.itemId" />{{ getItem(question.itemId)?.title ?? question.itemId }}</span>
                <span class="text-sm text-muted">{{ question.answer?.text }}</span>
              </ULink>
            </li>
          </ul>
        </UCard>

        <UCard v-if="brokenFavourites.length">
          <template #header>
            <h3 class="flex items-center gap-2 font-medium text-highlighted">
              <UIcon name="i-lucide-circle-x" class="size-4 text-error" />
              Broken links in my favourites ({{ brokenFavourites.length }})
            </h3>
          </template>
          <ul class="divide-y divide-default">
            <li v-for="item in brokenFavourites" :key="item.id">
              <ULink :to="`/catalogue/${item.id}`" class="flex flex-col gap-0.5 py-2 hover:bg-elevated/50">
                <span class="flex items-center gap-1.5 font-medium text-toned"><CatalogTypeIcon :item="item" />{{ item.title }}</span>
                <span class="text-sm text-muted">At least one download does not work</span>
              </ULink>
            </li>
          </ul>
        </UCard>

        <UCard v-if="unread.length">
          <template #header>
            <div class="flex items-center justify-between gap-2">
              <h3 class="flex items-center gap-2 font-medium text-highlighted">
                <UIcon name="i-lucide-inbox" class="size-4 text-primary" />
                Unread notifications ({{ unreadCount }})
              </h3>
              <UButton
                label="All notifications"
                trailing-icon="i-lucide-arrow-right"
                to="/account/notifications"
                color="neutral"
                variant="ghost"
                size="xs"
              />
            </div>
          </template>
          <ul class="divide-y divide-default">
            <li v-for="entry in unread" :key="entry.id" class="flex flex-col gap-0.5 py-2">
              <span class="flex flex-wrap items-center gap-2">
                <UBadge
                  :label="notificationCategories[entry.category].label"
                  color="neutral"
                  variant="subtle"
                  size="sm"
                />
                <span class="font-medium text-toned">{{ entry.title }}</span>
                <span class="ms-auto text-xs text-muted">{{ formatDateTime(entry.createdAt) }}</span>
              </span>
              <span v-if="entry.body" class="text-sm text-muted">{{ entry.body }}</span>
            </li>
          </ul>
        </UCard>

        <UEmpty
          v-if="isMounted && !answered.length && !brokenFavourites.length && !unread.length"
          icon="i-lucide-circle-check"
          title="Nothing needs your attention"
          description="New answers, notifications and broken links in your favourites appear here."
          variant="naked"
          class="py-8"
        />
      </div>
    </template>
  </UDashboardPanel>
</template>
