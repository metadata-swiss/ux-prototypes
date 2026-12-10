<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'

// Simulated login: switch between the roles of the prototype (see usePrototype)
const props = defineProps<{
  /** Collapsed dashboard sidebar: icon only */
  collapsed?: boolean
  /** Used in the portal header: compact trigger */
  inHeader?: boolean
}>()

const { role, roleDefinition, user, setRole, isFeedbackOpen, isResetOpen } = usePrototype()

const { getUser } = useCatalog()

const roleKeys = Object.keys(prototypeRoles) as PrototypeRole[]

/** Persona illustration of the role's mock account; roles without an account keep their icon */
function roleAvatar(key: PrototypeRole) {
  const userId = prototypeRoles[key].userId
  const roleUser = userId ? getUser(userId) : undefined
  return roleUser ? { src: assetPath(roleUser.avatar), alt: '' } : undefined
}

const items = computed<DropdownMenuItem[][]>(() => [
  [
    { type: 'label', label: 'View as (simulate role)' },
    ...roleKeys.map(key => ({
      label: prototypeRoles[key].label,
      description: prototypeRoles[key].description,
      icon: roleAvatar(key) ? undefined : prototypeRoles[key].icon,
      avatar: roleAvatar(key),
      type: 'checkbox' as const,
      checked: role.value === key,
      onSelect: () => setRole(key)
    }))
  ],
  [{
    label: 'Feedback on the prototype',
    icon: 'i-lucide-message-square-text',
    onSelect: () => {
      isFeedbackOpen.value = true
    }
  }, {
    label: 'Reset demo data',
    icon: 'i-lucide-rotate-ccw',
    onSelect: () => {
      isResetOpen.value = true
    }
  }]
])

const avatar = computed(() => user.value ? { src: assetPath(user.value.avatar), alt: formatUserName(user.value) } : undefined)

/** Visible text of the trigger – the accessible name must contain it (WCAG 2.5.3) */
const visibleLabel = computed(() => {
  if (props.collapsed) {
    return undefined
  }
  if (props.inHeader) {
    // Persona name next to the picture (project owner, 30 November 2026)
    return user.value ? user.value.firstName : 'Sign in'
  }
  return roleDefinition.value.label
})

const triggerLabel = computed(() => visibleLabel.value
  ? `${visibleLabel.value} – switch role, current: ${roleDefinition.value.label}`
  : `Switch role, current: ${roleDefinition.value.label}`)
</script>

<template>
  <UDropdownMenu
    :items="items"
    :content="{ align: inHeader ? 'end' : 'center', collisionPadding: 12 }"
    :ui="{
      content: inHeader || collapsed ? 'w-72' : 'w-(--reka-dropdown-menu-trigger-width) min-w-64',
      // The current role has a light grey background (selectedItem in app.config.ts)
      itemLeadingAvatar: 'size-8'
    }"
  >
    <UButton
      :avatar="avatar"
      :icon="avatar ? undefined : roleDefinition.icon"
      :label="visibleLabel"
      :trailing-icon="collapsed ? undefined : 'i-lucide-chevron-down'"
      color="neutral"
      :variant="inHeader ? 'outline' : 'ghost'"
      :block="!inHeader"
      :square="collapsed"
      :aria-label="triggerLabel"
      class="data-[state=open]:bg-elevated"
      :class="inHeader && avatar ? 'px-2 py-1.5' : undefined"
      :ui="{
        leadingAvatar: inHeader ? 'size-8' : undefined,
        trailingIcon: inHeader ? 'text-dimmed hidden sm:inline-flex' : 'text-dimmed'
      }"
    />
  </UDropdownMenu>
</template>
