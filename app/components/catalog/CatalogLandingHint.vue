<script setup lang="ts">
import { STORAGE_PREFIX } from '~/composables/usePrototype'

// For people who land on a detail page from a search engine (USER-RESEARCH finding 1: 60 % arrive via Google,
// 45 % of non-users do not know the portal; scenario 9). A short explanation of where they are and what else the
// catalogue offers. Shown after mounting only (the referrer is known in the browser only); tests can force it with
// ?from=search. Hidden for good with "Got it".
const route = useRoute()
const dismissed = useLocalStorage(`${STORAGE_PREFIX}landing-hint-dismissed`, false, { initOnMounted: true })

const SEARCH_ENGINES = /(^|\.)(google|bing|duckduckgo|ecosia|qwant|yahoo|search\.ch|startpage|brave)\./i

const fromSearchEngine = ref(false)
onMounted(() => {
  const referrer = document.referrer ? new URL(document.referrer).hostname : ''
  fromSearchEngine.value = route.query.from === 'search' || SEARCH_ENGINES.test(referrer)
})

const visible = computed(() => fromSearchEngine.value && !dismissed.value)
</script>

<template>
  <UAlert
    v-if="visible"
    class="mt-6"
    icon="i-lucide-compass"
    color="neutral"
    variant="subtle"
    title="Welcome to metadata.swiss"
    description="You are on one entry of the catalogue of the Swiss public administration. It describes datasets, APIs, code lists and public services of the Confederation, cantons and municipalities – the data itself stays with the publishers. Everything you need to use this entry is on this page."
    :actions="[
      { label: 'Find similar data', icon: 'i-lucide-search', to: '/search', color: 'neutral', variant: 'outline' },
      { label: 'What is metadata.swiss?', icon: 'i-lucide-book-open', to: '/handbook/hb-what-is-metadata-swiss', color: 'neutral', variant: 'ghost' },
      { label: 'Got it', color: 'neutral', variant: 'link', onClick: () => { dismissed = true } }
    ]"
  />
</template>
