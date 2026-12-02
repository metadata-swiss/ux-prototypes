// Proposals to change the registration status of an entry (MyMDS wireframe, "Proposals awaiting my review").
// Executing data providers (submitters) propose; the coordinating data provider of the organisation
// (local data steward) approves or rejects them on /publish/proposals.
// Fictional demo data, see context/DOMAIN.md.
import type { RegistrationStatus } from '~/types/catalog'

export interface StatusProposal {
  id: string
  itemId: string
  from: RegistrationStatus
  to: RegistrationStatus
  proposedBy: string
  date: string
  status: 'open' | 'approved' | 'rejected'
  /** Reason given by the person who proposes the change */
  note?: string
  /** Who decided and when (approved or rejected proposals) */
  decidedBy?: string
  decidedOn?: string
  /** Reason for a rejection */
  decisionNote?: string
}

export const statusProposals: StatusProposal[] = [
  { id: 'PR01', itemId: 'ds-be-car-parks', from: 'initial', to: 'candidate', proposedBy: 'Luna', date: '2026-10-19', status: 'open' },
  { id: 'PR02', itemId: 'ds-be-school-locations', from: 'candidate', to: 'recorded', proposedBy: 'Luna', date: '2026-10-18', status: 'open' },
  { id: 'PR03', itemId: 'ds-be-energy-consumption', from: 'initial', to: 'candidate', proposedBy: 'Luna', date: '2026-10-16', status: 'open', note: 'Description and contact are complete; the download follows when the entry is published as open data.' },
  { id: 'PR04', itemId: 'ds-be-tree-register', from: 'initial', to: 'candidate', proposedBy: 'Luna', date: '2026-10-14', status: 'approved', decidedBy: 'Denise', decidedOn: '2026-10-15' }
]
