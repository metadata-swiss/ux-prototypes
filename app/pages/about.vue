<script setup lang="ts">
definePageMeta({ layout: 'portal' })

useSeoMeta({ title: 'About this prototype' })

const { role, setRole, isFeedbackOpen, isResetOpen } = usePrototype()
const { view, setView } = useCatalogueView()

const roleKeys = Object.keys(prototypeRoles) as PrototypeRole[]
const viewKeys = Object.keys(catalogueViews) as CatalogueView[]
</script>

<template>
  <UContainer class="pb-16">
    <UPageHeader
      title="About this prototype"
      description="This prototype makes ideas for metadata.swiss tangible – the shared platform of opendata.swiss and I14Y run by the Federal Statistical Office. It is used to collect feedback and to test concepts with users."
    />

    <div class="grid gap-6 py-8 lg:grid-cols-2">
      <UCard>
        <template #header>
          <h2 class="font-semibold text-highlighted">
            What you need to know
          </h2>
        </template>

        <ul class="list-disc space-y-2 ps-5 text-sm text-toned">
          <li>All content is <strong>fictional</strong>. Organisation names are real so that they are recognisable; figures, dates and states are made up.</li>
          <li>There is <strong>no production backend</strong>. Feedback and questions go to a local test database; changes to entries and favourites stay in this browser.</li>
          <li>All pages of the planned prototypes are <strong>built</strong>. Some flows are simplified – for example nothing is sent by e-mail and no entry is really published.</li>
          <li>The interface is deliberately <strong>neutral in design</strong>. The focus is on content and workflows, not on colours.</li>
        </ul>
      </UCard>

      <UCard>
        <template #header>
          <h2 class="font-semibold text-highlighted">
            Switch role
          </h2>
        </template>

        <p class="mb-4 text-sm text-toned">
          Instead of signing in, you choose whose perspective you want to see the prototype from.
        </p>

        <div class="space-y-2">
          <UButton
            v-for="key in roleKeys"
            :key="key"
            :label="`${prototypeRoles[key].label} – ${prototypeRoles[key].description}`"
            :icon="prototypeRoles[key].icon"
            :color="role === key ? 'primary' : 'neutral'"
            :variant="role === key ? 'soft' : 'outline'"
            block
            class="justify-start"
            @click="setRole(key)"
          />
        </div>
      </UCard>

      <PrototypePermissionMatrix id="permissions" class="scroll-mt-24 lg:col-span-2" />

      <UCard class="lg:col-span-2">
        <template #header>
          <h2 class="font-semibold text-highlighted">
            Whole catalogue or open data only
          </h2>
        </template>

        <p class="mb-4 text-sm text-toned">
          Open data has no site of its own: <strong>“Open data only”</strong> is a filter of metadata.swiss.
          Switch it on with the green toggle “Open data only” below the search field on the home page and on Search; the logo and
          the catalogue stay the same.
        </p>

        <div class="space-y-2">
          <UButton
            v-for="key in viewKeys"
            :key="key"
            :label="`${catalogueViews[key].label} – ${catalogueViews[key].description}`"
            :icon="catalogueViews[key].icon"
            :color="view === key ? 'primary' : 'neutral'"
            :variant="view === key ? 'soft' : 'outline'"
            block
            class="justify-start"
            @click="setView(key)"
          />
        </div>
      </UCard>

      <UCard class="lg:col-span-2">
        <template #header>
          <h2 class="font-semibold text-highlighted">
            Who the prototype is for
          </h2>
        </template>

        <p class="mb-4 text-sm text-toned">
          Seven personas describe the people and machines that use metadata.swiss – from the platform
          administrator to data providers, data users, developers and an AI agent. The persona page shows
          their goals, pain points and where they appear in the prototype.
        </p>

        <UButton
          label="Open the personas"
          icon="i-lucide-users-round"
          to="/personas"
          color="neutral"
          variant="outline"
        />
      </UCard>

      <UCard class="lg:col-span-2">
        <template #header>
          <h2 class="font-semibold text-highlighted">
            Give feedback
          </h2>
        </template>

        <p class="mb-4 text-sm text-toned">
          Use “Feedback” at the top of every page to write a comment. The page and role are added automatically. Reset the demo data before each test session.
        </p>

        <div class="flex flex-wrap gap-2">
          <UButton label="Give feedback" icon="i-lucide-message-square-text" @click="isFeedbackOpen = true" />
          <UButton
            label="Reset demo data"
            icon="i-lucide-rotate-ccw"
            color="neutral"
            variant="outline"
            @click="isResetOpen = true"
          />
        </div>
      </UCard>
    </div>
  </UContainer>
</template>
