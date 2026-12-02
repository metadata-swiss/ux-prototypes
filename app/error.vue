<script setup lang="ts">
import type { NuxtError } from '#app'
import { en } from '@nuxt/ui/locale'

const props = defineProps<{
  error: NuxtError
}>()

const isNotFound = computed(() => props.error.statusCode === 404)

useSeoMeta({
  title: isNotFound.value ? 'Page not found' : 'Error'
})

useHead({
  htmlAttrs: {
    lang: 'en'
  }
})
</script>

<template>
  <UApp :locale="en">
    <UError
      :error="{
        statusCode: error.statusCode,
        statusMessage: isNotFound ? 'Page not found' : 'Something went wrong',
        message: isNotFound ? 'This page does not exist in the prototype (or not yet).' : error.message
      }"
      :clear="{ label: 'Back to home' }"
    />
  </UApp>
</template>
