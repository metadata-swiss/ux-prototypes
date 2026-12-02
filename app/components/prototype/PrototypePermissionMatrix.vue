<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { BriefRole } from '~/data/permissions'
import { briefRoles, permissions } from '~/data/permissions'

// Permission matrix from the UX brief (context/sources/Layouts/context/UX brief.docx).
// Shows which role may do what and marks the role that is currently simulated.
const { role } = usePrototype()

const roleKeys = Object.keys(briefRoles) as BriefRole[]

const currentBriefRole = computed<BriefRole | undefined>(() =>
  roleKeys.find(key => briefRoles[key].prototypeRole === role.value)
)

interface MatrixRow {
  id: string
  label: string
  note?: string
  allowed: Record<BriefRole, boolean>
}

const rows = computed<MatrixRow[]>(() => permissions.map(permission => ({
  id: permission.id,
  label: permission.label,
  note: permission.note,
  allowed: Object.fromEntries(roleKeys.map(key => [key, permission.allowed.includes(key)])) as Record<BriefRole, boolean>
})))

const columns = computed<TableColumn<MatrixRow>[]>(() => [
  {
    accessorKey: 'label',
    header: 'Action',
    meta: { class: { th: 'text-start', td: 'text-start' } },
    cell: ({ row }) => h('div', { class: 'flex flex-col' }, [
      h('span', { class: 'font-medium text-highlighted' }, row.original.label),
      ...(row.original.note ? [h('span', { class: 'text-xs text-dimmed' }, row.original.note)] : [])
    ])
  },
  ...roleKeys.map(key => ({
    id: key,
    header: briefRoles[key].label,
    cell: ({ row }: { row: { original: MatrixRow } }) => h('div', { class: 'flex justify-center' }, [
      h(resolveComponent('UIcon'), {
        name: row.original.allowed[key] ? 'i-lucide-check' : 'i-lucide-minus',
        class: row.original.allowed[key] ? 'size-4 text-success' : 'size-4 text-dimmed'
      })
    ])
  }))
])
</script>

<template>
  <UCard>
    <template #header>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="font-semibold text-highlighted">
          Roles and permissions
        </h2>
        <UBadge
          v-if="currentBriefRole"
          :label="`You are: ${briefRoles[currentBriefRole].label}`"
          color="primary"
          variant="subtle"
          size="sm"
        />
      </div>
    </template>

    <p class="mb-4 text-sm text-muted">
      From the UX brief. The prototype simulates these roles with the role switcher; the badge shows
      the role you are currently viewing.
    </p>

    <p class="mb-2 text-xs text-dimmed lg:hidden">
      Scroll sideways to see all roles.
    </p>

    <div
      class="overflow-x-auto"
      tabindex="0"
      role="region"
      aria-label="Permission matrix, scrollable"
    >
      <UTable
        tabindex="0"
        :data="rows"
        :columns="columns"
        :ui="{ th: 'text-center', td: 'text-center' }"
      />
    </div>

    <p class="mt-4 text-xs text-dimmed">
      “Manage users” and “Assign roles” are not part of the prototype. The brief also mentions a
      “delegated management” flag for individual entries; it is not modelled in the mock data.
    </p>
  </UCard>
</template>
