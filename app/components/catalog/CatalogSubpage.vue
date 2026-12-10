<script setup lang="ts">
import type { BreadcrumbItem, ButtonProps } from '@nuxt/ui'
import type { CatalogItem } from '~/types/catalog'
import { resourceTypes } from '~/data/vocabularies'

// Frame of a sub-resource page ("embedded subpage", team workshop November 2026): a part of an entry – a download,
// the data structure, the codes, the mapping relations or a channel – gets its own page instead of a pop-up.
// The breadcrumb shows the whole path (Search › type › entry › part) and the arrow button left of the title ("Back to
// the entry") leads to the section the part came from. No headline above the title: it repeated the breadcrumb (project
// owner, 10 December 2026). Content in two thirds, a right column (slot "aside") as on the detail page.
const props = defineProps<{
  item: CatalogItem
  /** Title of the sub-resource */
  title: string
  description?: string
  /** Icon of the sub-resource type (resourceIcons or conceptKinds) */
  icon: string
  /** Section of the detail page to return to, e.g. "data-access" */
  backAnchor?: string
  /** Further buttons in the header, e.g. "Download" */
  links?: ButtonProps[]
}>()

const { getTypeIcon } = useCatalog()
const { localized } = useContentLanguage()

const entryTitle = computed(() => localized(props.item).title)
const resourceType = computed(() => getResourceType(props.item))
const type = computed(() => resourceTypes[resourceType.value])
const entryLink = computed(() => `/catalogue/${props.item.id}${props.backAnchor ? `#${props.backAnchor}` : ''}`)

const breadcrumb = computed<BreadcrumbItem[]>(() => [
  { label: 'Search', icon: 'i-lucide-search', to: '/search' },
  { label: type.value.labelPlural ?? type.value.label, icon: type.value.icon, to: `/search?type=${resourceType.value}` },
  // Full titles (project owner, 9 December 2026): CSS cuts them only when they do not fit the line
  { label: entryTitle.value, icon: getTypeIcon(props.item), to: `/catalogue/${props.item.id}` },
  { label: props.title, icon: props.icon }
])
</script>

<template>
  <UContainer class="pb-16">
    <UBreadcrumb :items="breadcrumb" class="pt-6" :ui="{ list: 'flex-wrap' }" />

    <!-- Arrow button left of the title to go one level up (project owner, 10 December 2026), outside the <h1> -->
    <div class="border-b border-default pt-4 pb-8">
      <!-- Only the title makes room for the arrow; description and links stay aligned with the page -->
      <div class="relative">
        <!-- z-10: the page header is positioned (relative) and would otherwise lie over the arrow and catch its clicks -->
        <div class="absolute top-0 left-0 z-10">
          <BackButton :to="entryLink" label="Back to the entry" />
        </div>
        <UPageHeader
          :title="title"
          :description="description"
          :links="links"
          :ui="{ root: 'border-b-0 py-0', title: 'ps-[2.375rem]' }"
        >
          <slot name="header" />
        </UPageHeader>
      </div>
    </div>

    <slot name="top" />

    <div class="grid grid-cols-1 gap-8 pt-8 lg:grid-cols-3">
      <div class="flex min-w-0 flex-col gap-8 lg:col-span-2">
        <slot />
      </div>
      <aside v-if="$slots.aside" class="flex min-w-0 flex-col gap-6">
        <slot name="aside" />
      </aside>
    </div>
  </UContainer>
</template>
