<script setup lang="ts">
// "Back to top" as in the Swiss federal design system (back-to-top-btn--outline): a red outlined square at the
// bottom right that appears once the page has been scrolled by more than one screen height.
const { y } = useWindowScroll()
const { height } = useWindowSize()
const visible = computed(() => y.value > height.value)

function toTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
  // Keyboard users continue at the start of the page
  document.querySelector<HTMLElement>('#main-content')?.focus({ preventScroll: true })
}
</script>

<template>
  <ClientOnly>
    <Transition
      enter-from-class="opacity-0 translate-y-2"
      leave-to-class="opacity-0 translate-y-2"
      enter-active-class="transition duration-200"
      leave-active-class="transition duration-200"
    >
      <UButton
        v-if="visible"
        icon="i-lucide-chevron-up"
        color="primary"
        variant="outline"
        aria-label="Back to top"
        class="fixed end-4 bottom-6 z-40 bg-default shadow-lg hover:bg-default hover:shadow-xl lg:end-6"
        @click="toTop"
      />
    </Transition>
  </ClientOnly>
</template>
