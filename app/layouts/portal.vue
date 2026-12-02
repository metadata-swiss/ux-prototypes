<script setup lang="ts">
// Public part of metadata.swiss (decision E1 in context/APPROACH.md): header, page, footer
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
      <slot />
    </UMain>

    <BackToTop />

    <SiteFooter />
  </div>
</template>
