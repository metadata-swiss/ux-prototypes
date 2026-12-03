<script setup lang="ts">
import { en } from '@nuxt/ui/locale'

// Colour of the browser bar: the dark top bar of the design system (no dark mode, see nuxt.config.ts)
const color = '#2f4356'

useHead({
  meta: [
    { charset: 'utf-8' },
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    { key: 'theme-color', name: 'theme-color', content: color },
    // Prototype with fictional data: keep it out of search engines
    { name: 'robots', content: 'noindex, nofollow' }
  ],
  link: [
    // metadata.swiss logo (decision E14); the .ico is the fallback for older browsers
    { rel: 'icon', type: 'image/svg+xml', href: assetPath('/favicon.svg') },
    { rel: 'icon', href: assetPath('/favicon.ico'), sizes: '48x48' }
  ],
  htmlAttrs: {
    lang: 'en'
  },
  titleTemplate: title => title ? `${title} · metadata.swiss (prototype)` : 'metadata.swiss (prototype)'
})

// Share previews (USER-RESEARCH finding 1: most people arrive from search engines and shared links).
// Detail pages set their own title and description; the image and site name apply everywhere.
const origin = useRequestURL().origin
useSeoMeta({
  description: 'UX prototype for metadata.swiss with fictional data.',
  ogSiteName: 'metadata.swiss',
  ogType: 'website',
  ogImage: `${origin}${assetPath('/og-image.png')}`,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: 'metadata.swiss – Find and understand data from the Swiss administration',
  twitterCard: 'summary_large_image'
})
</script>

<template>
  <UApp :locale="en">
    <NuxtLoadingIndicator />

    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>

    <CatalogCommandPalette />
    <PrototypeFeedbackModal />
    <PrototypeResetModal />
  </UApp>
</template>
