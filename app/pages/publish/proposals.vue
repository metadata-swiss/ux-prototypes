<script setup lang="ts">
import type { StatusProposal } from '~/data/proposals'
import { proposalStatuses, registrationStatuses } from '~/data/vocabularies'

// Status proposals awaiting review (FR-27, FR-30). Executing data providers propose a new registration
// status; the coordinating data provider (local data steward) approves or rejects it.
// Reference: context/sources/Layouts/my-mds.html, "Proposals awaiting my review".
useSeoMeta({ title: 'Status proposals' })

const { organization } = usePrototype()
const { getItem } = useCatalog()
const { withEdits } = useEntryEdits()
const { proposals, openProposals, decide } = useProposals()
const toast = useToast()

const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})

const decided = computed(() => proposals.value.filter(proposal => proposal.status !== 'open'))

const itemOf = (proposal: StatusProposal) => {
  const item = getItem(proposal.itemId)
  return item ? withEdits(item) : undefined
}

// Rejection needs a reason, so that the person who proposed the change knows what to do
const rejectTarget = ref<StatusProposal>()
const rejectNote = ref('')
const isRejectOpen = computed({
  get: () => Boolean(rejectTarget.value),
  set: (value) => {
    if (!value) {
      rejectTarget.value = undefined
    }
  }
})

function approve(proposal: StatusProposal) {
  decide(proposal, 'approved')
  toast.add({
    title: 'Proposal approved',
    description: `The registration status is now “${registrationStatuses[proposal.to].label}”.`,
    icon: 'i-lucide-check',
    color: 'success'
  })
}

function confirmReject() {
  if (!rejectTarget.value || !rejectNote.value.trim()) {
    return
  }
  decide(rejectTarget.value, 'rejected', rejectNote.value)
  toast.add({ title: 'Proposal rejected', description: 'The person who proposed it is notified with your reason.', icon: 'i-lucide-x', color: 'neutral' })
  rejectTarget.value = undefined
  rejectNote.value = ''
}
</script>

<template>
  <UDashboardPanel id="publish-proposals">
    <template #header>
      <UDashboardNavbar title="Status proposals">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-col gap-6">
        <div>
          <h1 class="text-xl font-semibold text-highlighted">
            Status proposals
          </h1>
          <p class="mt-1 text-sm text-muted">
            Proposals to change the registration status of entries of {{ organization?.name ?? 'your organisation' }}.
            The status shows how mature an entry is
            <CatalogTermHelp term="registration-status" />.
          </p>
        </div>

        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              Awaiting my review ({{ isMounted ? openProposals.length : 0 }})
            </h2>
          </template>

          <ul v-if="isMounted && openProposals.length" class="divide-y divide-default">
            <li v-for="proposal in openProposals" :key="proposal.id" class="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 lg:flex-row lg:items-center">
              <div class="min-w-0 flex-1">
                <ULink :to="`/catalogue/${proposal.itemId}`" class="font-medium text-toned hover:underline">
                  {{ itemOf(proposal)?.title ?? proposal.itemId }}
                </ULink>
                <div class="mt-1 flex flex-wrap items-center gap-2 text-sm">
                  <UBadge
                    :label="registrationStatuses[proposal.from].label"
                    :color="registrationStatuses[proposal.from].color"
                    variant="subtle"
                    size="sm"
                  />
                  <UIcon name="i-lucide-arrow-right" class="size-4 text-muted" />
                  <UBadge
                    :label="registrationStatuses[proposal.to].label"
                    :color="registrationStatuses[proposal.to].color"
                    variant="subtle"
                    size="sm"
                  />
                  <span class="text-muted">proposed by {{ proposal.proposedBy }} on {{ formatDate(proposal.date) }}</span>
                </div>
                <p v-if="proposal.note" class="mt-1 text-sm text-muted">
                  “{{ proposal.note }}”
                </p>
              </div>
              <div class="flex shrink-0 gap-2">
                <UButton
                  label="Open the entry"
                  :to="`/catalogue/${proposal.itemId}`"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                />
                <UButton
                  label="Reject"
                  icon="i-lucide-x"
                  color="neutral"
                  variant="outline"
                  size="sm"
                  @click="rejectTarget = proposal"
                />
                <UButton
                  label="Approve"
                  icon="i-lucide-check"
                  size="sm"
                  @click="approve(proposal)"
                />
              </div>
            </li>
          </ul>
          <UEmpty
            v-else-if="isMounted"
            icon="i-lucide-circle-check"
            title="No open proposals"
            description="New proposals from your colleagues appear here."
            variant="naked"
          />
        </UCard>

        <UCard v-if="isMounted && decided.length">
          <template #header>
            <h2 class="font-semibold text-highlighted">
              Decided ({{ decided.length }})
            </h2>
          </template>
          <ul class="divide-y divide-default">
            <li v-for="proposal in decided" :key="proposal.id" class="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-medium text-toned">{{ itemOf(proposal)?.title ?? proposal.itemId }}</span>
                <UBadge
                  :label="proposalStatuses[proposal.status].label"
                  :color="proposalStatuses[proposal.status].color"
                  variant="subtle"
                  size="sm"
                />
              </div>
              <p class="text-sm text-muted">
                {{ registrationStatuses[proposal.from].label }} → {{ registrationStatuses[proposal.to].label }} ·
                {{ proposal.decidedBy ? `decided by ${proposal.decidedBy}` : '' }}{{ proposal.decidedOn ? ` on ${formatDate(proposal.decidedOn)}` : '' }}
              </p>
              <p v-if="proposal.decisionNote" class="text-sm text-muted">
                Reason: {{ proposal.decisionNote }}
              </p>
            </li>
          </ul>
        </UCard>
      </div>
    </template>
  </UDashboardPanel>

  <UModal v-model:open="isRejectOpen" title="Reject the proposal" description="Tell your colleague what is missing, so that the entry can be improved.">
    <template #body>
      <UFormField label="Reason" required>
        <UTextarea
          v-model="rejectNote"
          :rows="3"
          placeholder="e.g. The terms of use are still missing."
          class="w-full"
        />
      </UFormField>
    </template>
    <template #footer="{ close }">
      <div class="flex w-full justify-end gap-2">
        <UButton
          label="Cancel"
          color="neutral"
          variant="ghost"
          @click="close"
        />
        <UButton
          label="Reject"
          icon="i-lucide-x"
          color="error"
          :disabled="!rejectNote.trim()"
          @click="confirmReject"
        />
      </div>
    </template>
  </UModal>
</template>
