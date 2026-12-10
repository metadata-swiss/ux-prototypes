<script setup lang="ts">
import type { Showcase } from '~/types/catalog'
import { showcaseAuthorTypes, showcaseContentTypes } from '~/data/vocabularies'

// "About this showcase": author, publication, code, type, themes, keywords and the original record, as a section of
// the reading column of /showcases/<id> (before: a box in the right column; project owner, 9 December 2026).
const props = defineProps<{
  showcase: Showcase
}>()

const { getOrganization, getTheme } = useCatalog()
const organisation = computed(() => props.showcase.organizationId ? getOrganization(props.showcase.organizationId) : undefined)
const type = computed(() => showcaseContentTypes[props.showcase.contentType])
const themes = computed(() => props.showcase.themeIds.map(themeId => getTheme(themeId)).filter(entry => !!entry))
</script>

<template>
  <section id="about" aria-labelledby="about-title" class="flex scroll-mt-14 flex-col gap-3">
    <h2 id="about-title" class="text-xl font-bold text-highlighted">
      About this showcase
    </h2>
    <dl class="grid gap-x-6 gap-y-4 rounded-lg border border-default p-4 sm:grid-cols-2">
      <div>
        <dt class="text-sm font-medium text-toned">
          Author
        </dt>
        <dd class="text-muted">
          <ULink v-if="organisation" :to="`/organisations/${organisation.id}`" class="text-primary underline underline-offset-2 hover:decoration-2">
            {{ showcase.authorName }}
          </ULink>
          <template v-else>
            {{ showcase.authorName }}
          </template>
          ({{ showcaseAuthorTypes[showcase.authorType].label }})
        </dd>
      </div>
      <div>
        <dt class="text-sm font-medium text-toned">
          Published
        </dt>
        <dd class="text-muted">
          {{ formatDate(showcase.published) }}
        </dd>
      </div>
      <div v-if="showcase.githubAccount">
        <dt class="text-sm font-medium text-toned">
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
        <dt class="text-sm font-medium text-toned">
          Type of content
        </dt>
        <dd class="text-muted">
          {{ type?.label }}
        </dd>
      </div>
      <div v-if="themes.length">
        <dt class="text-sm font-medium text-toned">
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
      <div v-if="showcase.keywords.length">
        <dt class="text-sm font-medium text-toned">
          Keywords
        </dt>
        <dd class="mt-1 flex flex-wrap gap-1">
          <UBadge
            v-for="keyword in showcase.keywords"
            :key="keyword"
            :label="keyword"
            color="neutral"
            variant="outline"
            size="sm"
          />
        </dd>
      </div>
      <div v-if="showcase.source">
        <dt class="text-sm font-medium text-toned">
          Original record
        </dt>
        <dd>
          <ULink :to="showcase.source.url" target="_blank" class="inline-flex items-center gap-1 text-primary underline underline-offset-2 hover:decoration-2">
            {{ showcase.source.label }}
            <UIcon name="i-lucide-arrow-up-right" class="size-4" />
          </ULink>
        </dd>
      </div>
    </dl>
  </section>
</template>
