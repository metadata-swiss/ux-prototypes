<script setup lang="ts">
import { federalAuthorityGroups } from '~/data/federalAuthorities'

// Dark top bar of a federal website (Swiss federal design system "TopBar", CD Bund): "All Swiss federal authorities"
// opens a drawer with the Federal Council, the Federal Chancellery and the departments; on the right the catalogue
// view (metadata.swiss / opendata.swiss) and the languages. The bar stays dark, therefore fixed white text.
const open = ref(false)
const route = useRoute()
watch(() => route.fullPath, () => {
  open.value = false
})
</script>

<template>
  <div class="bg-swiss-slate-600 text-sm text-white">
    <UContainer class="flex h-10 items-center justify-between gap-3">
      <UButton
        color="neutral"
        variant="link"
        size="sm"
        :trailing-icon="open ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'"
        :aria-expanded="open"
        aria-controls="federal-authorities"
        class="-ms-2 rounded-none px-2 font-normal text-white hover:text-swiss-slate-100"
        @click="open = !open"
      >
        <span class="sm:hidden">All federal authorities</span>
        <span class="hidden sm:inline">All Swiss federal authorities</span>
      </UButton>
      <LanguageMenu />
    </UContainer>

    <div v-show="open" id="federal-authorities" class="border-t border-swiss-slate-500 bg-swiss-slate-700">
      <UContainer class="py-8">
        <div class="flex items-start justify-between gap-4">
          <p class="text-lg font-bold">
            All Swiss federal authorities
          </p>
          <UButton
            label="Close"
            trailing-icon="i-lucide-x"
            color="neutral"
            variant="link"
            size="sm"
            class="text-white hover:text-swiss-slate-100"
            @click="open = false"
          />
        </div>
        <div class="mt-6 grid gap-8 md:grid-cols-[1fr_2fr]">
          <section v-for="group in federalAuthorityGroups" :key="group.title" :aria-label="group.title">
            <p class="mb-3 text-swiss-slate-100">
              {{ group.title }}
            </p>
            <ul class="grid gap-x-8" :class="group.authorities.length > 3 ? 'md:grid-cols-2' : ''">
              <li v-for="authority in group.authorities" :key="authority.url">
                <ULink
                  raw
                  :to="authority.url"
                  external
                  target="_blank"
                  class="flex items-start justify-between gap-2 border-b border-swiss-slate-500 py-2.5 text-white transition-colors hover:text-swiss-slate-100"
                >
                  <span>{{ authority.abbreviation ? `${authority.name} ${authority.abbreviation}` : authority.name }}</span>
                  <UIcon name="i-lucide-external-link" class="mt-0.5 size-4 shrink-0" />
                </ULink>
              </li>
            </ul>
          </section>
        </div>
      </UContainer>
    </div>
  </div>
</template>
