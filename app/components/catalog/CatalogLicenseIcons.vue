<script setup lang="ts">
import type { License } from '~/types/catalog'
import { licenses, licenseTerms } from '~/data/vocabularies'

// The terms of use as a row of icons (team review, 9 December 2026: "replace 'Open use' with specific icons", like
// the old opendata.swiss). Used in the hero of the detail page and on the page of each download; the section
// "Data usage" of the entry explains them in words. `to` is where the short name links to (default: that section).
const props = withDefaults(defineProps<{
  license: License
  to?: string
}>(), { to: '#data-usage' })

const terms = computed(() => licenseTerms[props.license])
const colorClasses = { success: 'text-success', warning: 'text-warning', neutral: 'text-muted' }
</script>

<template>
  <span class="inline-flex items-center gap-2">
    <span class="sr-only">Terms of use: {{ licenses[license].label }}</span>
    <UTooltip v-for="condition in terms.conditions" :key="condition.label" :text="condition.label">
      <span
        class="inline-flex size-7 items-center justify-center rounded-full bg-muted"
        tabindex="0"
        :aria-label="condition.label"
        role="img"
      >
        <UIcon :name="condition.icon" class="size-4" :class="colorClasses[condition.color]" />
      </span>
    </UTooltip>
    <NuxtLink v-if="terms.code" :to="to" class="text-primary underline underline-offset-2 hover:decoration-2">{{ terms.code }}</NuxtLink>
  </span>
</template>
