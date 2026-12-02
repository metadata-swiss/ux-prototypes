<script setup lang="ts">
import { personas } from '~/data/personas'

// Interactive persona overview: list on the left, the selected persona on the right.
// Content: context/PERSONAS.md (English working version of the project's persona documents).
definePageMeta({ layout: 'portal' })

useSeoMeta({
  title: 'Personas',
  description: 'The seven personas of metadata.swiss: goals, pain points and where they appear in the prototype.'
})

const route = useRoute()
const router = useRouter()

const selectedId = computed({
  get: () => {
    const value = typeof route.query.persona === 'string' ? route.query.persona.toUpperCase() : ''
    return personas.some(persona => persona.id === value) ? value : personas[0]!.id
  },
  set: (value: string) => {
    router.replace({ query: { ...route.query, persona: value } })
  }
})

const selected = computed(() => personas.find(persona => persona.id === selectedId.value) ?? personas[0]!)

const index = computed(() => personas.findIndex(persona => persona.id === selected.value.id))
const previous = computed(() => index.value > 0 ? personas[index.value - 1] : undefined)
const next = computed(() => index.value < personas.length - 1 ? personas[index.value + 1] : undefined)
</script>

<template>
  <UContainer class="pb-16">
    <UPageHeader
      title="Personas"
      description="Who uses metadata.swiss, what they want to achieve and where they get stuck. Seven personas from the project's persona documents – not empirically validated."
      :links="[
        { label: 'Scenario runner', icon: 'i-lucide-play', to: '/test-session/scenarios' },
        { label: 'About this prototype', icon: 'i-lucide-info', to: '/about' }
      ]"
    />

    <!-- Small screens: the list sits above the detail -->
    <div class="pt-6 lg:hidden">
      <PersonaList v-model="selectedId" />
    </div>

    <UPage class="pt-6 lg:pt-8" :ui="{ left: 'lg:col-span-3', center: 'lg:col-span-7' }">
      <template #left>
        <UPageAside>
          <p class="mb-2 px-2.5 text-xs font-semibold tracking-wide text-dimmed uppercase">
            {{ personas.length }} personas
          </p>
          <PersonaList v-model="selectedId" />
        </UPageAside>
      </template>

      <PersonaDetail :key="selected.id" :persona="selected" />

      <nav class="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-default pt-6" aria-label="Personas">
        <UButton
          v-if="previous"
          :label="`${previous.id} · ${previous.name}`"
          icon="i-lucide-arrow-left"
          color="neutral"
          variant="ghost"
          @click="selectedId = previous.id"
        />
        <span v-else />

        <UButton
          v-if="next"
          :label="`${next.id} · ${next.name}`"
          trailing-icon="i-lucide-arrow-right"
          color="neutral"
          variant="ghost"
          @click="selectedId = next.id"
        />
      </nav>
    </UPage>
  </UContainer>
</template>
