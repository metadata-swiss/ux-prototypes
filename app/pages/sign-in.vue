<script setup lang="ts">
// Simulated sign-in (no real authentication): choose the role from whose perspective the
// prototype is shown. Reached via the role middleware with ?redirect=<requested page>.
definePageMeta({ layout: 'portal' })

useSeoMeta({ title: 'Sign in' })

const route = useRoute()
const { setRole, canAccess, role } = usePrototype()
const { getUser } = useCatalog()

const redirect = computed(() => {
  const value = route.query.redirect
  // Only paths inside the prototype ("//host" would be another website)
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : undefined
})

const signedInRoles = (Object.keys(prototypeRoles) as PrototypeRole[]).filter(key => key !== 'public')

const accounts = signedInRoles.map((key) => {
  const user = getUser(prototypeRoles[key].userId!)
  return {
    key,
    name: prototypeRoles[key].label,
    description: prototypeRoles[key].description,
    avatar: assetPath(user?.avatar)
  }
})

async function signIn(key: PrototypeRole) {
  await setRole(key, { navigate: false })
  // Go to the requested page if the chosen role may see it, otherwise to the role's start page
  await navigateTo(redirect.value && canAccess(redirect.value) ? redirect.value : prototypeRoles[key].home)
}

const reasons: Record<string, string> = {
  comment: 'Asking questions needs an account, so that the data provider can answer you and you are notified.',
  favourite: 'Favourites are kept in your account, so you find them again on every device.'
}

const hint = computed(() => {
  const reason = route.query.reason
  if (typeof reason === 'string' && reasons[reason]) {
    return reasons[reason]
  }
  if (redirect.value?.startsWith('/quality')) {
    return 'Catalogue quality is only available to the platform administrator of the FSO.'
  }
  if (redirect.value?.startsWith('/publish/harvesting') || redirect.value?.startsWith('/publish/proposals')) {
    return 'Harvesting and status proposals are managed by the coordinating data provider (local data steward) of an organisation.'
  }
  if (redirect.value?.startsWith('/publish')) {
    return 'The area for data providers is available after signing in with a data provider account.'
  }
  return 'Your account keeps favourites, subscriptions and your questions in one place.'
})
</script>

<template>
  <UContainer class="max-w-2xl pb-16">
    <UPageHeader
      title="Sign in"
      :description="redirect || route.query.reason ? hint : 'Sign in to keep favourites and subscriptions, ask questions, or describe and publish data of your organisation.'"
    />

    <UAlert
      class="mt-6"
      icon="i-lucide-flask-conical"
      color="neutral"
      variant="subtle"
      title="Prototype: there is no real sign-in"
      description="Choose whose perspective you want to see. You can switch at any time in the menu at the top right. In the real platform, anyone can register for a free account."
    />

    <div class="flex flex-col gap-4 py-8">
      <UPageCard
        v-for="account in accounts"
        :key="account.key"
        :title="account.name"
        :description="account.description"
        :highlight="role === account.key"
      >
        <template #leading>
          <UAvatar :src="account.avatar" :alt="account.name" size="xl" />
        </template>

        <template #footer>
          <UButton
            :label="`Sign in as ${account.name.split(' ')[0]}`"
            trailing-icon="i-lucide-arrow-right"
            @click="signIn(account.key)"
          />
        </template>
      </UPageCard>
    </div>

    <UButton
      label="Continue without signing in"
      to="/"
      color="neutral"
      variant="link"
      icon="i-lucide-arrow-left"
    />
  </UContainer>
</template>
