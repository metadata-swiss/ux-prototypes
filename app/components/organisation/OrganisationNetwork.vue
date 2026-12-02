<script setup lang="ts">
import type { Organization } from '~/types/catalog'
import { adminLevels } from '~/data/vocabularies'

// Network view of the organisation hierarchy (FR-31).
// Reference: context/sources/Layouts/opendata-organisationen.html, "Netzwerkansicht (Knowledge Graph)".
// The graph is drawn as SVG so that it works without a charting library and in the static build.
interface GraphNode {
  id: string
  name: string
  level: Organization['level']
  count: number
  depth: number
  x: number
  y: number
  width: number
  height: number
}

const props = defineProps<{
  /** Root organisations with their sub-units */
  groups: (Organization & { count: number, children: (Organization & { count: number })[] })[]
}>()

const NODE_HEIGHT = 52
const CHILD_HEIGHT = 44
const GAP_X = 32
const GAP_Y = 28
const PADDING = 20
/** Root organisations per row; keeps the graph readable without horizontal scrolling */
const COLUMNS = 4

/** Width of a node depends on the length of its name */
function nodeWidth(name: string, depth: number) {
  const base = depth === 0 ? 200 : 180
  return Math.min(base + Math.max(0, name.length - 16) * 3, 260)
}

const layout = computed(() => {
  const nodes: GraphNode[] = []
  const links: { from: GraphNode, to: GraphNode }[] = []

  // Column width is the widest node in the whole graph, so that the grid stays aligned
  const columnWidth = Math.max(
    ...props.groups.map(group => Math.max(
      nodeWidth(group.name, 0),
      ...group.children.map(child => nodeWidth(child.name, 1))
    )),
    200
  )

  let rowY = PADDING
  let rowHeight = 0

  props.groups.forEach((group, index) => {
    const column = index % COLUMNS
    if (column === 0 && index > 0) {
      rowY += rowHeight + GAP_Y
      rowHeight = 0
    }

    const x = PADDING + column * (columnWidth + GAP_X)
    const root: GraphNode = {
      id: group.id,
      name: group.name,
      level: group.level,
      count: group.count,
      depth: 0,
      x,
      y: rowY,
      width: columnWidth,
      height: NODE_HEIGHT
    }
    nodes.push(root)

    let childY = rowY + NODE_HEIGHT + 14
    for (const child of group.children) {
      const node: GraphNode = {
        id: child.id,
        name: child.name,
        level: child.level,
        count: child.count,
        depth: 1,
        x: x + 14,
        y: childY,
        width: columnWidth - 14,
        height: CHILD_HEIGHT
      }
      nodes.push(node)
      links.push({ from: root, to: node })
      childY += CHILD_HEIGHT + 10
    }

    rowHeight = Math.max(rowHeight, childY - rowY)
  })

  const rows = Math.ceil(props.groups.length / COLUMNS)
  return {
    nodes,
    links,
    width: PADDING * 2 + COLUMNS * columnWidth + (COLUMNS - 1) * GAP_X,
    height: rowY + rowHeight + PADDING,
    rows
  }
})

/** Colour per administrative level, using the semantic colours of the design system */
const levelClass: Record<Organization['level'], string> = {
  federal: 'text-primary',
  cantonal: 'text-info',
  communal: 'text-success',
  other: 'text-muted'
}

const hovered = ref<string | undefined>()
</script>

<template>
  <div class="flex flex-col gap-3">
    <p class="flex items-start gap-2 text-sm text-muted">
      <UIcon name="i-lucide-network" class="mt-0.5 size-4 shrink-0" />
      <span>
        Parent and sub-organisations at a glance. The colour shows the administrative level; the number
        is the count of published entries.
      </span>
    </p>

    <div
      class="overflow-x-auto rounded-lg border border-default bg-elevated/20 p-2"
      tabindex="0"
      role="region"
      aria-label="Organisation network, scrollable"
    >
      <svg
        :viewBox="`0 0 ${layout.width} ${layout.height}`"
        :style="{ minWidth: `${Math.min(layout.width, 900)}px` }"
        class="h-auto w-full"
        role="img"
        aria-label="Network of organisations and their sub-units"
      >
        <!-- Links first, so that the nodes are drawn on top -->
        <g v-for="link in layout.links" :key="`${link.from.id}-${link.to.id}`">
          <path
            :d="`M ${link.from.x + 20} ${link.from.y + link.from.height} L ${link.from.x + 20} ${link.to.y + link.to.height / 2} L ${link.to.x} ${link.to.y + link.to.height / 2}`"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            class="text-muted opacity-50"
          />
        </g>

        <g
          v-for="node in layout.nodes"
          :key="node.id"
          data-organisation-node
          class="cursor-pointer"
          @mouseenter="hovered = node.id"
          @mouseleave="hovered = undefined"
        >
          <rect
            :x="node.x"
            :y="node.y"
            :width="node.width"
            :height="node.height"
            rx="8"
            fill="currentColor"
            :class="[levelClass[node.level], hovered === node.id ? 'opacity-20' : 'opacity-10']"
          />
          <rect
            :x="node.x"
            :y="node.y"
            :width="node.width"
            :height="node.height"
            rx="8"
            fill="none"
            stroke="currentColor"
            :stroke-width="hovered === node.id ? 2 : 1.2"
            :class="levelClass[node.level]"
          />

          <text
            :x="node.x + 12"
            :y="node.y + (node.depth === 0 ? 22 : 19)"
            :class="['fill-current text-[14px] font-semibold', levelClass[node.level]]"
          >
            {{ node.name.length > 30 ? `${node.name.slice(0, 29)}…` : node.name }}
          </text>
          <text
            :x="node.x + 12"
            :y="node.y + (node.depth === 0 ? 40 : 35)"
            class="fill-current text-[12px] text-muted"
          >
            {{ adminLevels[node.level].label }} · {{ formatNumber(node.count) }} {{ node.count === 1 ? 'entry' : 'entries' }}
          </text>

          <!-- The whole node is a link to the organisation page -->
          <a :href="`/organisations/${node.id}`" :aria-label="`Open ${node.name}`">
            <rect
              :x="node.x"
              :y="node.y"
              :width="node.width"
              :height="node.height"
              rx="8"
              fill="transparent"
            />
          </a>
        </g>
      </svg>
    </div>

    <p class="text-xs text-dimmed">
      {{ layout.nodes.length }} organisations in {{ layout.rows }} rows,
      {{ layout.links.length }} parent/sub-unit relations.
      Scroll sideways if the network is wider than the screen.
    </p>
  </div>
</template>
