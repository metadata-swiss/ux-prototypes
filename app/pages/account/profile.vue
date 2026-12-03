<script setup lang="ts">
import type { NotificationCategory } from '~/data/account'
import { notificationCategories } from '~/data/account'
import { userRoles } from '~/data/vocabularies'
import { STORAGE_PREFIX } from '~/composables/usePrototype'

// Profile and preferences of the signed-in user (FR-30). Reference: context/sources/Layouts/my-ogd-datauser.html
// (panel "My profile") and my-mds.html (additionally "Organisations and roles" and the API token).
// Prototype: nothing is sent anywhere; the values are kept in the browser.
useSeoMeta({ title: 'Profile' })

const { user, canPublish, organization } = usePrototype()
const { settings, displayName } = useAccount()
const toast = useToast()

const languageItems = [
  { value: 'en', label: 'English' },
  { value: 'de', label: 'Deutsch' },
  { value: 'fr', label: 'Français' },
  { value: 'it', label: 'Italiano' }
]
const pageSizes = [10, 20, 50]

const categories = computed<NotificationCategory[]>(() => canPublish.value
  ? ['subscription', 'feedback', 'organisation', 'system']
  : ['subscription', 'feedback', 'system'])

// Fictional API token for data providers (my-mds.html): random demo value, not a real credential
const token = useLocalStorage<string>(`${STORAGE_PREFIX}api-token`, '', { initOnMounted: true })
const tokenVisible = ref(false)

function regenerateToken() {
  token.value = `demo-${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 10)}`
  tokenVisible.value = true
  toast.add({ title: 'New token created', description: 'The previous token no longer works.', icon: 'i-lucide-key-round', color: 'success' })
}

const maskedToken = computed(() => token.value ? (tokenVisible.value ? token.value : `${token.value.slice(0, 5)}••••••••••••`) : '–')

function saved() {
  toast.add({ title: 'Profile saved', icon: 'i-lucide-check', color: 'success' })
}
</script>

<template>
  <UDashboardPanel id="account-profile">
    <template #header>
      <UDashboardNavbar title="Profile">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex max-w-3xl flex-col gap-6">
        <div>
          <h1 class="text-xl font-semibold text-highlighted">
            Profile and preferences
          </h1>
          <p class="mt-1 text-sm text-muted">
            Changes are saved automatically in this browser (prototype).
          </p>
        </div>

        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              Account
            </h2>
          </template>
          <div class="flex flex-col gap-4">
            <div class="flex items-center gap-3">
              <UAvatar :src="assetPath(user?.avatar)" :alt="user?.firstName" size="lg" />
              <div class="text-sm">
                <p class="font-medium text-highlighted">
                  {{ user ? formatUserName(user) : '' }}
                </p>
                <p class="text-muted">
                  {{ user?.email }} · {{ user ? userRoles[user.role].label : '' }}
                </p>
              </div>
            </div>
            <UFormField
              label="Name shown with your questions"
              :description="`Currently shown as “${displayName}”. Leave empty to use your first name.`"
            >
              <UInput
                v-model="settings.displayName"
                :placeholder="user?.firstName"
                class="w-full sm:w-80"
                @change="saved"
              />
            </UFormField>
            <div class="grid gap-4 sm:grid-cols-2">
              <UFormField label="Language of the interface" description="Prototype: the interface stays English.">
                <USelect v-model="settings.language" :items="languageItems" class="w-full" />
              </UFormField>
              <UFormField label="Results per page in the search">
                <USelect v-model="settings.resultsPerPage" :items="pageSizes" class="w-full" />
              </UFormField>
            </div>
          </div>
        </UCard>

        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              E-mail notifications
            </h2>
          </template>
          <div class="flex flex-col gap-3">
            <USwitch
              v-for="category in categories"
              :key="category"
              v-model="settings.email[category]"
              :label="notificationCategories[category].label"
            />
            <p class="text-xs text-muted">
              The frequency of the digest is set under “Subscriptions”.
            </p>
          </div>
        </UCard>

        <UCard v-if="canPublish && organization">
          <template #header>
            <h2 class="font-semibold text-highlighted">
              Organisations and roles
            </h2>
          </template>
          <dl class="grid gap-2 text-sm sm:grid-cols-[12rem_1fr]">
            <dt class="text-muted">
              Organisation
            </dt>
            <dd class="text-toned">
              <ULink :to="`/organisations/${organization.id}`" class="hover:underline">
                {{ organization.name }}
              </ULink>
            </dd>
            <dt class="text-muted">
              Role
            </dt>
            <dd class="text-toned">
              {{ user ? userRoles[user.role].label : '' }}
            </dd>
          </dl>
          <p class="mt-3 text-xs text-muted">
            Roles are assigned by the platform administration. See the permission matrix on
            <ULink to="/about#permissions" class="text-primary underline underline-offset-2 hover:decoration-2">About this prototype</ULink>.
          </p>
        </UCard>

        <UCard v-if="canPublish">
          <template #header>
            <h2 class="font-semibold text-highlighted">
              API token
            </h2>
          </template>
          <p class="text-sm text-muted">
            With a personal token, your own tools can create and update entries through the API, e.g. after an export from
            your specialist application.
          </p>
          <div class="mt-3 flex flex-wrap items-center gap-2">
            <code class="rounded-md bg-elevated px-2 py-1 text-sm text-toned">{{ maskedToken }}</code>
            <UButton
              v-if="token"
              :label="tokenVisible ? 'Hide' : 'Show'"
              :icon="tokenVisible ? 'i-lucide-eye-off' : 'i-lucide-eye'"
              color="neutral"
              variant="ghost"
              size="xs"
              @click="tokenVisible = !tokenVisible"
            />
            <UButton
              :label="token ? 'Create a new token' : 'Create a token'"
              icon="i-lucide-key-round"
              color="neutral"
              variant="outline"
              size="xs"
              @click="regenerateToken"
            />
          </div>
          <p class="mt-2 text-xs text-muted">
            Prototype: the token is a random demo value and does not give access to anything.
          </p>
        </UCard>
      </div>
    </template>
  </UDashboardPanel>
</template>
