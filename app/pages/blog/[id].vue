<script setup lang="ts">
import type { BreadcrumbItem } from '@nuxt/ui'

// One blog post. Drafts are not reachable publicly.
definePageMeta({ layout: 'portal' })

const route = useRoute()
const { getBlogPost, getTheme, getItem } = useCatalog()

const post = getBlogPost(String(route.params.id))
if (!post || post.status !== 'published') {
  throw createError({ statusCode: 404, statusMessage: 'Post not found' })
}

const relatedItems = computed(() => post.itemIds
  .map(id => getItem(id))
  .filter((item): item is NonNullable<typeof item> => Boolean(item)))

const breadcrumb = computed<BreadcrumbItem[]>(() => [
  { label: 'Blog', icon: 'i-lucide-newspaper', to: '/blog' },
  { label: post.title.length > 40 ? `${post.title.slice(0, 40)}…` : post.title }
])

useSeoMeta({ title: post.title, description: post.summary })
</script>

<template>
  <UContainer class="max-w-3xl pb-16">
    <UBreadcrumb :items="breadcrumb" class="pt-6" :ui="{ list: 'flex-wrap' }" />

    <UPageHeader
      :title="post.title"
      :description="post.summary"
      :ui="{ root: 'pt-4' }"
    >
      <template #headline>
        {{ post.authorName }} · {{ formatDate(post.published) }} · {{ post.readingMinutes }} min read
      </template>
    </UPageHeader>

    <div class="flex flex-col gap-4 pt-6">
      <p v-for="(paragraph, index) in post.paragraphs" :key="index" class="text-default leading-relaxed">
        {{ paragraph }}
      </p>
    </div>

    <div class="mt-8 flex flex-wrap gap-1.5">
      <UBadge
        v-for="themeId in post.themeIds"
        :key="themeId"
        :label="getTheme(themeId)?.label ?? themeId"
        color="neutral"
        variant="soft"
        size="sm"
      />
    </div>

    <section v-if="relatedItems.length" class="mt-10 flex flex-col gap-3">
      <h2 class="text-lg font-semibold text-highlighted">
        Entries mentioned in this post
      </h2>
      <ul class="divide-y divide-default rounded-lg border border-default">
        <li v-for="item in relatedItems" :key="item.id">
          <ULink
            :to="`/catalogue/${item.id}`"
            class="flex flex-col gap-0.5 p-3 hover:bg-elevated/50"
          >
            <span class="font-medium text-highlighted">{{ item.title }}</span>
            <span class="text-sm text-muted">{{ item.description.slice(0, 120) }}…</span>
          </ULink>
        </li>
      </ul>
    </section>

    <div class="mt-10 border-t border-default pt-6">
      <UButton
        label="All posts"
        icon="i-lucide-arrow-left"
        to="/blog"
        color="neutral"
        variant="outline"
      />
    </div>
  </UContainer>
</template>
