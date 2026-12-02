<script setup lang="ts">
// Blog: news, background and announcements from the platform team.
// Part of the platform in the gap analysis (Showcases, Blog, Kommentare, Handbuch).
definePageMeta({ layout: 'portal' })

useSeoMeta({ title: 'Blog', description: 'News and background about metadata.swiss, opendata.swiss and I14Y.' })

const { blogPosts, getTheme } = useCatalog()

const published = computed(() => blogPosts
  .filter(post => post.status === 'published')
  .sort((a, b) => b.published.localeCompare(a.published)))

const selectedTheme = ref<string>('all')

const themeOptions = computed(() => {
  const ids = [...new Set(published.value.flatMap(post => post.themeIds))]
  return [
    { label: 'All themes', value: 'all' },
    ...ids.map(id => ({ label: getTheme(id)?.label ?? id, value: id }))
  ]
})

const visible = computed(() => selectedTheme.value === 'all'
  ? published.value
  : published.value.filter(post => post.themeIds.includes(selectedTheme.value)))

const [featured, ...rest] = published.value
</script>

<template>
  <UContainer class="pb-16">
    <UPageHeader
      title="Blog"
      description="News, background and announcements about metadata.swiss, opendata.swiss and I14Y."
    />

    <div class="flex flex-wrap items-center gap-3 py-6">
      <USelect
        v-model="selectedTheme"
        :items="themeOptions"
        icon="i-lucide-filter"
        class="w-56"
        aria-label="Filter by theme"
      />
      <span class="text-sm text-muted">
        {{ visible.length }} {{ visible.length === 1 ? 'post' : 'posts' }}
      </span>
    </div>

    <div v-if="visible.length" class="flex flex-col gap-6">
      <UPageCard
        v-if="featured && selectedTheme === 'all'"
        :title="featured.title"
        :description="featured.summary"
        :to="`/blog/${featured.id}`"
        variant="subtle"
        orientation="horizontal"
      >
        <template #header>
          <div class="flex flex-wrap items-center gap-2 text-sm">
            <UBadge
              label="Latest"
              color="primary"
              variant="subtle"
              size="sm"
            />
            <span class="text-muted">{{ featured.authorName }}</span>
            <span class="text-dimmed">· {{ formatDate(featured.published) }}</span>
            <span class="text-dimmed">· {{ featured.readingMinutes }} min read</span>
          </div>
        </template>
      </UPageCard>

      <div class="grid gap-6 sm:grid-cols-2">
        <UPageCard
          v-for="post in (selectedTheme === 'all' ? rest : visible)"
          :key="post.id"
          :title="post.title"
          :description="post.summary"
          :to="`/blog/${post.id}`"
          variant="outline"
        >
          <template #header>
            <div class="flex flex-wrap items-center gap-2 text-sm">
              <span class="text-muted">{{ post.authorName }}</span>
              <span class="text-dimmed">· {{ formatDate(post.published) }}</span>
              <span class="text-dimmed">· {{ post.readingMinutes }} min read</span>
            </div>
          </template>

          <template #footer>
            <div class="flex flex-wrap gap-1.5">
              <UBadge
                v-for="themeId in post.themeIds"
                :key="themeId"
                :label="getTheme(themeId)?.label ?? themeId"
                color="neutral"
                variant="soft"
                size="sm"
              />
            </div>
          </template>
        </UPageCard>
      </div>
    </div>

    <UEmpty
      v-else
      icon="i-lucide-newspaper"
      title="No posts with this theme"
      description="Choose another theme to see posts."
      variant="naked"
      class="py-16"
    />
  </UContainer>
</template>
