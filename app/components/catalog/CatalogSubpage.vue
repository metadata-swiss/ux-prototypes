<script setup lang="ts">
import type { BreadcrumbItem, ButtonProps } from '@nuxt/ui'
import type { CatalogItem } from '~/types/catalog'
import { itemTypes } from '~/data/vocabularies'

// Frame of a sub-resource page ("embedded subpage", team workshop November 2026): a part of an entry – a download,
// the data structure, the codes, the mapping relations or a channel – gets its own page instead of a pop-up.
// The breadcrumb shows the whole path (Search › type › entry › part), the headline names the kind of part and the
// entry it belongs to, and "Back to the entry" leads to the section the part came from. Content in two thirds,
// a right column (slot "aside") as on the detail page.
const props = defineProps<{
  item: CatalogItem
  /** Title of the sub-resource */
  title: string
  description?: string
  /** Icon of the sub-resource type (resourceIcons or conceptKinds) */
  icon: string
  /** Kind of the sub-resource, e.g. "Download", "Data structure" */
  kind: string
  /** Section of the detail page to return to, e.g. "data-access" */
  backAnchor?: string
  /** Further buttons in the header, before "Back to the entry" */
  links?: ButtonProps[]
}>()

const { getOrganization, getTypeLabel, getTypeIcon } = useCatalog()
const { localized } = useContentLanguage()

const entryTitle = computed(() => localized(props.item).title)
const publisher = computed(() => getOrganization(props.item.publisherId))
const type = computed(() => itemTypes[props.item.type])
const entryLink = computed(() => `/catalogue/${props.item.id}${props.backAnchor ? `#${props.backAnchor}` : ''}`)

function shorten(text: string, max = 40) {
  return text.length > max ? `${text.slice(0, max)}…` : text
}

const breadcrumb = computed<BreadcrumbItem[]>(() => [
  { label: 'Search', icon: 'i-lucide-search', to: '/search' },
  { label: type.value.labelPlural ?? type.value.label, icon: type.value.icon, to: `/search?type=${props.item.type}` },
  { label: shorten(entryTitle.value), icon: getTypeIcon(props.item), to: `/catalogue/${props.item.id}` },
  { label: shorten(props.title), icon: props.icon }
])

const headerLinks = computed<ButtonProps[]>(() => [
  ...(props.links ?? []),
  { label: 'Back to the entry', icon: 'i-lucide-arrow-left', to: entryLink.value, color: 'neutral', variant: 'outline' }
])
</script>

<template>
  <UContainer class="pb-16">
    <UBreadcrumb :items="breadcrumb" class="pt-6" :ui="{ list: 'flex-wrap' }" />

    <UPageHeader
      :title="title"
      :description="description"
      :links="headerLinks"
      :ui="{ root: 'pt-4' }"
    >
      <template #headline>
        <span class="inline-flex flex-wrap items-center gap-1">
          <UIcon :name="icon" class="size-4 shrink-0" />
          {{ kind }} · {{ getTypeLabel(item) }}
          <ULink :to="`/catalogue/${item.id}`" class="hover:underline">“{{ shorten(entryTitle, 60) }}”</ULink>
          <template v-if="publisher">
            · {{ publisher.name }}
          </template>
        </span>
      </template>

      <slot name="header" />
    </UPageHeader>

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
