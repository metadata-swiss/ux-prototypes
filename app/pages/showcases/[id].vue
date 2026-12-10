<script setup lang="ts">
import type { BreadcrumbItem } from '@nuxt/ui'
import { showcaseContentTypes } from '~/data/vocabularies'
import { STORAGE_PREFIX } from '~/composables/usePrototype'

// Showcase detail page (FR-25). Reference: context/sources/Layouts/showcase/showcase-details-weg-der-vielfalt.html
// (team review, 9 December 2026, decision E21): hero with author, counts and pictures; use cases, technology and data,
// topics, access and terms of use, tips, demo video, datasets used, moderated comments, more by the same author.
// One scrolling page with a table of contents instead of tabs, like the catalogue detail pages (UX brief).
definePageMeta({ layout: 'portal' })

const route = useRoute()
const { getItem, getOrganization, getTypeLabel, getTypeIcon } = useCatalog()
const { published, findShowcase } = useShowcases()
const { isSignedIn } = usePrototype()
const { displayName } = useAccount()
const toast = useToast()

const id = String(route.params.id)
// Curated showcases are known on the server; submissions published in this browser only after mounting
const showcase = computed(() => findShowcase(id))
const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})
const notFound = computed(() => isMounted.value && !showcase.value)
if (!id.startsWith('sc-submitted-') && !findShowcase(id)) {
  throw createError({ statusCode: 404, statusMessage: 'Showcase not found' })
}

useSeoMeta({ title: () => showcase.value?.title ?? 'Showcase', description: () => showcase.value?.subtitle })

const type = computed(() => showcase.value ? showcaseContentTypes[showcase.value.contentType] : undefined)
const organisation = computed(() => showcase.value?.organizationId ? getOrganization(showcase.value.organizationId) : undefined)
// Datasets used: curated entries from the mock data, real records (ids "odsn-…") from the database (decision E9)
const { getItem: getDatabaseItem, toCatalogItem } = useCatalogueDatabase()
const missingIds = (findShowcase(id)?.itemIds ?? []).filter(itemId => !getItem(itemId))
const { data: databaseItems } = await useAsyncData(`showcase-items-${id}`, async () => {
  const rows = await Promise.all(missingIds.map(itemId => getDatabaseItem(itemId)))
  return rows.filter(row => !!row).map(row => toCatalogItem(row!))
}, { default: () => [] })
const items = computed(() => (showcase.value?.itemIds ?? [])
  .map(itemId => getItem(itemId) ?? databaseItems.value.find(item => item.id === itemId))
  .filter(item => !!item))
/** Without the database (static build) real records cannot be shown; the page links to the original record instead */
const unresolvedCount = computed(() => (showcase.value?.itemIds.length ?? 0) - items.value.length)
const moreByAuthor = computed(() => published.value.filter(entry => entry.id !== id && entry.authorName === showcase.value?.authorName).slice(0, 3))

// --- comments: moderated, need an account (permission matrix "Comment") --------------------------
interface LocalComment {
  showcaseId: string
  authorName: string
  date: string
  text: string
}
const localComments = useLocalStorage<LocalComment[]>(`${STORAGE_PREFIX}showcase-comments`, [])
const myComments = computed(() => isMounted.value ? localComments.value.filter(comment => comment.showcaseId === id) : [])
const commentText = ref('')

function sendComment() {
  const text = commentText.value.trim()
  if (!text) {
    return
  }
  localComments.value.push({ showcaseId: id, authorName: displayName.value, date: new Date().toISOString().slice(0, 10), text })
  commentText.value = ''
  toast.add({ title: 'Comment sent', description: 'The editorial team checks comments before they are shown to everyone.', icon: 'i-lucide-message-square', color: 'success' })
}

// Table of contents: only the sections the showcase has
const sections = computed(() => {
  const entry = showcase.value
  if (!entry) {
    return []
  }
  return [
    { id: 'overview', label: 'Overview', show: true },
    { id: 'about', label: 'About this showcase', show: true },
    { id: 'use-cases', label: 'Use cases', show: !!entry.useCases?.length },
    { id: 'technology', label: 'Technology and data', show: !!entry.technology?.length },
    { id: 'topics', label: 'Topics', show: !!entry.topics?.length },
    { id: 'access', label: 'Access and terms of use', show: !!entry.access?.length },
    { id: 'tips', label: 'Tips for use', show: !!entry.tips?.length },
    { id: 'video', label: 'Demo video', show: !!entry.video },
    { id: 'data', label: 'Data used', show: true },
    { id: 'comments', label: 'Comments', show: true }
  ].filter(section => section.show).map(({ id: sectionId, label }) => ({ id: sectionId, label }))
})

const breadcrumb = computed<BreadcrumbItem[]>(() => [
  { label: 'Showcases', icon: 'i-lucide-gallery-vertical-end', to: '/showcases' },
  { label: showcase.value?.title ?? id }
])
</script>

<template>
  <UContainer class="pb-16">
    <UBreadcrumb :items="breadcrumb" class="pt-6" :ui="{ list: 'flex-wrap' }" />

    <UEmpty
      v-if="notFound"
      icon="i-lucide-gallery-vertical-end"
      title="Showcase not found"
      description="This showcase does not exist or is not published."
      :actions="[{ label: 'All showcases', to: '/showcases' }]"
      class="py-16"
    />

    <template v-else-if="showcase && type">
      <!-- Hero (mockup): text on the left, pictures on the right; on small screens the picture comes first -->
      <div class="grid gap-8 pt-6 lg:grid-cols-2 lg:items-start">
        <div class="order-2 flex flex-col gap-4 lg:order-1">
          <!-- No badge row above the title (project owner, 10 December 2026): the type is in "About this showcase",
               "Real record" stands next to the date -->
          <!-- Arrow button one level up, as on the sub-pages of an entry (CatalogSubpage, project owner,
               10 December 2026) -->
          <div class="flex items-start gap-1">
            <BackButton to="/showcases" label="Back to all showcases" />
            <h1 class="min-w-0 text-3xl font-bold text-highlighted sm:text-4xl">
              {{ showcase.title }}
            </h1>
          </div>
          <p class="text-lg text-toned">
            {{ showcase.subtitle }}
          </p>
          <p class="flex items-center gap-2 text-muted">
            <UIcon name="i-lucide-user-round" class="size-4" />
            <ULink v-if="organisation" :to="`/organisations/${organisation.id}`" class="text-primary underline underline-offset-2 hover:decoration-2">
              {{ showcase.authorName }}
            </ULink>
            <span v-else>{{ showcase.authorName }}</span>
          </p>
          <div class="flex flex-wrap items-center gap-x-5 gap-y-2 text-muted">
            <span class="flex items-center gap-1.5"><UIcon name="i-lucide-eye" class="size-5" />{{ formatNumber(showcase.views) }} views</span>
            <span v-if="showcase.favourites" class="flex items-center gap-1.5"><UIcon name="i-lucide-star" class="size-5" />{{ formatNumber(showcase.favourites) }} favourites</span>
            <span class="flex items-center gap-1.5"><UIcon name="i-lucide-calendar" class="size-5" />{{ formatDate(showcase.published) }}</span>
            <UBadge
              v-if="showcase.source"
              label="Real record · opendata.swiss"
              icon="i-lucide-badge-check"
              color="info"
              variant="subtle"
            />
          </div>
          <div>
            <UButton
              label="View the showcase"
              trailing-icon="i-lucide-arrow-up-right"
              :to="showcase.url"
              target="_blank"
              external
            />
          </div>
        </div>

        <div class="order-1 flex flex-col gap-3 lg:order-2">
          <!-- Without a picture of its own: neutral sample picture (decorative) -->
          <img
            :src="assetPath(showcase.image?.src ?? SAMPLE_IMAGE)"
            :alt="showcase.image?.alt ?? ''"
            class="aspect-[2/1] w-full rounded-md bg-muted object-cover shadow-md"
          >
        </div>
      </div>

      <div class="grid gap-8 pt-10 lg:grid-cols-3">
        <div class="flex min-w-0 flex-col gap-10 lg:col-span-2">
          <section id="overview" aria-labelledby="overview-title" class="flex scroll-mt-14 flex-col gap-3">
            <h2 id="overview-title" class="text-xl font-bold text-highlighted">
              Overview
            </h2>
            <template v-if="showcase.description?.length">
              <p v-for="(paragraph, index) in showcase.description" :key="index" class="text-default">
                {{ paragraph }}
              </p>
            </template>
            <p v-else class="text-muted">
              {{ showcase.subtitle }}
            </p>
            <!-- Further pictures in the text; the hero shows only the cover picture (project owner, 9 December 2026) -->
            <figure v-for="picture in showcase.gallery" :key="picture.src" class="mt-2 flex flex-col gap-2">
              <img
                :src="assetPath(picture.src)"
                :alt="picture.alt"
                loading="lazy"
                class="w-full rounded-md bg-muted shadow-md"
              >
              <figcaption v-if="picture.caption" class="text-sm text-muted">
                {{ picture.caption }}
              </figcaption>
            </figure>
          </section>

          <!-- Former box of the right column, now a section of the reading column (project owner, 9 December 2026) -->
          <ShowcaseAbout :showcase="showcase" />

          <section
            v-if="showcase.useCases?.length"
            id="use-cases"
            aria-labelledby="use-cases-title"
            class="flex scroll-mt-14 flex-col gap-4"
          >
            <h2 id="use-cases-title" class="text-xl font-bold text-highlighted">
              Concrete use cases
            </h2>
            <div class="grid gap-4 sm:grid-cols-2">
              <UCard v-for="group in showcase.useCases" :key="group.group">
                <h3 class="font-bold text-highlighted">
                  {{ group.group }}
                </h3>
                <ul class="mt-3 flex flex-col gap-3">
                  <li v-for="useCase in group.items" :key="useCase.title" class="flex gap-2">
                    <UIcon name="i-lucide-check" class="mt-1 size-4 shrink-0 text-success" />
                    <span>
                      <span class="block font-bold text-toned">{{ useCase.title }}</span>
                      <span class="block text-sm text-muted">{{ useCase.text }}</span>
                    </span>
                  </li>
                </ul>
              </UCard>
            </div>
          </section>

          <section
            v-if="showcase.technology?.length"
            id="technology"
            aria-labelledby="technology-title"
            class="flex scroll-mt-14 flex-col gap-3"
          >
            <h2 id="technology-title" class="text-xl font-bold text-highlighted">
              Technology and data
            </h2>
            <ul class="flex list-disc flex-col gap-2 ps-5 text-default">
              <li v-for="(paragraph, index) in showcase.technology" :key="index">
                {{ paragraph }}
              </li>
            </ul>
          </section>

          <section
            v-if="showcase.topics?.length"
            id="topics"
            aria-labelledby="topics-title"
            class="flex scroll-mt-14 flex-col gap-3"
          >
            <h2 id="topics-title" class="text-xl font-bold text-highlighted">
              Topics
            </h2>
            <ul class="flex flex-wrap gap-2">
              <li v-for="topic in showcase.topics" :key="topic">
                <UBadge
                  :label="topic"
                  color="neutral"
                  variant="soft"
                />
              </li>
            </ul>
          </section>

          <section
            v-if="showcase.access?.length"
            id="access"
            aria-labelledby="access-title"
            class="flex scroll-mt-14 flex-col gap-3"
          >
            <h2 id="access-title" class="text-xl font-bold text-highlighted">
              Access and terms of use
            </h2>
            <p v-for="(paragraph, index) in showcase.access" :key="index" class="text-default">
              {{ paragraph }}
            </p>
          </section>

          <section
            v-if="showcase.tips?.length"
            id="tips"
            aria-labelledby="tips-title"
            class="flex scroll-mt-14 flex-col gap-3"
          >
            <h2 id="tips-title" class="text-xl font-bold text-highlighted">
              Tips for use
            </h2>
            <ul class="flex flex-col gap-2">
              <li v-for="(tip, index) in showcase.tips" :key="index" class="flex gap-2 text-default">
                <UIcon name="i-lucide-lightbulb" class="mt-1 size-4 shrink-0 text-muted" />
                {{ tip }}
              </li>
            </ul>
          </section>

          <section
            v-if="showcase.video"
            id="video"
            aria-labelledby="video-title"
            class="flex scroll-mt-14 flex-col gap-3"
          >
            <h2 id="video-title" class="text-xl font-bold text-highlighted">
              Demo video
            </h2>
            <!-- Native player: keyboard operable, no autoplay, no sound (WCAG 1.2.1: the caption describes the content) -->
            <figure class="flex flex-col gap-2">
              <video
                :poster="assetPath(showcase.video.poster)"
                controls
                preload="none"
                playsinline
                class="aspect-video w-full rounded-md bg-inverted shadow-md"
                :aria-label="`Demo video: ${showcase.title}`"
              >
                <source :src="assetPath(showcase.video.src)" :type="showcase.video.type ?? 'video/mp4'">
              </video>
              <figcaption class="text-sm text-muted">
                {{ showcase.video.caption }}
              </figcaption>
            </figure>
          </section>

          <section id="data" aria-labelledby="data-title" class="flex scroll-mt-14 flex-col gap-3">
            <h2 id="data-title" class="text-xl font-bold text-highlighted">
              Data used ({{ showcase.itemIds.length }})
            </h2>
            <ul v-if="items.length" class="divide-y divide-default rounded-lg border border-default">
              <li v-for="item in items" :key="item.id">
                <ULink :to="`/catalogue/${item.id}`" class="flex flex-col gap-1 p-3 hover:bg-elevated/50 sm:flex-row sm:items-center sm:gap-3">
                  <UIcon :name="getTypeIcon(item)" class="hidden size-5 shrink-0 text-muted sm:block" />
                  <span class="min-w-0 flex-1">
                    <span class="block font-medium text-highlighted">{{ item.title }}</span>
                    <span class="block text-sm text-muted">
                      {{ getTypeLabel(item) }} · {{ item.publisherName ?? getOrganization(item.publisherId)?.name }} · {{ [...new Set(item.distributions.map(d => d.format))].join(', ') || 'no files' }} · Updated {{ formatDate(item.modified) }}
                    </span>
                  </span>
                  <UIcon name="i-lucide-chevron-right" class="hidden size-4 shrink-0 text-dimmed sm:block" />
                </ULink>
              </li>
            </ul>
            <p v-if="unresolvedCount > 0" class="text-sm text-muted">
              {{ unresolvedCount === 1 ? 'One dataset is' : `${unresolvedCount} datasets are` }} not part of this version of the prototype.
              <ULink
                v-if="showcase.source"
                :to="showcase.source.url"
                target="_blank"
                class="text-primary underline underline-offset-2 hover:decoration-2"
              >
                See the original record
              </ULink>
            </p>
          </section>

          <section id="comments" aria-labelledby="comments-title" class="flex scroll-mt-14 flex-col gap-3">
            <h2 id="comments-title" class="text-lg font-semibold text-highlighted">
              Comments ({{ (showcase.comments?.length ?? 0) + myComments.length }})
            </h2>
            <ul class="flex flex-col gap-3">
              <li v-for="(comment, index) in showcase.comments" :key="index" class="rounded-lg border border-default p-4 text-sm">
                <p class="text-muted">
                  <span class="font-medium text-toned">{{ comment.authorName }}</span> · {{ formatDate(comment.date) }}
                </p>
                <p class="mt-1 text-default">
                  {{ comment.text }}
                </p>
                <div v-if="comment.reply" class="mt-3 border-s-2 border-primary/40 ps-3">
                  <p class="text-xs text-muted">
                    Reply from {{ showcase.authorName }}
                  </p>
                  <p class="mt-1 text-default">
                    {{ comment.reply }}
                  </p>
                </div>
              </li>
              <li v-for="(comment, index) in myComments" :key="`local-${index}`" class="rounded-lg border border-dashed border-default p-4 text-sm">
                <p class="flex flex-wrap items-center gap-2 text-muted">
                  <span class="font-medium text-toned">{{ comment.authorName }}</span> · {{ formatDate(comment.date) }}
                  <UBadge
                    label="Awaiting moderation"
                    color="neutral"
                    variant="subtle"
                    size="sm"
                  />
                </p>
                <p class="mt-1 text-default">
                  {{ comment.text }}
                </p>
              </li>
            </ul>

            <UCard v-if="isSignedIn">
              <UFormField label="Write a comment" :description="`Shown as “${displayName}”.`">
                <UTextarea
                  v-model="commentText"
                  :rows="3"
                  placeholder="What do you think of this showcase?"
                  class="w-full"
                />
              </UFormField>
              <div class="mt-3 flex justify-end">
                <UButton
                  label="Send comment"
                  icon="i-lucide-send"
                  :disabled="!commentText.trim()"
                  @click="sendComment"
                />
              </div>
            </UCard>
            <UButton
              v-else
              label="Sign in to comment"
              icon="i-lucide-log-in"
              color="neutral"
              variant="outline"
              :to="{ path: '/sign-in', query: { redirect: `/showcases/${id}#comments`, reason: 'comment' } }"
              class="self-start"
            />
          </section>
        </div>

        <!-- Right column: only the table of contents, which sticks while scrolling (like the entry pages) -->
        <aside>
          <div class="flex flex-col gap-8 lg:sticky lg:top-4">
            <PageToc :sections="sections" class="hidden lg:block" />
          </div>
        </aside>
      </div>

      <!-- Mockup: "More showcases by the same author" as a band below the page -->
      <section v-if="moreByAuthor.length" aria-labelledby="more-title" class="mt-16 flex flex-col gap-4">
        <h2 id="more-title" class="text-xl font-bold text-highlighted">
          More showcases by {{ showcase?.authorName }}
        </h2>
        <UPageGrid>
          <ShowcaseCard v-for="entry in moreByAuthor" :key="entry.id" :showcase="entry" />
        </UPageGrid>
      </section>
    </template>
  </UContainer>
</template>
