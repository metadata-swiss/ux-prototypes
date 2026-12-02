<script setup lang="ts">
// Footer of every page (public part and signed-in area), after "FooterInformation" and "FooterNavigation" of the
// Swiss federal design system (decision E13)
const footerLinks = [
  { label: 'User manual', to: '/handbook' },
  { label: 'Showcases', to: '/showcases' },
  { label: 'Blog', to: '/blog' },
  { label: 'Toolbox', to: '/toolbox' },
  { label: 'Organisations', to: '/organisations' },
  { label: 'About this prototype', to: '/about' }
]
</script>

<template>
  <!-- Footer after "FooterInformation" and "FooterNavigation" of the design system. Like the top bar it keeps
       the design system's dark blue-grey, therefore fixed white text. -->
  <UFooter
    :ui="{
      root: 'bg-swiss-slate-700 text-white',
      top: 'bg-swiss-slate-600 py-12 lg:py-16',
      container: 'py-4 lg:py-3'
    }"
  >
    <template #top>
      <UContainer class="grid gap-12 lg:grid-cols-3 lg:gap-16">
        <div class="flex flex-col gap-3">
          <h2 class="text-xl font-bold xl:text-2xl">
            About metadata.swiss
          </h2>
          <p class="text-sm text-swiss-slate-100 xl:text-base">
            One catalogue for the metadata of the Swiss public administration: datasets, APIs, code lists and public services.
          </p>
          <p class="text-sm text-swiss-slate-100">
            Prototype · All data is fictional
          </p>
        </div>
        <div class="flex flex-col gap-3 lg:col-span-2">
          <h2 class="text-xl font-bold xl:text-2xl">
            Further information
          </h2>
          <ul class="grid sm:grid-cols-2 sm:gap-x-16">
            <li v-for="link in footerLinks" :key="link.to">
              <!-- raw: without the default link colours of Nuxt UI (dark text on hover, red when active). As in the
                   design system, the text stays white and only the background turns one step darker on hover. -->
              <ULink
                raw
                :to="link.to"
                class="flex items-center justify-between gap-2 border-b border-swiss-slate-300 px-2 py-4 text-white transition-colors hover:bg-swiss-slate-700 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
              >
                {{ link.label }}
                <UIcon name="i-lucide-arrow-right" class="size-5 shrink-0" />
              </ULink>
            </li>
          </ul>
        </div>
      </UContainer>
    </template>

    <template #left>
      <p class="text-xs text-swiss-slate-100 xl:text-sm">
        Prototype for usability tests · not an official website
      </p>
    </template>

    <template #right>
      <ULink raw to="/about" class="text-xs text-white underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white xl:text-sm">
        About this prototype
      </ULink>
    </template>
  </UFooter>
</template>
