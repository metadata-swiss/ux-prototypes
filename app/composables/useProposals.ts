// Status proposals of the own organisation and the decisions taken in the prototype
// (MyMDS wireframe "Proposals awaiting my review", context/sources/Layouts/my-mds.html, FR-49).
// - Submitters (Luna) propose a new registration status in the entry editor (`propose`).
// - The local data steward (Denise) approves or rejects on /publish/proposals (`decide`).
// New proposals and decisions are kept in the browser (md- prefix), so that switching the role in the same browser
// shows the proposal to the data steward. An approved proposal sets the registration status of the entry through
// useEntryEdits, so that the new status appears on the detail page and in "My entries".
import type { StatusProposal } from '~/data/proposals'
import type { RegistrationStatus } from '~/types/catalog'
import { STORAGE_PREFIX } from '~/composables/usePrototype'

interface Decision {
  status: 'approved' | 'rejected'
  decidedBy: string
  decidedOn: string
  decisionNote?: string
}

export function useProposals() {
  const { getProposalsForOrganization, getItem } = useCatalog()
  const { organization, user, isOwnOrganisation } = usePrototype()
  const { save } = useEntryEdits()

  const decisions = useLocalStorage<Record<string, Decision>>(`${STORAGE_PREFIX}proposal-decisions`, {}, { initOnMounted: true })
  const ownProposals = useLocalStorage<StatusProposal[]>(`${STORAGE_PREFIX}proposals`, [], { initOnMounted: true })

  const proposals = computed<StatusProposal[]>(() => {
    if (!organization.value) {
      return []
    }
    const created = ownProposals.value.filter((proposal) => {
      const item = getItem(proposal.itemId)
      return Boolean(item && isOwnOrganisation(item.publisherId))
    })
    return [...created, ...getProposalsForOrganization(organization.value.id)]
      .map(proposal => ({ ...proposal, ...decisions.value[proposal.id] }))
  })

  const openProposals = computed(() => proposals.value.filter(proposal => proposal.status === 'open'))

  /** Open proposal for an entry, if there is one (only one at a time) */
  function openProposalFor(itemId: string) {
    return openProposals.value.find(proposal => proposal.itemId === itemId)
  }

  function propose(itemId: string, from: RegistrationStatus, to: RegistrationStatus, note?: string) {
    const proposal: StatusProposal = {
      id: `PR-${Date.now().toString(36)}`,
      itemId,
      from,
      to,
      proposedBy: user.value?.firstName ?? 'Submitter',
      date: new Date().toISOString().slice(0, 10),
      status: 'open',
      note: note?.trim() || undefined
    }
    ownProposals.value = [proposal, ...ownProposals.value]
    return proposal
  }

  function decide(proposal: StatusProposal, status: Decision['status'], decisionNote?: string) {
    decisions.value = {
      ...decisions.value,
      [proposal.id]: {
        status,
        decidedBy: user.value?.firstName ?? 'Administrator',
        decidedOn: new Date().toISOString().slice(0, 10),
        decisionNote: decisionNote?.trim() || undefined
      }
    }
    if (status === 'approved') {
      save(proposal.itemId, { registrationStatus: proposal.to })
    }
  }

  return { proposals, openProposals, openProposalFor, propose, decide }
}
