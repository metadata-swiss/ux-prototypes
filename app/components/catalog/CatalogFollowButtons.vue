<script setup lang="ts">
import type { CatalogItem } from '~/types/catalog'

// Subscribe to changes and add to favourites, in the header of the detail page next to "Share" (team review,
// 9 December 2026). Before, both were part of the box "Can I use this data?", which became the section "Data usage".
// Permission matrix of the UX brief: favourites need an account; anonymous visitors subscribe by e-mail.
const props = defineProps<{
  item: CatalogItem
}>()

const { toggleSubscription, isSubscribed, toggleFavourite, isFavourite } = useFeedback()
const { isSignedIn } = usePrototype()
const route = useRoute()
const toast = useToast()

// Permission matrix of the UX brief: favourites need an account; anonymous visitors can subscribe by e-mail
const favouriteSignIn = computed(() => ({ path: '/sign-in', query: { redirect: route.path, reason: 'favourite' } }))
const isEmailOpen = ref(false)
const email = ref('')
const emailValid = computed(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()))

function confirmEmailSubscription() {
  if (!emailValid.value) {
    return
  }
  isEmailOpen.value = false
  // The address is not stored (no personal data in the prototype); the subscription is kept for the session
  email.value = ''
  toggleSubscribe()
}

function onSubscribeClick() {
  if (!isSignedIn.value && !subscribed.value) {
    isEmailOpen.value = true
    return
  }
  toggleSubscribe()
}

// Subscribe to changes of this entry (FR-22)
const subscriptionKey = computed(() => `item:${props.item.id}`)
// localStorage is only available on the client, so the state is read after mounting
const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})
const subscribed = computed(() => isMounted.value && isSubscribed(subscriptionKey.value))
const favourite = computed(() => isMounted.value && isFavourite(props.item.id))

function toggleFavouriteEntry() {
  const wasFavourite = favourite.value
  toggleFavourite(props.item.id)
  toast.add({
    title: wasFavourite ? 'Removed from favourites' : 'Added to favourites',
    description: wasFavourite
      ? 'The entry is no longer in your favourites.'
      : 'You can find it under “Favourites” in your account.',
    icon: wasFavourite ? 'i-lucide-star-off' : 'i-lucide-star',
    color: wasFavourite ? 'neutral' : 'success'
  })
}

function toggleSubscribe() {
  const wasSubscribed = subscribed.value
  toggleSubscription(subscriptionKey.value)
  toast.add({
    title: wasSubscribed ? 'Subscription removed' : 'Subscribed to changes',
    description: wasSubscribed
      ? 'You will no longer be notified about changes of this entry.'
      : isSignedIn.value
        ? 'You will be notified when the metadata of this entry is updated or a new version is registered. See “Subscriptions” in your account.'
        : 'You will receive an e-mail when the metadata of this entry is updated. Every e-mail contains a link to unsubscribe.',
    icon: wasSubscribed ? 'i-lucide-bell-off' : 'i-lucide-bell',
    color: wasSubscribed ? 'neutral' : 'success'
  })
}
</script>

<template>
  <div class="contents">
    <UButton
      :label="subscribed ? 'Subscribed' : 'Subscribe to changes'"
      :icon="subscribed ? 'i-lucide-bell-ring' : 'i-lucide-bell'"
      :color="subscribed ? 'success' : 'neutral'"
      :variant="subscribed ? 'soft' : 'outline'"
      @click="onSubscribeClick"
    />
    <UButton
      v-if="isSignedIn"
      :label="favourite ? 'In favourites' : 'Add to favourites'"
      icon="i-lucide-star"
      :color="favourite ? 'warning' : 'neutral'"
      :variant="favourite ? 'soft' : 'outline'"
      @click="toggleFavouriteEntry"
    />
    <UButton
      v-else
      label="Add to favourites"
      icon="i-lucide-star"
      color="neutral"
      variant="outline"
      :to="favouriteSignIn"
    />

    <UModal
      v-model:open="isEmailOpen"
      title="Subscribe by e-mail"
      description="You are not signed in. We send you an e-mail when this entry changes."
    >
      <template #body>
        <form class="flex flex-col gap-3" @submit.prevent="confirmEmailSubscription">
          <UFormField label="E-mail address" required description="Prototype: the address is not stored.">
            <UInput
              v-model="email"
              type="email"
              autocomplete="email"
              placeholder="name@example.ch"
              class="w-full"
            />
          </UFormField>
          <p class="text-xs text-muted">
            With an account you can manage all subscriptions in one place and choose a daily or weekly digest.
            <ULink :to="favouriteSignIn" class="text-primary underline underline-offset-2 hover:decoration-2">Sign in</ULink>
          </p>
        </form>
      </template>
      <template #footer="{ close }">
        <div class="flex w-full justify-end gap-2">
          <UButton
            label="Cancel"
            color="neutral"
            variant="ghost"
            @click="close"
          />
          <UButton
            label="Subscribe"
            icon="i-lucide-bell"
            :disabled="!emailValid"
            @click="confirmEmailSubscription"
          />
        </div>
      </template>
    </UModal>
  </div>
</template>
