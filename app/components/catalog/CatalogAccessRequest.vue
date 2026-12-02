<script setup lang="ts">
import type { CatalogItem } from '~/types/catalog'

// "How to get access" for restricted and non-public entries (prototype B, step 4, FR-03)
const props = defineProps<{
  item: CatalogItem
}>()

const { getAccessGroup } = useCatalog()

const isRestricted = computed(() => getAccessGroup(props.item) === 'restricted')

const steps = [
  'Describe what you need the data for and which part of it.',
  'The publisher checks your request. If it is approved, you conclude a data use agreement.',
  'You receive the data in a secure way.'
]

const mailto = computed(() => {
  const subject = encodeURIComponent(`${isRestricted.value ? 'Access request' : 'Question'}: ${props.item.title}`)
  const body = encodeURIComponent(isRestricted.value
    ? 'Organisation:\nPurpose of use:\nRequired variables and period:\n'
    : 'Organisation / administrative unit:\nTask for which the data is needed:\n')
  return `mailto:${props.item.contactPoint.email}?subject=${subject}&body=${body}`
})
</script>

<template>
  <section id="data-access" aria-labelledby="access-title" class="flex scroll-mt-14 flex-col gap-4">
    <h2 id="access-title" class="text-lg font-semibold text-highlighted">
      How to get access
    </h2>

    <div class="flex flex-col gap-4 rounded-lg border border-default p-4 text-sm">
      <template v-if="isRestricted">
        <p class="text-muted">
          There are no public downloads. {{ item.accessNote }}
        </p>
        <ol class="flex flex-col gap-3">
          <li v-for="(step, index) in steps" :key="step" class="flex items-start gap-3">
            <span class="flex size-6 shrink-0 items-center justify-center rounded-full bg-elevated text-xs font-semibold text-toned">
              {{ index + 1 }}
            </span>
            <span class="pt-0.5 text-default">{{ step }}</span>
          </li>
        </ol>
      </template>

      <p v-else class="text-muted">
        Only the description of this data is public. The data itself is available to authorised
        administrative units only, based on a legal basis. If you work in the administration and need it
        for your tasks, contact the publisher.
      </p>

      <div>
        <UButton
          :label="isRestricted ? 'Request access' : 'Contact the publisher'"
          icon="i-lucide-mail"
          :to="mailto"
          external
          :color="isRestricted ? 'primary' : 'neutral'"
          :variant="isRestricted ? 'solid' : 'outline'"
        />
        <p class="mt-2 text-xs text-dimmed">
          Opens your e-mail program with a prepared message to {{ item.contactPoint.name }}.
        </p>
      </div>
    </div>
  </section>
</template>
