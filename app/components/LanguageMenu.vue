<script setup lang="ts">
import type { ContentLanguage } from '~/composables/useContentLanguage'

// Language selection in the dark top bar, as "LanguageSwitcher" of the Swiss federal design system: a bare select
// with the short code ("DE") and a chevron; the list shows DE, FR, IT, RM and EN (RM disabled, as in the design
// system, because there is no Romansh version). It switches the language of the catalogue content – titles and
// descriptions of the entries where the publisher provides them (FR-29, decision E16). Menus and texts of the
// prototype stay English (decision E6).
const { language, setLanguage } = useContentLanguage()

const languages = [
  { label: 'Deutsch', value: 'de' },
  { label: 'Français', value: 'fr' },
  { label: 'Italiano', value: 'it' },
  { label: 'Rumantsch', value: 'rm', disabled: true },
  { label: 'English', value: 'en' }
]

const selected = computed({
  get: () => language.value,
  set: value => setLanguage(value as ContentLanguage)
})
</script>

<template>
  <!-- The bar always sits on the dark blue-grey of the design system, therefore fixed white text -->
  <USelect
    v-model="selected"
    :items="languages"
    variant="none"
    size="sm"
    aria-label="Language of the catalogue content"
    :content="{ align: 'end' }"
    :ui="{
      base: 'h-10 rounded-none px-2 font-bold text-white shadow-none hover:text-swiss-slate-100',
      trailingIcon: 'text-white',
      content: 'min-w-60 max-h-96'
    }"
  >
    <template #default="{ modelValue }">
      {{ String(modelValue).toUpperCase() }}
    </template>
    <template #content-top>
      <p class="border-b border-default px-3 py-2 text-xs text-muted">
        Titles and descriptions of the entries, where the publisher provides them. Menus stay in English (prototype).
      </p>
    </template>
  </USelect>
</template>
