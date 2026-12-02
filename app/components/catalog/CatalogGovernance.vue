<script setup lang="ts">
import type { CatalogItem } from '~/types/catalog'
import { confidentialityLevels, publicationLevels, registrationStatuses } from '~/data/vocabularies'

// Internal governance fields (MDS only, not part of DCAT-AP CH). Shown to data providers and platform
// administrators only, because they describe responsibilities inside the administration (see context/DOMAIN.md).
// In the table of contents of the detail page ("Governance", same rule there).
const props = defineProps<{
  item: CatalogItem
}>()

// Governance fields are internal to the administration: data providers and platform administrators
// see them, signed-in data users without publishing rights do not (permission matrix)
const { canPublish } = usePrototype()

const governance = computed(() => props.item.governance)
const publicationLevel = computed(() => props.item.publicationLevel ? publicationLevels[props.item.publicationLevel] : undefined)
const registration = computed(() => props.item.registrationStatus ? registrationStatuses[props.item.registrationStatus] : undefined)
const confidentiality = computed(() => governance.value?.confidentiality ? confidentialityLevels[governance.value.confidentiality] : undefined)

const hasContent = computed(() => Boolean(
  publicationLevel.value
  || registration.value
  || governance.value?.dataOwner
  || governance.value?.responsiblePerson
  || governance.value?.deputy
  || confidentiality.value
  || governance.value?.retentionPeriod
))
</script>

<template>
  <UCard
    v-if="canPublish && hasContent"
    id="governance"
    class="scroll-mt-14"
  >
    <template #header>
      <div class="flex flex-wrap items-center gap-2">
        <h2 class="font-semibold text-highlighted">
          Governance
        </h2>
        <UBadge
          label="Internal"
          icon="i-lucide-lock"
          color="neutral"
          variant="subtle"
          size="sm"
        />
      </div>
    </template>

    <p class="mb-4 text-sm text-muted">
      Internal information for the administration. It is not part of the published metadata and is only visible to data providers and platform administrators.
    </p>

    <dl class="grid grid-cols-1 gap-x-4 gap-y-3 text-sm sm:grid-cols-[auto_1fr] lg:grid-cols-1 xl:grid-cols-[auto_1fr]">
      <template v-if="registration">
        <dt class="flex items-start gap-0.5 font-medium text-toned">
          Registration status
          <CatalogTermHelp term="registration-status" />
        </dt>
        <dd>
          <UBadge :label="registration.label" :color="registration.color" variant="subtle" />
        </dd>
      </template>

      <template v-if="publicationLevel">
        <dt class="flex items-start gap-0.5 font-medium text-toned">
          Publication level
          <CatalogTermHelp term="publication-level" />
        </dt>
        <dd>
          <UBadge
            :label="publicationLevel.label"
            :icon="publicationLevel.icon"
            :color="publicationLevel.color"
            variant="subtle"
          />
        </dd>
      </template>

      <template v-if="governance?.dataOwner">
        <dt class="font-medium text-toned">
          Data owner
        </dt>
        <dd class="text-muted">
          {{ governance.dataOwner }}
        </dd>
      </template>

      <template v-if="governance?.responsiblePerson">
        <dt class="font-medium text-toned">
          Contact person
        </dt>
        <dd class="text-muted">
          {{ governance.responsiblePerson }}
        </dd>
      </template>

      <template v-if="governance?.deputy">
        <dt class="font-medium text-toned">
          Deputy
        </dt>
        <dd class="text-muted">
          {{ governance.deputy }}
        </dd>
      </template>

      <template v-if="confidentiality">
        <dt class="font-medium text-toned">
          Confidentiality
        </dt>
        <dd class="text-muted">
          {{ confidentiality.label }}
        </dd>
      </template>

      <template v-if="governance?.retentionPeriod">
        <dt class="font-medium text-toned">
          Retention period
        </dt>
        <dd class="text-muted">
          {{ governance.retentionPeriod }}
        </dd>
      </template>
    </dl>
  </UCard>
</template>
