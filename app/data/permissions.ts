// Roles and permissions of metadata.swiss, taken from the UX brief
// (context/sources/Layouts/context/UX brief.docx, section "Roles and permissions").
// The prototype maps the five roles of the brief to its simulated roles.
import type { UserRole } from '~/types/catalog'

/** Roles of the UX brief, in the order of the matrix */
export type BriefRole = 'anonymous' | 'data-user' | 'submitter' | 'local-data-steward' | 'interoperability-service'

export interface BriefRoleDefinition {
  label: string
  /** Simulated role in the prototype (see usePrototype) */
  prototypeRole: 'public' | 'christina' | 'luna' | 'denise' | 'jim'
  /** Mock account that represents the role, if any */
  userId?: string
  description: string
}

export const briefRoles: Record<BriefRole, BriefRoleDefinition> = {
  'anonymous': {
    label: 'Anonymous',
    prototypeRole: 'public',
    description: 'Visitors without an account: search, download, subscribe by e-mail, submit a showcase.'
  },
  'data-user': {
    label: 'Data user',
    prototypeRole: 'christina',
    userId: 'U05',
    description: 'Registered users without publishing rights: additionally comment and keep favourites.'
  },
  'submitter': {
    label: 'Submitter',
    prototypeRole: 'luna',
    userId: 'U02',
    description: 'Data providers who record and publish entries of their own area.'
  },
  'local-data-steward': {
    label: 'Local data steward',
    prototypeRole: 'denise',
    userId: 'U03',
    description: 'Coordinate the data portfolio of an organisation and manage its harvesters.'
  },
  'interoperability-service': {
    label: 'Interoperability service',
    prototypeRole: 'jim',
    userId: 'U01',
    description: 'The FSO operates the platform: organisations, roles and the CMS.'
  }
}

export interface Permission {
  id: string
  label: string
  /** Roles that may perform the action */
  allowed: BriefRole[]
  /** Short note shown in the matrix */
  note?: string
}

/** The permission matrix of the UX brief, row by row */
export const permissions: Permission[] = [
  { id: 'search', label: 'Search', allowed: ['anonymous', 'data-user', 'submitter', 'local-data-steward', 'interoperability-service'] },
  { id: 'download', label: 'Download', allowed: ['anonymous', 'data-user', 'submitter', 'local-data-steward', 'interoperability-service'] },
  { id: 'subscribe', label: 'Subscribe', allowed: ['anonymous', 'data-user', 'submitter', 'local-data-steward', 'interoperability-service'], note: 'Anonymous by e-mail only' },
  { id: 'comment', label: 'Comment', allowed: ['data-user', 'submitter', 'local-data-steward', 'interoperability-service'] },
  { id: 'favourites', label: 'Favourites', allowed: ['data-user', 'submitter', 'local-data-steward', 'interoperability-service'] },
  { id: 'submit-showcase', label: 'Submit a showcase', allowed: ['anonymous', 'data-user', 'submitter', 'local-data-steward', 'interoperability-service'] },
  { id: 'edit-resource', label: 'Edit an entry manually', allowed: ['submitter', 'local-data-steward', 'interoperability-service'] },
  { id: 'manage-harvesters', label: 'Manage harvesters', allowed: ['local-data-steward', 'interoperability-service'] },
  { id: 'manage-users', label: 'Manage users', allowed: [], note: 'Not part of the prototype' },
  { id: 'manage-organisations', label: 'Manage organisations', allowed: ['interoperability-service'] },
  { id: 'assign-roles', label: 'Assign roles', allowed: [], note: 'Not part of the prototype' },
  { id: 'manage-cms', label: 'Manage the CMS (blog, handbook, showcases, home page)', allowed: ['interoperability-service'] }
]

/** Which brief role a mock account belongs to, for the "you are here" marker */
export function briefRoleOfUserRole(role: UserRole): BriefRole {
  if (role === 'catalog-admin') {
    return 'interoperability-service'
  }
  if (role === 'publisher-admin') {
    return 'local-data-steward'
  }
  if (role === 'data-steward') {
    return 'submitter'
  }
  return 'data-user'
}
