// Fictional user accounts. The personas are described in context/PERSONAS.md; the source document
// (context/sources/Layouts/context/Personas_DE.docx) gives first names only, so the persona accounts use
// first names too.
// Photos: app/assets/avatars/, served under /avatars (see nuxt.config.ts). The persona accounts use the
// persona illustrations (persona-<name>.jpg, taken from the "personas visual recap"). The other accounts use
// photos; their file numbers do not follow the account ids.
import type { CatalogUser } from '~/types/catalog'

export const users: CatalogUser[] = [
  { id: 'U01', firstName: 'Jim', email: 'jim@example.ch', role: 'catalog-admin', organizationId: 'fso', persona: 'P1', avatar: '/avatars/persona-jim.jpg' },
  { id: 'U02', firstName: 'Luna', email: 'luna@example.ch', role: 'data-steward', organizationId: 'canton-be', persona: 'P2', avatar: '/avatars/persona-luna.jpg' },
  { id: 'U03', firstName: 'Denise', email: 'denise@example.ch', role: 'publisher-admin', organizationId: 'canton-be', persona: 'P3', avatar: '/avatars/persona-denise.jpg' },
  { id: 'U04', firstName: 'Hannes', email: 'hannes@example.ch', role: 'data-user', persona: 'P4', avatar: '/avatars/persona-hannes.jpg' },
  { id: 'U05', firstName: 'Christina', email: 'christina@example.ch', role: 'data-user', persona: 'P5', avatar: '/avatars/persona-christina.jpg' },
  { id: 'U06', firstName: 'Jason', email: 'jason@example.ch', role: 'data-user', persona: 'P6', avatar: '/avatars/persona-jason.jpg' },
  { id: 'U07', firstName: 'Thomas', lastName: 'Keller', email: 'thomas.keller@example.ch', role: 'publisher-admin', organizationId: 'sfoe', avatar: '/avatars/u007.jpg' },
  { id: 'U08', firstName: 'Sabine', lastName: 'Wyss', email: 'sabine.wyss@example.ch', role: 'data-steward', organizationId: 'swisstopo', avatar: '/avatars/u014.jpg' },
  { id: 'U09', firstName: 'Luca', lastName: 'Ferrari', email: 'luca.ferrari@example.ch', role: 'data-steward', organizationId: 'foph', avatar: '/avatars/u010.jpg' },
  { id: 'U10', firstName: 'Martina', lastName: 'Gerber', email: 'martina.gerber@example.ch', role: 'data-steward', organizationId: 'fso', avatar: '/avatars/u009.jpg' },
  { id: 'U11', firstName: 'Nina', lastName: 'Bachmann', email: 'nina.bachmann@example.ch', role: 'publisher-admin', organizationId: 'foj', avatar: '/avatars/u006.jpg' }
]

/** Signed-in user in the data provider prototypes: Denise, coordinating data provider of the Canton of Bern */
export const currentPublisherId = 'U03'
