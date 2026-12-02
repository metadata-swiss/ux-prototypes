<script setup lang="ts">
import type { CommandPaletteGroup } from '@nuxt/ui'

// Command palette for keyboard users (scenario 15): search the catalogue, jump to pages and switch
// the catalogue view without touching the mouse. Opened with Ctrl/⌘ + K.
const { search } = useCatalogueDatabase()
const { setView } = useCatalogueView()
const { setRole } = usePrototype()
const router = useRouter()

const isOpen = useState('md-command-palette', () => false)
const query = ref('')
const results = ref<{ id: string, title: string, publisherName: string, icon: string }[]>([])
const { getTypeIcon } = useCatalog()
const isSearching = ref(false)

const pages = [
  { label: 'Search', icon: 'i-lucide-search', to: '/search' },
  { label: 'Organisations', icon: 'i-lucide-building-2', to: '/organisations' },
  { label: 'Showcases', icon: 'i-lucide-gallery-vertical-end', to: '/showcases' },
  { label: 'User manual', icon: 'i-lucide-book-open', to: '/handbook' },
  { label: 'Blog', icon: 'i-lucide-newspaper', to: '/blog' },
  { label: 'Toolbox', icon: 'i-lucide-wrench', to: '/toolbox' },
  { label: 'Personas', icon: 'i-lucide-users-round', to: '/personas' },
  { label: 'About this prototype', icon: 'i-lucide-info', to: '/about' },
  { label: 'Test session', icon: 'i-lucide-user-check', to: '/test-session' }
]

const groups = computed<CommandPaletteGroup[]>(() => {
  const list: CommandPaletteGroup[] = []

  if (results.value.length) {
    list.push({
      id: 'entries',
      label: 'Catalogue entries',
      items: results.value.map(entry => ({
        id: entry.id,
        label: entry.title,
        suffix: entry.publisherName,
        icon: entry.icon,
        onSelect: () => {
          isOpen.value = false
          router.push(`/catalogue/${entry.id}`)
        }
      }))
    })
  }

  list.push({
    id: 'pages',
    label: 'Pages',
    items: pages.map(page => ({
      id: page.to,
      label: page.label,
      icon: page.icon,
      onSelect: () => {
        isOpen.value = false
        router.push(page.to)
      }
    }))
  })

  list.push({
    id: 'actions',
    label: 'Actions',
    items: [
      {
        id: 'view-metadata',
        label: 'Switch to metadata.swiss',
        icon: 'i-lucide-database-zap',
        onSelect: () => {
          setView('metadata')
          isOpen.value = false
        }
      },
      {
        id: 'view-opendata',
        label: 'Switch to opendata.swiss',
        icon: 'i-lucide-lock-open',
        onSelect: () => {
          setView('opendata')
          isOpen.value = false
        }
      },
      {
        id: 'role-public',
        label: 'View as public user',
        icon: 'i-lucide-globe',
        onSelect: () => {
          setRole('public')
          isOpen.value = false
        }
      },
      {
        id: 'role-denise',
        label: 'View as Denise (data provider)',
        icon: 'i-lucide-users',
        onSelect: () => {
          setRole('denise')
          isOpen.value = false
        }
      }
    ]
  })

  return list
})

// Search the database while typing (debounced)
watchDebounced(query, async (value) => {
  const term = value.trim()
  if (term.length < 2) {
    results.value = []
    return
  }
  isSearching.value = true
  const result = await search({ q: term, pageSize: 6 })
  isSearching.value = false
  results.value = (result?.rows ?? []).map(row => ({
    id: row.id,
    title: row.title,
    publisherName: row.publisherName,
    // The icon of the type, as everywhere else the entry is linked
    icon: getTypeIcon({ type: row.type, conceptKind: row.conceptKind ?? undefined })
  }))
}, { debounce: 250 })

watch(isOpen, (open) => {
  if (!open) {
    query.value = ''
    results.value = []
  }
})

defineShortcuts({
  meta_k: () => {
    isOpen.value = !isOpen.value
  },
  ctrl_k: () => {
    isOpen.value = !isOpen.value
  }
})
</script>

<template>
  <UModal
    v-model:open="isOpen"
    title="Search and navigate"
    description="Type to search the catalogue, or choose a page or action."
    :ui="{ content: 'sm:max-w-xl' }"
  >
    <template #body>
      <UCommandPalette
        v-model:search-term="query"
        :groups="groups"
        :loading="isSearching"
        placeholder="Search entries, pages and actions…"
        ignore-filter
        class="h-80"
        autofocus
      />
    </template>
  </UModal>
</template>
