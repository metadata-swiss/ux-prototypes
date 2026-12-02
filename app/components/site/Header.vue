<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

// Header of every page (public part and signed-in area): dark top bar with all federal authorities, white header
// with the metadata.swiss logo (E14), main navigation with a red line under the active item (Swiss federal design
// system, decision E13; one header for both parts since 20 November 2026).
const route = useRoute()
const { role, roleDefinition, canPublish } = usePrototype()
const { groups: areaGroups, isInArea } = useAreaNavigation()
const isCommandPaletteOpen = useState('md-command-palette', () => false)
const { count: compareCount } = useCompare()

// The comparison lives in localStorage, so it is only read after mounting
const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})

const items = computed<NavigationMenuItem[]>(() => [
  { label: 'Search', icon: 'i-lucide-search', to: '/search', active: route.path.startsWith('/search') || route.path.startsWith('/catalogue') },
  { label: 'Organisations', icon: 'i-lucide-building-2', to: '/organisations', active: route.path.startsWith('/organisations') },
  { label: 'Showcases', icon: 'i-lucide-gallery-vertical-end', to: '/showcases' },
  { label: 'User manual', icon: 'i-lucide-book-open', to: '/handbook', active: route.path.startsWith('/handbook') },
  ...(isMounted.value && compareCount.value
    ? [{
        label: 'Compare',
        icon: 'i-lucide-columns-3',
        to: '/compare',
        badge: { label: String(compareCount.value), color: 'primary' as const, variant: 'subtle' as const }
      }]
    : []),
  {
    label: 'Resources',
    icon: 'i-lucide-library',
    active: ['/blog', '/toolbox', '/personas'].some(path => route.path.startsWith(path)),
    children: [
      { label: 'Blog', icon: 'i-lucide-newspaper', to: '/blog' },
      { label: 'Toolbox', icon: 'i-lucide-wrench', to: '/toolbox' },
      { label: 'Personas', icon: 'i-lucide-users-round', to: '/personas' },
      // Quick search over entries and pages (command palette, also with Ctrl+K)
      {
        label: 'Search and navigate (Ctrl+K)',
        icon: 'i-lucide-search',
        onSelect: () => {
          isCommandPaletteOpen.value = true
        }
      }
    ]
  },
  ...(role.value !== 'public'
    ? [{
        label: canPublish.value ? 'For data providers' : 'My account',
        icon: canPublish.value ? 'i-lucide-upload' : 'i-lucide-user',
        to: prototypeRoles[role.value].home,
        // The signed-in area (account, publishing, platform administration) belongs to this item
        active: isInArea.value
      }]
    : [])
])
</script>

<template>
  <UHeader
    title="metadata.swiss"
    to="/"
    :ui="{
      root: 'static h-auto bg-default backdrop-blur-none border-b border-default',
      container: 'h-16',
      left: 'min-w-0 flex-1',
      center: 'hidden',
      right: 'shrink-0 gap-1 lg:flex-none'
    }"
  >
    <template #top>
      <SiteTopBar />
    </template>

    <template #left>
      <SiteBrand />
    </template>

    <template #right>
      <RoleMenu in-header />
    </template>

    <template #bottom>
      <nav aria-label="Main" class="hidden lg:block">
        <UContainer>
          <UNavigationMenu
            :items="items"
            variant="link"
            highlight
            :ui="{
              list: 'gap-0',
              // First tab without left padding, flush with the logo; its line starts at the left edge as well
              item: 'py-0 first:*:ps-0 first:*:after:start-0',
              link: 'px-4 pt-2 pb-1 text-base text-default hover:text-primary after:bottom-0 after:inset-x-4 after:h-[3px] after:rounded-none hover:after:bg-primary/60',
              linkLeadingIcon: 'hidden'
            }"
          />
        </UContainer>
      </nav>
    </template>

    <template #body>
      <UNavigationMenu :items="items" orientation="vertical" class="-mx-2.5" />
      <!-- In the signed-in area: its navigation (on large screens it is on the left of the content) -->
      <div v-if="isInArea" class="mt-6 flex flex-col gap-4 border-t border-default pt-6">
        <nav v-for="group in areaGroups" :key="group.label" :aria-label="group.label">
          <p class="mb-1 text-xs font-bold tracking-wide text-muted uppercase">
            {{ group.label }}
          </p>
          <UNavigationMenu :items="group.items" orientation="vertical" class="-mx-2.5" />
        </nav>
      </div>
      <div class="mt-6 flex flex-col gap-3">
        <p class="text-sm text-muted">
          {{ role === 'public' ? 'Not signed in' : `Signed in as: ${roleDefinition.label}` }}
        </p>
      </div>
    </template>
  </UHeader>
</template>
