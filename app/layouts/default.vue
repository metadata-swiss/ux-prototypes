<script setup lang="ts">
// Signed-in area (decision E1, changed on 20 November 2026): account of every signed-in user (/account), data
// providers (/publish) and catalogue quality (/quality). Same header, footer and look as the public part (Swiss
// federal design system); the navigation of the area is on the left of the content on large screens and in the menu
// of the header on small screens. Access is checked by app/middleware/role.global.ts (redirect to /sign-in).
// The pages keep their UDashboardPanel / UDashboardNavbar: without a dashboard group they render as a plain page
// (look adjusted in app.config.ts).
const { organization, roleDefinition } = usePrototype()
const { groups } = useAreaNavigation()
</script>

<template>
  <div>
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-default focus:px-4 focus:py-2 focus:text-highlighted focus:ring focus:ring-primary"
    >
      Skip to main content
    </a>

    <SiteHeader />

    <UMain id="main-content" tabindex="-1" class="focus:outline-none">
      <UContainer class="flex gap-12 pt-8 pb-16 lg:pt-10">
        <!-- Navigation of the area, as the side navigation of the design system: a red line marks the current page -->
        <aside class="hidden w-64 shrink-0 lg:block" aria-label="Navigation of my area">
          <div class="sticky top-4 flex flex-col gap-6">
            <div class="text-sm text-muted">
              <p class="font-bold text-highlighted">
                {{ organization?.name ?? 'My account' }}
              </p>
              <p>{{ roleDefinition.label }} · Prototype</p>
            </div>
            <nav v-for="group in groups" :key="group.label" :aria-label="group.label">
              <p class="mb-2 text-xs font-bold tracking-wide text-muted uppercase">
                {{ group.label }}
              </p>
              <UNavigationMenu
                :items="group.items"
                orientation="vertical"
                :ui="{
                  link: 'rounded-none border-s-[3px] border-transparent ps-3 py-2 text-base before:hidden data-active:border-primary data-active:text-highlighted hover:text-primary',
                  linkLeadingIcon: 'size-4'
                }"
              />
            </nav>
          </div>
        </aside>

        <div class="min-w-0 flex-1">
          <slot />
        </div>
      </UContainer>
    </UMain>

    <BackToTop />

    <SiteFooter />
  </div>
</template>
