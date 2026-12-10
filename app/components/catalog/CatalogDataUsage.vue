<script setup lang="ts">
import type { CatalogItem } from '~/types/catalog'
import { licenses, licenseTerms, usageSummaries } from '~/data/vocabularies'

// Section "Data usage" (team review, 9 December 2026): may I use the data, and under which conditions? The terms of
// use as three conditions with icons, like the old opendata.swiss (non-commercial use, commercial use, naming the
// source). Replaces the box "Can I use this data?" of the right column (prototype B, FR-03, FR-11). It also holds
// the former box "About this entry": publisher and contact, quality and lifecycle (CatalogSystemInfo, team review).
const props = defineProps<{
  item: CatalogItem
}>()

const { getAccessGroup } = useCatalog()

const summary = computed(() => usageSummaries[getAccessGroup(props.item)])
const license = computed(() => licenses[props.item.license])
const terms = computed(() => licenseTerms[props.item.license])
const colorClasses = { success: 'text-success', warning: 'text-warning', neutral: 'text-muted' }
</script>

<template>
  <section id="data-usage" aria-labelledby="data-usage-title" class="flex scroll-mt-14 flex-col gap-4">
    <h2 id="data-usage-title" class="flex items-center gap-1 text-lg font-semibold text-highlighted">
      Data usage
      <CatalogTermHelp term="terms-of-use" />
    </h2>

    <div class="flex flex-col gap-4 rounded-lg border border-default p-4">
      <div class="flex gap-3">
        <UIcon
          :name="summary.icon!"
          class="mt-0.5 size-5 shrink-0"
          :class="colorClasses[(summary.color as keyof typeof colorClasses) ?? 'neutral'] ?? 'text-muted'"
        />
        <div>
          <p class="font-bold text-highlighted">
            {{ summary.label }}
          </p>
          <p class="text-sm text-muted">
            {{ summary.description }}
          </p>
        </div>
      </div>

      <USeparator />

      <div class="flex flex-col gap-3">
        <p class="text-sm text-toned">
          Terms of use: <span class="font-bold">{{ terms.code ?? license.label }}</span>
          <template v-if="terms.code">
            – {{ license.label }}
          </template>
        </p>
        <ul class="grid gap-3 sm:grid-cols-3">
          <li
            v-for="condition in terms.conditions"
            :key="condition.label"
            class="flex items-start gap-3 rounded-md bg-muted p-3 text-sm text-default"
          >
            <UIcon :name="condition.icon" class="mt-0.5 size-6 shrink-0" :class="colorClasses[condition.color]" />
            {{ condition.label }}
          </li>
        </ul>
      </div>

      <!-- APIs show their access conditions in "Use the API" -->
      <template v-if="item.accessNote && item.type !== 'dataservice'">
        <USeparator />
        <div class="text-sm">
          <p class="font-bold text-toned">
            Access
          </p>
          <p class="text-muted">
            {{ item.accessNote }}
          </p>
        </div>
      </template>

      <USeparator />
      <CatalogSystemInfo :item="item" />
    </div>
  </section>
</template>
