<script setup lang="ts">
import type { BreadcrumbItem } from '@nuxt/ui'

// One handbook article with its section navigation.
definePageMeta({ layout: 'portal' })

const route = useRoute()
const { getHandbookArticle, handbookArticles, handbookSections } = useCatalog()

const article = getHandbookArticle(String(route.params.id))
if (!article) {
  throw createError({ statusCode: 404, statusMessage: 'Article not found' })
}

const section = handbookSections.find(entry => entry.id === article.section)

const siblings = computed(() => handbookArticles
  .filter(entry => entry.section === article.section)
  .sort((a, b) => a.order - b.order))

const currentIndex = computed(() => siblings.value.findIndex(entry => entry.id === article.id))
const previous = computed(() => currentIndex.value > 0 ? siblings.value[currentIndex.value - 1] : undefined)
const next = computed(() => currentIndex.value >= 0 ? siblings.value[currentIndex.value + 1] : undefined)

const breadcrumb = computed<BreadcrumbItem[]>(() => [
  { label: 'User manual', icon: 'i-lucide-book-open', to: '/handbook' },
  ...(section ? [{ label: section.label }] : []),
  { label: article.title.length > 40 ? `${article.title.slice(0, 40)}…` : article.title }
])

useSeoMeta({ title: article.title, description: article.summary })
</script>

<template>
  <UContainer class="max-w-3xl pb-16">
    <UBreadcrumb :items="breadcrumb" class="pt-6" :ui="{ list: 'flex-wrap' }" />

    <UPageHeader
      :title="article.title"
      :description="article.summary"
      :ui="{ root: 'pt-4' }"
    >
      <template v-if="section" #headline>
        {{ section.label }}
      </template>
    </UPageHeader>

    <div class="flex flex-col gap-4 pt-6">
      <p v-for="(paragraph, index) in article.paragraphs" :key="index" class="text-default leading-relaxed">
        {{ paragraph }}
      </p>
    </div>

    <div v-if="article.links?.length" class="mt-8 flex flex-wrap gap-2">
      <UButton
        v-for="link in article.links"
        :key="link.to"
        :label="link.label"
        :to="link.to"
        :external="link.to.startsWith('/api/')"
        :target="link.to.startsWith('/api/') ? '_blank' : undefined"
        trailing-icon="i-lucide-arrow-right"
        color="neutral"
        variant="outline"
        size="sm"
      />
    </div>

    <div class="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-default pt-6">
      <UButton
        v-if="previous"
        :label="previous.title"
        :to="`/handbook/${previous.id}`"
        icon="i-lucide-arrow-left"
        color="neutral"
        variant="ghost"
        size="sm"
      />
      <span v-else />
      <UButton
        v-if="next"
        :label="next.title"
        :to="`/handbook/${next.id}`"
        trailing-icon="i-lucide-arrow-right"
        color="neutral"
        variant="ghost"
        size="sm"
      />
    </div>
  </UContainer>
</template>
