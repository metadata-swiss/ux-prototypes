<script setup lang="ts">
import { personaGroups, personas } from '~/data/personas'

// Selectable list of the personas, used in the left column and above the detail on small screens.
// A listbox gives search, keyboard navigation and avatars without a custom list implementation.
interface PersonaListItem {
  id?: string
  label: string
  description?: string
  avatar?: { src?: string, icon?: string, alt?: string }
  type?: 'label'
}

const model = defineModel<string>({ required: true })

const items = computed<PersonaListItem[][]>(() => Object.entries(personaGroups).map(([key, group]) => [
  { type: 'label' as const, label: group.label },
  ...personas
    .filter(persona => persona.group === key)
    .map(persona => ({
      id: persona.id,
      label: persona.name,
      description: `${persona.id} · ${persona.role}`,
      avatar: persona.avatar.src
        ? { src: assetPath(persona.avatar.src), alt: '' }
        : { icon: persona.avatar.icon, alt: '' }
    }))
]))
</script>

<template>
  <UListbox
    v-model="model"
    :items="items"
    value-key="id"
    :filter="{ placeholder: 'Search personas…', icon: 'i-lucide-search' }"
    :filter-fields="['label', 'description']"
    aria-label="Personas"
    :ui="{ content: 'max-h-none', item: 'items-center gap-2.5', itemLeadingAvatar: 'size-12' }"
  />
</template>
