<script setup lang="ts">
import type { BreadcrumbItem } from '@nuxt/ui'
import { showcaseAuthorTypes, showcaseContentTypes } from '~/data/vocabularies'
import { STORAGE_PREFIX } from '~/composables/usePrototype'

// Showcase detail page (FR-25). Reference: context/sources/Layouts/showcase/showcase-details-weg-der-vielfalt.html:
// header with author and counts, description, datasets used, moderated comments, more by the same author.
// One scrolling page instead of tabs, like the catalogue detail pages (UX brief).
definePageMeta({ layout: 'portal' })

const route = useRoute()
const { getItem, getOrganization, getTheme, getTypeLabel, getTypeIcon } = useCatalog()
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
const items = computed(() => (showcase.value?.itemIds ?? []).map(itemId => getItem(itemId)).filter(item => !!item))
const themes = computed(() => (showcase.value?.themeIds ?? []).map(themeId => getTheme(themeId)).filter(entry => !!entry))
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
      <UPageHeader :title="showcase.title" :description="showcase.subtitle" :ui="{ root: 'pt-4' }">
        <template #headline>
          <span class="inline-flex items-center gap-1">
            <UIcon :name="type.icon!" class="size-4" />
            {{ type.label }}
          </span>
          <span class="mx-1">·</span>
          <ULink v-if="organisation" :to="`/organisations/${organisation.id}`" class="hover:underline">
            {{ showcase.authorName }}
          </ULink>
          <span v-else>{{ showcase.authorName }}</span>
        </template>

        <template #links>
          <UButton
            label="View the showcase"
            trailing-icon="i-lucide-arrow-up-right"
            :to="showcase.url"
            target="_blank"
            external
          />
        </template>

        <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
          <span class="flex items-center gap-1"><UIcon name="i-lucide-eye" class="size-4" />{{ formatNumber(showcase.views) }} views</span>
          <span v-if="showcase.favourites" class="flex items-center gap-1"><UIcon name="i-lucide-star" class="size-4" />{{ formatNumber(showcase.favourites) }} favourites</span>
          <span class="flex items-center gap-1"><UIcon name="i-lucide-calendar" class="size-4" />Published {{ formatDate(showcase.published) }}</span>
        </div>
      </UPageHeader>

      <div class="grid gap-8 pt-8 lg:grid-cols-3 lg:items-start">
        <div class="flex min-w-0 flex-col gap-10 lg:col-span-2">
          <section aria-labelledby="overview-title" class="flex flex-col gap-3">
            <h2 id="overview-title" class="text-lg font-semibold text-highlighted">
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
          </section>

          <section aria-labelledby="data-title" class="flex flex-col gap-3">
            <h2 id="data-title" class="text-lg font-semibold text-highlighted">
              Data used ({{ items.length }})
            </h2>
            <ul class="divide-y divide-default rounded-lg border border-default">
              <li v-for="item in items" :key="item.id">
                <ULink :to="`/catalogue/${item.id}`" class="flex flex-col gap-1 p-3 hover:bg-elevated/50 sm:flex-row sm:items-center sm:gap-3">
                  <UIcon :name="getTypeIcon(item)" class="hidden size-5 shrink-0 text-muted sm:block" />
                  <span class="min-w-0 flex-1">
                    <span class="block font-medium text-highlighted">{{ item.title }}</span>
                    <span class="block text-sm text-muted">
                      {{ getTypeLabel(item) }} · {{ [...new Set(item.distributions.map(d => d.format))].join(', ') || 'no files' }} · Updated {{ formatDate(item.modified) }}
                    </span>
                  </span>
                  <UIcon name="i-lucide-chevron-right" class="hidden size-4 shrink-0 text-dimmed sm:block" />
                </ULink>
              </li>
            </ul>
          </section>

          <section id="comments" aria-labelledby="comments-title" class="flex scroll-mt-24 flex-col gap-3">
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
              <UFormField label="Write a comment" :hint="`Shown as “${displayName}”`">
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

        <aside class="flex flex-col gap-6">
          <UCard>
            <dl class="flex flex-col gap-3 text-sm">
              <div>
                <dt class="font-medium text-toned">
                  Author
                </dt>
                <dd class="text-muted">
                  {{ showcase.authorName }} ({{ showcaseAuthorTypes[showcase.authorType].label }})
                </dd>
              </div>
              <div v-if="showcase.githubAccount">
                <dt class="font-medium text-toned">
                  Code
                </dt>
                <dd>
                  <ULink :to="`https://github.com/${showcase.githubAccount}`" target="_blank" class="inline-flex items-center gap-1 text-primary underline underline-offset-2 hover:decoration-2">
                    <UIcon name="i-simple-icons-github" class="size-4" />
                    {{ showcase.githubAccount }}
                  </ULink>
                </dd>
              </div>
              <div>
                <dt class="font-medium text-toned">
                  Type of content
                </dt>
                <dd class="text-muted">
                  {{ type?.label }}
                </dd>
              </div>
              <div v-if="themes.length">
                <dt class="font-medium text-toned">
                  Themes
                </dt>
                <dd class="mt-1 flex flex-wrap gap-1">
                  <UBadge
                    v-for="entry in themes"
                    :key="entry.id"
                    :label="entry.label"
                    color="neutral"
                    variant="soft"
                    size="sm"
                  />
                </dd>
              </div>
              <div v-if="showcase?.keywords.length">
                <dt class="font-medium text-toned">
                  Keywords
                </dt>
                <dd class="mt-1 flex flex-wrap gap-1">
                  <UBadge
                    v-for="keyword in showcase?.keywords"
                    :key="keyword"
                    :label="keyword"
                    color="neutral"
                    variant="outline"
                    size="sm"
                  />
                </dd>
              </div>
            </dl>
          </UCard>

          <div v-if="moreByAuthor.length" class="flex flex-col gap-3">
            <h2 class="font-semibold text-highlighted">
              More by {{ showcase?.authorName }}
            </h2>
            <ShowcaseCard v-for="entry in moreByAuthor" :key="entry.id" :showcase="entry" />
          </div>
        </aside>
      </div>
    </template>
  </UContainer>
</template>
