<script setup lang="ts">
// Old opendata.swiss address with language: /de/dataset/<name>, /fr/…, /it/…, /en/… (FR-23)
definePageMeta({
  layout: 'portal',
  validate: route => ['de', 'fr', 'it', 'en'].includes(String(route.params.lang))
})
useSeoMeta({ title: 'Old address' })

const route = useRoute()
</script>

<template>
  <CatalogLegacyRedirect :name="String(route.params.slug)" />
</template>
