import type { NavigationMenuItem } from '@nuxt/ui'

// Navigation of the signed-in area (account, own organisation, platform administration), grouped by role.
// Shown on the left of the content on large screens (layouts/default.vue) and in the menu of the header on small
// screens (components/site/Header.vue). Since 20 November 2026 the signed-in area uses the same header and
// navigation as the public part (decision of the project owner, Swiss federal design system).

/** Paths of the signed-in area */
export const AREA_PATHS = ['/account', '/publish', '/quality', '/admin']

export function useAreaNavigation() {
  const route = useRoute()
  const { role, canPublish, canManageOrganisation } = usePrototype()

  const isInArea = computed(() => AREA_PATHS.some(path => route.path.startsWith(path)))

  const groups = computed<{ label: string, items: NavigationMenuItem[] }[]>(() => {
    const result: { label: string, items: NavigationMenuItem[] }[] = [{
      label: 'My account',
      items: [
        { label: 'Overview', icon: 'i-lucide-layout-dashboard', to: '/account', exact: true },
        { label: 'Favourites', icon: 'i-lucide-star', to: '/account/favourites' },
        { label: 'Subscriptions', icon: 'i-lucide-bell', to: '/account/subscriptions' },
        { label: 'Notifications', icon: 'i-lucide-inbox', to: '/account/notifications' },
        { label: 'My feedback', icon: 'i-lucide-message-square', to: '/account/feedback' },
        { label: 'Profile', icon: 'i-lucide-user-cog', to: '/account/profile' }
      ]
    }]

    if (canPublish.value) {
      result.push({
        label: 'My organisation',
        items: [
          { label: 'Dashboard', icon: 'i-lucide-house', to: '/publish', exact: true },
          { label: 'My entries', icon: 'i-lucide-list', to: '/publish/entries' },
          { label: 'New entry', icon: 'i-lucide-square-plus', to: '/publish/new' },
          { label: 'Quality of my entries', icon: 'i-lucide-gauge', to: '/publish/quality' },
          { label: 'Usage', icon: 'i-lucide-chart-no-axes-column', to: '/publish/usage' },
          ...(canManageOrganisation.value
            ? [
                { label: 'Status proposals', icon: 'i-lucide-git-pull-request-arrow', to: '/publish/proposals' },
                { label: 'Harvesting', icon: 'i-lucide-refresh-cw', to: '/publish/harvesting' }
              ]
            : [])
        ]
      })
    }

    if (role.value === 'jim') {
      result.push({
        label: 'Platform',
        items: [
          { label: 'Catalogue quality', icon: 'i-lucide-activity', to: '/quality', exact: true },
          { label: 'Showcase review', icon: 'i-lucide-gavel', to: '/quality/showcases' }
        ]
      })
    }

    return result
  })

  return { groups, isInArea }
}
