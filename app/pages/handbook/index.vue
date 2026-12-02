<script setup lang="ts">
// User manual: step-by-step help for data providers and data users.
// Based on the I14Y handbook and the FSO metadata guide (context/sources/Layouts/context/).
definePageMeta({ layout: 'portal' })

useSeoMeta({ title: 'User manual', description: 'How to find data, record entries and improve metadata quality.' })

const { handbookArticles, handbookSections } = useCatalog()

const sections = computed(() => handbookSections.map(section => ({
  ...section,
  articles: handbookArticles
    .filter(article => article.section === section.id)
    .sort((a, b) => a.order - b.order)
})))

const search = ref('')

const filtered = computed(() => {
  const term = search.value.trim().toLowerCase()
  if (!term) {
    return sections.value
  }
  return sections.value
    .map(section => ({
      ...section,
      articles: section.articles.filter(article =>
        article.title.toLowerCase().includes(term)
        || article.summary.toLowerCase().includes(term)
        || article.paragraphs.some(paragraph => paragraph.toLowerCase().includes(term))
      )
    }))
    .filter(section => section.articles.length)
})

const total = computed(() => handbookArticles.length)
</script>

<template>
  <UContainer class="pb-16">
    <UPageHeader
      title="User manual"
      description="How to find data, record entries and improve metadata quality – step by step."
    />

    <div class="flex flex-wrap items-center gap-3 py-6">
      <UInput
        v-model="search"
        icon="i-lucide-search"
        placeholder="Search the manual…"
        class="w-full sm:w-80"
        aria-label="Search the manual"
      />
      <span class="text-sm text-muted">
        {{ total }} articles in {{ sections.length }} sections
      </span>
    </div>

    <div v-if="filtered.length" class="flex flex-col gap-8">
      <section v-for="section in filtered" :key="section.id" class="flex flex-col gap-3">
        <h2 class="flex items-center gap-2 text-lg font-semibold text-highlighted">
          <UIcon :name="section.icon" class="size-5 text-primary" />
          {{ section.label }}
        </h2>

        <div class="grid gap-4 sm:grid-cols-2">
          <UPageCard
            v-for="article in section.articles"
            :key="article.id"
            :title="article.title"
            :description="article.summary"
            :to="`/handbook/${article.id}`"
            variant="outline"
          />
        </div>
      </section>
    </div>

    <UEmpty
      v-else
      icon="i-lucide-book-open"
      title="Nothing found"
      description="Try another word, e.g. “harvesting”, “quality” or “access”."
      variant="naked"
      class="py-16"
    />
  </UContainer>
</template>
