// Prototype-wide state: simulated role (instead of a real login), feedback dialog, demo data reset.
// The role is kept in a cookie so that it is already known during server rendering.
// Prototype composables that store data in the browser must use keys starting with STORAGE_PREFIX,
// so that "Reset demo data" removes them.
import { VARIANTS_COOKIE } from '~/composables/usePrototypeVariants'
import { CONTENT_LANGUAGE_COOKIE } from '~/composables/useContentLanguage'

export type PrototypeRole = 'public' | 'christina' | 'luna' | 'denise' | 'jim'

export const STORAGE_PREFIX = 'md-'

/** Role at the start and after "Reset demo data" (decision E10, 19 November 2026): Christina is signed in */
export const DEFAULT_ROLE: PrototypeRole = 'christina'

interface RoleDefinition {
  label: string
  description: string
  icon: string
  /** Mock account in app/data/users.ts */
  userId?: string
  /** Start page after switching to this role */
  home: string
}

export const prototypeRoles: Record<PrototypeRole, RoleDefinition> = {
  public: { label: 'Public (not signed in)', description: 'Data users and developers without an account', icon: 'i-lucide-globe', home: '/' },
  christina: { label: 'Christina', description: 'Data user with an account (P5, no publishing rights)', icon: 'i-lucide-user', userId: 'U05', home: '/account' },
  luna: { label: 'Luna', description: 'Data provider, executing (submitter)', icon: 'i-lucide-user-pen', userId: 'U02', home: '/publish' },
  denise: { label: 'Denise', description: 'Data provider, coordinating (organisation administrator)', icon: 'i-lucide-users', userId: 'U03', home: '/publish' },
  jim: { label: 'Jim', description: 'Platform administrator (FSO)', icon: 'i-lucide-shield-check', userId: 'U01', home: '/quality' }
}

export function usePrototype() {
  const { getUser, getOrganization, getChildOrganizations } = useCatalog()
  const { setView } = useCatalogueView()
  const { isAiMode } = useSearchMode()

  const roleCookie = useCookie<PrototypeRole>('md-role', { default: () => DEFAULT_ROLE, sameSite: 'lax' })
  // Unknown values (e.g. an outdated cookie from an earlier prototype version) fall back to 'public'
  const role = useState<PrototypeRole>('md-role', () => roleCookie.value in prototypeRoles ? roleCookie.value : DEFAULT_ROLE)
  const isFeedbackOpen = useState('md-feedback-open', () => false)
  const isResetOpen = useState('md-reset-open', () => false)

  const roleDefinition = computed(() => prototypeRoles[role.value])
  const user = computed(() => roleDefinition.value.userId ? getUser(roleDefinition.value.userId) : undefined)
  const organization = computed(() => user.value?.organizationId ? getOrganization(user.value.organizationId) : undefined)

  /**
   * True if an entry of this publisher belongs to the signed-in data provider: the own organisation or one of
   * its sub-units (e.g. the education department of the Canton of Bern), the same scope as "My entries".
   */
  function isOwnOrganisation(publisherId: string) {
    const own = organization.value
    if (!own || !canPublish.value) {
      return false
    }
    return publisherId === own.id || getChildOrganizations(own.id).some(child => child.id === publisherId)
  }

  /** Signed in with any account (data user, data provider or platform administrator) */
  const isSignedIn = computed(() => role.value !== 'public')
  /** May record and edit entries (permission matrix: submitter and above) */
  const canPublish = computed(() => ['luna', 'denise', 'jim'].includes(role.value))
  /** Local data steward or interoperability service: harvesters and status proposals */
  const canManageOrganisation = computed(() => ['denise', 'jim'].includes(role.value))

  /**
   * Access rules of the simulated sign-in, following the permission matrix of the UX brief
   * (app/data/permissions.ts):
   * - /account: every signed-in role
   * - /publish: data providers (Luna, Denise) and the platform administrator
   * - /publish/harvesting and /publish/proposals: local data steward (Denise) and Jim
   * - /quality: platform administrator only
   */
  const canAccess = (path: string) => {
    if (path.startsWith('/quality')) {
      return role.value === 'jim'
    }
    // Old address of the favourites, redirected to /account/favourites
    if (path.startsWith('/publish/favourites')) {
      return isSignedIn.value
    }
    if (path.startsWith('/publish/harvesting') || path.startsWith('/publish/proposals')) {
      return canManageOrganisation.value
    }
    if (path.startsWith('/publish')) {
      return canPublish.value
    }
    if (path.startsWith('/account')) {
      return isSignedIn.value
    }
    return true
  }

  async function setRole(newRole: PrototypeRole, { navigate = true } = {}) {
    role.value = newRole
    roleCookie.value = newRole
    if (navigate) {
      await navigateTo(prototypeRoles[newRole].home)
    }
  }

  function resetDemoData() {
    Object.keys(localStorage)
      .filter(key => key.startsWith(STORAGE_PREFIX))
      .forEach(key => localStorage.removeItem(key))
    roleCookie.value = DEFAULT_ROLE
    // Variants of the research questions go back to the defaults for the next participant
    useCookie(VARIANTS_COOKIE).value = null
    // Content language back to English (the start state of every test session)
    useCookie(CONTENT_LANGUAGE_COOKIE).value = null
    // Also leave the opendata.swiss view, so that every test session starts in the full catalogue
    setView('metadata')
    // … and with the keyword search (AI mode off)
    isAiMode.value = false
    reloadNuxtApp({ path: '/', force: true })
  }

  return {
    role,
    roleDefinition,
    isSignedIn,
    canPublish,
    canManageOrganisation,
    isOwnOrganisation,
    user,
    organization,
    canAccess,
    setRole,
    resetDemoData,
    isFeedbackOpen,
    isResetOpen
  }
}
