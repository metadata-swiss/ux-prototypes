<script setup lang="ts">
import type { CatalogItem } from '~/types/catalog'

// The icon of an entry's type (code lists and standards: of their kind), placed in front of a link to the entry.
// Team workshop (November 2026): "use a dedicated icon for each resource type that is used whenever the resource is
// linked". Decorative: the type is also given in text nearby or by the title, so screen readers skip the icon.
const props = defineProps<{
  /** The entry, or … */
  item?: Pick<CatalogItem, 'type' | 'conceptKind'>
  /** … its id, when only the id is at hand (questions, notifications) */
  id?: string
}>()

const { getItem, getTypeIcon } = useCatalog()

const icon = computed(() => {
  const entry = props.item ?? (props.id ? getItem(props.id) : undefined)
  return entry ? getTypeIcon(entry) : undefined
})
</script>

<template>
  <UIcon
    v-if="icon"
    :name="icon"
    class="size-4 shrink-0 text-muted"
    aria-hidden="true"
  />
</template>
