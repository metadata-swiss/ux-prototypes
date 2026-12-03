<script setup lang="ts">
import type { Persona } from '~/types/catalog'
import { dataLiteracyLevels, personaGroups } from '~/data/personas'
import { scenarios } from '~/data/scenarios'
import { userRoles } from '~/data/vocabularies'

// Detail view of one persona: everything from context/PERSONAS.md, plus the scenarios that are
// written for this persona and a shortcut into the prototype with the matching simulated role.
const props = defineProps<{ persona: Persona }>()

const { setRole } = usePrototype()
const { getOrganization } = useCatalog()
const toast = useToast()

const group = computed(() => personaGroups[props.persona.group])
const literacy = computed(() => dataLiteracyLevels[props.persona.dataLiteracy.level])
const organization = computed(() => props.persona.mockAccount?.organizationId
  ? getOrganization(props.persona.mockAccount.organizationId)
  : undefined)

const personaScenarios = computed(() => scenarios.filter(scenario => scenario.personas.includes(props.persona.id)))

const painPointLabels = {
  technical: { label: 'Technical', icon: 'i-lucide-wrench' },
  organisational: { label: 'Organisational', icon: 'i-lucide-building-2' },
  cognitive: { label: 'Cognitive', icon: 'i-lucide-brain' },
  emotional: { label: 'Emotional', icon: 'i-lucide-heart-crack' }
} as const

const painPointItems = computed(() => props.persona.painPoints.map(entry => ({
  label: painPointLabels[entry.category].label,
  icon: painPointLabels[entry.category].icon,
  value: entry.category,
  items: entry.items
})))

const flowItems = computed(() => props.persona.dataUse.flow.map((step, index) => ({
  value: index,
  title: step
})))

/** Signs in with the simulated role of the persona and opens its first prototype page */
async function openPrototype() {
  const role = props.persona.prototypeRole
  if (!role || role === 'public') {
    return
  }
  await setRole(role, { navigate: false })
  toast.add({
    title: `Signed in as ${props.persona.name}`,
    description: 'The prototype now shows the pages and rights of this persona.',
    icon: 'i-lucide-user-check',
    color: 'success'
  })
  await navigateTo(props.persona.prototype.pages[0]?.to ?? '/')
}
</script>

<template>
  <article class="flex flex-col gap-8">
    <!-- Identity -->
    <header class="flex flex-col gap-4 sm:flex-row sm:items-start">
      <UAvatar
        :src="assetPath(persona.avatar.src)"
        :icon="persona.avatar.icon"
        :alt="persona.avatar.alt"
        size="3xl"
        class="size-24 shrink-0"
        :ui="{ icon: 'size-12' }"
      />
      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-2">
          <UBadge
            :label="persona.id"
            color="neutral"
            variant="subtle"
            size="sm"
          />
          <UBadge
            :label="group.label"
            :icon="group.icon"
            color="primary"
            variant="subtle"
            size="sm"
          />
          <UBadge
            :label="`Data literacy: ${persona.dataLiteracy.label}`"
            :icon="literacy.icon"
            color="neutral"
            variant="outline"
            size="sm"
          />
        </div>

        <h2 class="mt-2 text-2xl font-bold text-highlighted">
          {{ persona.name }}
        </h2>
        <p class="text-toned">
          {{ persona.role }}<template v-if="persona.roleNote">
            <span class="text-muted"> ({{ persona.roleNote }})</span>
          </template>
        </p>
        <p class="mt-2 text-muted">
          {{ persona.tagline }}
        </p>

        <div class="mt-4 flex flex-wrap gap-2">
          <UButton
            v-if="persona.prototypeRole && persona.prototypeRole !== 'public'"
            :label="`Open the prototype as ${persona.name}`"
            icon="i-lucide-play"
            size="sm"
            @click="openPrototype"
          />
          <UButton
            v-for="page in persona.prototype.pages"
            :key="page.to"
            :label="page.label"
            :icon="page.icon"
            :to="page.to"
            color="neutral"
            variant="outline"
            size="sm"
          />
        </div>
      </div>
    </header>

    <UAlert
      v-if="persona.note"
      icon="i-lucide-info"
      color="info"
      variant="subtle"
      :title="`${persona.name} is not a person`"
      :description="persona.note"
    />

    <!-- What they say -->
    <section aria-labelledby="persona-quotes">
      <h3 id="persona-quotes" class="mb-3 flex items-center gap-2 text-lg font-semibold text-highlighted">
        <UIcon name="i-lucide-quote" class="size-5 text-primary" />
        What {{ persona.pronoun === 'it' ? 'it' : persona.pronoun }} says
      </h3>
      <div class="flex flex-col gap-3">
        <blockquote
          v-for="quote in persona.quotes"
          :key="quote"
          class="rounded-lg border-s-2 border-primary bg-elevated/40 px-4 py-3 text-toned italic"
        >
          “{{ quote }}”
        </blockquote>
      </div>
    </section>

    <!-- At a glance -->
    <section aria-labelledby="persona-facts">
      <h3 id="persona-facts" class="mb-3 flex items-center gap-2 text-lg font-semibold text-highlighted">
        <UIcon name="i-lucide-id-card" class="size-5 text-primary" />
        At a glance
      </h3>
      <UCard :ui="{ body: 'p-4 sm:p-6' }">
        <dl class="grid grid-cols-1 gap-x-6 gap-y-4 text-sm sm:grid-cols-[minmax(9rem,auto)_1fr]">
          <dt class="font-medium text-toned">
            Job titles
          </dt>
          <dd class="text-muted">
            <ul class="flex flex-col gap-1">
              <li v-for="title in persona.jobTitles" :key="title">
                {{ title }}
              </li>
            </ul>
          </dd>

          <dt class="font-medium text-toned">
            Organisational context
          </dt>
          <dd class="text-muted">
            {{ persona.organisationalContext }}
          </dd>

          <dt class="font-medium text-toned">
            Data literacy
          </dt>
          <dd class="text-muted">
            <span class="flex items-center gap-1.5 font-medium text-default">
              <UIcon :name="literacy.icon" class="size-4 shrink-0" />
              {{ persona.dataLiteracy.label }}
            </span>
            <span class="mt-0.5 block">{{ literacy.description }}</span>
          </dd>

          <template v-if="persona.yearsInOrganisation">
            <dt class="font-medium text-toned">
              Years in the organisation
            </dt>
            <dd class="text-muted">
              {{ persona.yearsInOrganisation }}
            </dd>
          </template>

          <dt class="font-medium text-toned">
            Platform access
          </dt>
          <dd class="text-muted">
            {{ persona.platformAccess }}
          </dd>

          <dt class="font-medium text-toned">
            Interaction frequency
          </dt>
          <dd class="text-muted">
            {{ persona.interactionFrequency }}
          </dd>

          <template v-if="persona.mockAccount">
            <dt class="font-medium text-toned">
              Mock account
            </dt>
            <dd class="text-muted">
              <span class="font-mono text-xs">{{ persona.mockAccount.id }}</span>
              · {{ userRoles[persona.mockAccount.role].label }}
              <template v-if="organization">
                · {{ organization.name }}
              </template>
            </dd>
          </template>

          <template v-if="persona.prototypeRole">
            <dt class="font-medium text-toned">
              Simulated role
            </dt>
            <dd class="text-muted">
              {{ prototypeRoles[persona.prototypeRole].label }} – {{ prototypeRoles[persona.prototypeRole].description }}
            </dd>
          </template>

          <template v-if="persona.device">
            <dt class="font-medium text-toned">
              Device
            </dt>
            <dd class="text-muted">
              {{ persona.device }}
            </dd>
          </template>
        </dl>
      </UCard>
    </section>

    <!-- Goals -->
    <section aria-labelledby="persona-goals">
      <h3 id="persona-goals" class="mb-3 flex items-center gap-2 text-lg font-semibold text-highlighted">
        <UIcon name="i-lucide-target" class="size-5 text-primary" />
        Goals and tasks
      </h3>
      <div class="grid gap-4 md:grid-cols-3">
        <UCard
          v-for="block in [
            { key: 'business', label: 'Business goals', icon: 'i-lucide-briefcase', items: persona.goals.business },
            { key: 'personal', label: 'Personal goals', icon: 'i-lucide-user-round', items: persona.goals.personal },
            { key: 'jobsToBeDone', label: 'Jobs to be done', icon: 'i-lucide-list-checks', items: persona.goals.jobsToBeDone }
          ]"
          :key="block.key"
          :ui="{ body: 'p-4 sm:p-5' }"
        >
          <template #header>
            <h4 class="flex items-center gap-2 text-sm font-semibold text-highlighted">
              <UIcon :name="block.icon" class="size-4 text-muted" />
              {{ block.label }}
            </h4>
          </template>
          <ul v-if="block.items.length" class="flex flex-col gap-2 text-sm text-toned">
            <li v-for="item in block.items" :key="item" class="flex gap-2">
              <UIcon name="i-lucide-circle-check" class="mt-0.5 size-4 shrink-0 text-success" />
              <span>{{ item }}</span>
            </li>
          </ul>
          <p v-else class="text-sm text-muted">
            Not described in the source.
          </p>
        </UCard>
      </div>
    </section>

    <!-- Use and handling of data -->
    <section aria-labelledby="persona-data">
      <h3 id="persona-data" class="mb-3 flex items-center gap-2 text-lg font-semibold text-highlighted">
        <UIcon name="i-lucide-database" class="size-5 text-primary" />
        Use and handling of data
      </h3>
      <div class="grid gap-4 lg:grid-cols-2">
        <UCard :ui="{ body: 'p-4 sm:p-5' }">
          <p class="text-sm text-toned">
            {{ persona.dataUse.summary }}
          </p>

          <h4 class="mt-5 mb-2 text-sm font-semibold text-highlighted">
            Tools and functions
          </h4>
          <ul class="flex flex-wrap gap-1.5">
            <li v-for="tool in persona.dataUse.tools" :key="tool">
              <UBadge
                :label="tool"
                color="neutral"
                variant="subtle"
                size="sm"
                class="whitespace-normal text-start"
              />
            </li>
          </ul>
        </UCard>

        <UCard :ui="{ body: 'p-4 sm:p-5' }">
          <h4 class="mb-3 text-sm font-semibold text-highlighted">
            Typical flow
          </h4>
          <UTimeline :items="flowItems" size="sm" />
        </UCard>
      </div>
    </section>

    <!-- Expectations -->
    <section aria-labelledby="persona-expectations">
      <h3 id="persona-expectations" class="mb-3 flex items-center gap-2 text-lg font-semibold text-highlighted">
        <UIcon name="i-lucide-sparkles" class="size-5 text-primary" />
        Expectations and success criteria
      </h3>
      <UCard :ui="{ body: 'p-4 sm:p-5' }">
        <ul class="grid gap-2 text-sm text-toned sm:grid-cols-2">
          <li v-for="item in persona.expectations" :key="item" class="flex gap-2">
            <UIcon name="i-lucide-check" class="mt-0.5 size-4 shrink-0 text-success" />
            <span>{{ item }}</span>
          </li>
        </ul>
      </UCard>
    </section>

    <!-- Pain points -->
    <section aria-labelledby="persona-pain">
      <h3 id="persona-pain" class="mb-3 flex items-center gap-2 text-lg font-semibold text-highlighted">
        <UIcon name="i-lucide-triangle-alert" class="size-5 text-warning" />
        Challenges and pain points
      </h3>
      <UCard :ui="{ body: 'p-0 sm:p-0' }">
        <UAccordion
          :items="painPointItems"
          type="multiple"
          :default-value="painPointItems.map(item => item.value)"
          :ui="{ body: 'pb-4 ps-7' }"
        >
          <template #body="{ item }">
            <ul class="flex flex-col gap-2 text-sm text-toned">
              <li v-for="entry in item.items" :key="entry" class="flex gap-2">
                <UIcon name="i-lucide-minus" class="mt-0.5 size-4 shrink-0 text-dimmed" />
                <span>{{ entry }}</span>
              </li>
            </ul>
          </template>
        </UAccordion>
      </UCard>
    </section>

    <!-- In the prototype -->
    <section aria-labelledby="persona-prototype">
      <h3 id="persona-prototype" class="mb-3 flex items-center gap-2 text-lg font-semibold text-highlighted">
        <UIcon name="i-lucide-flask-conical" class="size-5 text-primary" />
        In the prototype
      </h3>
      <UCard :ui="{ body: 'p-4 sm:p-5' }">
        <p class="text-sm text-toned">
          {{ persona.prototype.summary }}
        </p>

        <div class="mt-4 flex flex-wrap gap-2">
          <UButton
            v-for="page in persona.prototype.pages"
            :key="page.to"
            :label="page.label"
            :icon="page.icon"
            :to="page.to"
            color="neutral"
            variant="outline"
            size="sm"
          />
        </div>

        <div v-if="persona.areas.length" class="mt-5">
          <h4 class="mb-2 text-sm font-semibold text-highlighted">
            Most important areas
          </h4>
          <ul class="flex flex-wrap gap-1.5">
            <li v-for="area in persona.areas" :key="area">
              <UBadge
                :label="area"
                color="primary"
                variant="subtle"
                size="sm"
              />
            </li>
          </ul>
        </div>
      </UCard>
    </section>

    <!-- Scenarios -->
    <section aria-labelledby="persona-scenarios">
      <h3 id="persona-scenarios" class="mb-3 flex items-center gap-2 text-lg font-semibold text-highlighted">
        <UIcon name="i-lucide-clipboard-list" class="size-5 text-primary" />
        Test scenarios for {{ persona.name }}
      </h3>

      <div v-if="personaScenarios.length" class="flex flex-col gap-3">
        <UCard v-for="scenario in personaScenarios" :key="scenario.id" :ui="{ body: 'p-4 sm:p-4' }">
          <div class="flex flex-col gap-2">
            <div class="flex flex-wrap items-center gap-2">
              <UBadge
                :label="scenario.id"
                color="neutral"
                variant="subtle"
                size="sm"
              />
              <p class="font-medium text-highlighted">
                {{ scenario.title }}
              </p>
            </div>
            <p class="text-sm text-muted">
              {{ scenario.task }}
            </p>
            <p class="text-xs text-dimmed">
              {{ scenario.requirements.join(', ') }}
            </p>
          </div>
        </UCard>

        <UButton
          label="Open the scenario runner"
          icon="i-lucide-play"
          to="/test-session/scenarios"
          color="neutral"
          variant="outline"
          size="sm"
          class="self-start"
        />
      </div>

      <UEmpty
        v-else
        icon="i-lucide-clipboard-list"
        title="No scenarios for this persona"
        description="The scenario list in context/SCENARIOS.md does not contain a task for this persona."
        variant="naked"
        class="py-8"
      />
    </section>
  </article>
</template>
