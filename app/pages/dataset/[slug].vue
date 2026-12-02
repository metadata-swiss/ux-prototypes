<script setup lang="ts">
// Old opendata.swiss address without language: /dataset/<name> (FR-23)
definePageMeta({ layout: 'portal' })
useSeoMeta({ title: 'Old address' })

const route = useRoute()
</script>

<template>
  <CatalogLegacyRedirect :name="String(route.params.slug)" />
</template>
