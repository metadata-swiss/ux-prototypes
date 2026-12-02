<script setup lang="ts">
import type { BreadcrumbItem } from '@nuxt/ui'
import type { EntryFormValues } from '~/composables/useEntryEdits'
import { formValuesOf } from '~/composables/useEntryEdits'
import type { RegistrationStatus } from '~/types/catalog'
import { publicationStatuses, registrationStatuses } from '~/data/vocabularies'

// Edit an existing entry: the same four steps as the wizard, but filled with what is already there.
// This is the "once-only" path of FR-16: an internal entry becomes open data without a second entry
// (scenarios 11 and 13 in context/SCENARIOS.md).
useSeoMeta({ title: 'Edit entry' })

const route = useRoute()
const { getItem, getOrganization } = useCatalog()
const { withEdits, save, hasEdits, discard } = useEntryEdits()
const { isOwnOrganisation, canManageOrganisation } = usePrototype()
const { openProposalFor, propose } = useProposals()
const toast = useToast()

const id = String(route.params.id)
const original = getItem(id)
if (!original) {
  throw createError({ statusCode: 404, statusMessage: 'Entry not found' })
}

// Changes made earlier in the prototype are the starting point, so that nothing is lost
const item = computed(() => withEdits(original))
const publisher = computed(() => getOrganization(item.value.publisherId))

// The editor is only for entries of the signed-in organisation (permission matrix: "Edit an entry")
const isOwnEntry = computed(() => isOwnOrganisation(item.value.publisherId))

const breadcrumb = computed<BreadcrumbItem[]>(() => [
  { label: 'My entries', icon: 'i-lucide-list', to: '/publish/entries' },
  { label: item.value.title.length > 40 ? `${item.value.title.slice(0, 40)}…` : item.value.title }
])

/** Status notice: a draft or an internal entry needs a different explanation than a published one */
const notice = computed(() => {
  const status = item.value.publicationStatus
  if (status === 'draft') {
    return {
      color: 'warning' as const,
      title: 'This entry is still a draft',
      description: 'Complete the missing information and submit it for review. Until then it is not part of the public catalogue.'
    }
  }
  if (status === 'review') {
    return {
      color: 'info' as const,
      title: 'This entry is in review',
      description: 'The platform administration checks it before it is published. You can still change the details.'
    }
  }
  if (item.value.publicationLevel === 'internal') {
    return {
      color: 'info' as const,
      title: 'This entry is internal',
      description: 'It is visible within the administration only. Activate “Also publish as open data” to publish it as open data.'
    }
  }
  if (!item.value.isOpenData) {
    return {
      color: 'info' as const,
      title: 'This entry is not open data yet',
      description: 'The data is not published as Open Government Data. Activate “Also publish as open data” in the second step to publish it as open data – without entering the entry again.'
    }
  }
  return undefined
})

const initial = computed<Partial<EntryFormValues>>(() => formValuesOf(item.value))

function apply(values: EntryFormValues, publicationStatus: 'draft' | 'review') {
  save(id, {
    ...values,
    publicationStatus,
    // Submitting for review makes the metadata visible in the public catalogue
    publicationLevel: publicationStatus === 'review' ? 'public' : item.value.publicationLevel
  })
  toast.add({
    title: publicationStatus === 'review' ? 'Entry submitted for review' : 'Draft saved',
    description: publicationStatus === 'review'
      ? `“${values.title}” is now in review. The platform administration checks it before it is published.`
      : `“${values.title || 'Untitled entry'}” is kept in this browser. In the real platform it would be saved in the catalogue.`,
    icon: publicationStatus === 'review' ? 'i-lucide-circle-check' : 'i-lucide-save',
    color: 'success'
  })
  navigateTo('/publish/entries')
}

// Registration status (FR-49): submitters propose a change, the local data steward decides on /publish/proposals
const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})
const currentRegistration = computed<RegistrationStatus>(() => item.value.registrationStatus ?? 'initial')
const pendingProposal = computed(() => isMounted.value ? openProposalFor(id) : undefined)
const registrationOptions = computed(() => (Object.keys(registrationStatuses) as RegistrationStatus[])
  .filter(status => status !== currentRegistration.value)
  .map(status => ({ label: registrationStatuses[status].label, value: status })))
const proposedStatus = ref<RegistrationStatus>()
const proposalNote = ref('')

function submitProposal() {
  if (!proposedStatus.value) {
    return
  }
  propose(id, currentRegistration.value, proposedStatus.value, proposalNote.value)
  toast.add({
    title: 'Status change proposed',
    description: `${registrationStatuses[currentRegistration.value].label} → ${registrationStatuses[proposedStatus.value].label}. The data steward of your organisation decides on it.`,
    icon: 'i-lucide-send',
    color: 'success'
  })
  proposedStatus.value = undefined
  proposalNote.value = ''
}

function revert() {
  discard(id)
  toast.add({
    title: 'Changes discarded',
    description: 'The entry is back to the state of the demo data.',
    icon: 'i-lucide-rotate-ccw',
    color: 'neutral'
  })
}
</script>

<template>
  <UDashboardPanel id="publish-edit">
    <template #header>
      <UDashboardNavbar title="Edit entry">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
        <template #right>
          <UButton
            label="Open the entry"
            icon="i-lucide-external-link"
            :to="`/catalogue/${id}`"
            color="neutral"
            variant="ghost"
            size="sm"
          />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="mx-auto flex max-w-4xl flex-col gap-6">
        <UBreadcrumb :items="breadcrumb" :ui="{ list: 'flex-wrap' }" />

        <UAlert
          v-if="!isOwnEntry"
          icon="i-lucide-shield-alert"
          color="warning"
          variant="subtle"
          title="This entry belongs to another organisation"
          description="In the real platform only members of the publishing organisation can change an entry. The prototype lets you look at the form anyway."
        />

        <div class="flex flex-wrap items-center gap-2 text-sm text-muted">
          <UBadge
            :label="publicationStatuses[item.publicationStatus].label"
            :color="publicationStatuses[item.publicationStatus].color"
            variant="subtle"
            size="sm"
          />
          <span>{{ publisher?.name }}</span>
          <span>· Last modified {{ formatDate(item.modified) }}</span>
          <UButton
            v-if="hasEdits(id)"
            label="Discard my changes"
            icon="i-lucide-rotate-ccw"
            color="neutral"
            variant="link"
            size="sm"
            class="ms-auto px-0"
            @click="revert"
          />
        </div>

        <UCard v-if="isOwnEntry">
          <template #header>
            <h2 class="font-semibold text-highlighted">
              Registration status
            </h2>
          </template>
          <div class="flex flex-col gap-4">
            <div class="flex flex-wrap items-center gap-2 text-sm">
              <UBadge
                :label="registrationStatuses[currentRegistration].label"
                :color="registrationStatuses[currentRegistration].color"
                variant="subtle"
              />
              <span class="text-muted">{{ registrationStatuses[currentRegistration].description }}</span>
            </div>

            <UAlert
              v-if="pendingProposal"
              icon="i-lucide-hourglass"
              color="info"
              variant="subtle"
              title="A status change is waiting for a decision"
              :description="`${registrationStatuses[pendingProposal.from].label} → ${registrationStatuses[pendingProposal.to].label}, proposed by ${pendingProposal.proposedBy} on ${formatDate(pendingProposal.date)}.`"
              :actions="canManageOrganisation ? [{ label: 'Decide now', to: '/publish/proposals', color: 'neutral', variant: 'outline' }] : undefined"
            />
            <p v-else-if="canManageOrganisation" class="text-sm text-muted">
              As data steward you set the registration status directly with “Set registration…” in
              <ULink to="/publish/entries" class="text-primary underline underline-offset-2">My entries</ULink>
              and decide the proposals of your colleagues under
              <ULink to="/publish/proposals" class="text-primary underline underline-offset-2">Status proposals</ULink>.
            </p>
            <form v-else class="flex flex-col gap-3" @submit.prevent="submitProposal">
              <p class="text-sm text-muted">
                The data steward of your organisation decides on the registration status. Propose a change when the entry is ready.
              </p>
              <UFormField label="Proposed status" name="proposedStatus">
                <USelect
                  v-model="proposedStatus"
                  :items="registrationOptions"
                  placeholder="Choose a status …"
                  class="w-full sm:w-64"
                />
              </UFormField>
              <UFormField label="Reason (optional)" name="proposalNote" description="Helps the data steward to decide quickly.">
                <UTextarea v-model="proposalNote" :rows="2" class="w-full" />
              </UFormField>
              <UButton
                type="submit"
                label="Propose status change"
                icon="i-lucide-send"
                :disabled="!proposedStatus"
                class="self-start"
              />
            </form>
          </div>
        </UCard>

        <CatalogEntryForm
          :key="`${id}-${item.modified}`"
          :initial="initial"
          heading="Edit the entry"
          intro="Change what is needed. The entry keeps its address, its relations and its history – nothing has to be entered twice."
          submit-label="Submit for review"
          :notice="notice"
          @submit="values => apply(values, 'review')"
          @save-draft="values => apply(values, 'draft')"
        />
      </div>
    </template>
  </UDashboardPanel>
</template>
