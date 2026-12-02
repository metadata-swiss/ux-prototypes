<script setup lang="ts">
import type { CatalogItem, RelationType, Showcase } from '~/types/catalog'
import { relationTypes, resourceIcons } from '~/data/vocabularies'

// Prototype F · Relationships as a graph (FR-08, opportunity area OA-5).
// Reference: context/sources/Layouts/metadata-swiss-1c-detail-jeu-de-donnees (1).html, section
// "Où se situe ce jeu de données": four lanes (code lists and standards / datasets and services / APIs /
// showcases), the current entry marked "You are here", solid lines for stored (direct) relationships and
// dashed lines for derived ones ("used by", "provides data for", showcases that use the entry).
// Plain SVG instead of a chart library: the layout is fixed and small, and every node is a keyboard link.
const props = defineProps<{
  item: CatalogItem
  showcases: Showcase[]
}>()

const { getRelations, getTypeLabel, getTypeIcon } = useCatalog()

type Lane = 0 | 1 | 2 | 3
const LANES = ['Code lists & standards', 'Datasets & services', 'APIs', 'Showcases']
const LANE_X = [10, 230, 450, 670]
const NODE_W = 200
const NODE_H = 52
const GAP = 14
const TOP = 48

const DERIVED: RelationType[] = ['usedBy', 'serves', 'replacedBy']

function laneOf(entry: Pick<CatalogItem, 'type'>): Lane {
  if (entry.type === 'concept') {
    return 0
  }
  if (entry.type === 'dataservice') {
    return 2
  }
  return 1
}

interface Node {
  id: string
  lane: Lane
  title: string
  subtitle: string
  /** Icon of the resource type, the same as everywhere else the resource is linked */
  icon: string
  to: string
  current?: boolean
  relation?: string
  derived?: boolean
  x: number
  y: number
}

/** Client-side navigation for a normal click; Ctrl/Cmd/Shift or middle click keep the browser behaviour */
function openNode(event: MouseEvent, to: string) {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
    return
  }
  event.preventDefault()
  navigateTo(to)
}

/** Shortens a title so that it fits into a node (SVG text does not wrap) */
function shorten(text: string, max = 30) {
  return text.length > max ? `${text.slice(0, max - 1).trim()}…` : text
}

const nodes = computed<Node[]>(() => {
  const raw: Omit<Node, 'x' | 'y'>[] = [
    { id: props.item.id, lane: laneOf(props.item), title: props.item.title, subtitle: 'You are here', icon: getTypeIcon(props.item), to: `/catalogue/${props.item.id}`, current: true },
    ...getRelations(props.item).map(relation => ({
      id: relation.item.id,
      lane: laneOf(relation.item),
      title: relation.item.title,
      subtitle: `${relationTypes[relation.type].label} · ${getTypeLabel(relation.item)}`,
      icon: getTypeIcon(relation.item),
      to: `/catalogue/${relation.item.id}`,
      relation: relationTypes[relation.type].label,
      derived: DERIVED.includes(relation.type)
    })),
    ...props.showcases.map(showcase => ({
      id: showcase.id,
      lane: 3 as Lane,
      title: showcase.title,
      subtitle: 'Uses this data · Showcase',
      icon: resourceIcons.showcase,
      to: `/showcases/${showcase.id}`,
      relation: 'Uses this data',
      derived: true
    }))
  ]
  // De-duplicate (an entry can be related in two ways) and stack the nodes per lane
  const seen = new Set<string>()
  const unique = raw.filter(node => !seen.has(node.id) && seen.add(node.id))
  const perLane: number[] = [0, 0, 0, 0]
  return unique.map((node) => {
    const index = perLane[node.lane]!++
    return { ...node, x: LANE_X[node.lane]!, y: TOP + index * (NODE_H + GAP) }
  })
})

const current = computed(() => nodes.value.find(node => node.current)!)
const others = computed(() => nodes.value.filter(node => !node.current))
const height = computed(() => Math.max(...nodes.value.map(node => node.y + NODE_H), TOP + NODE_H) + 16)

/** Curved line from the current entry to a related node */
function path(target: Node) {
  const from = current.value
  const sameLane = target.lane === from.lane
  const fromX = sameLane ? from.x + NODE_W : (target.x > from.x ? from.x + NODE_W : from.x)
  const toX = sameLane ? target.x + NODE_W : (target.x > from.x ? target.x : target.x + NODE_W)
  const fromY = from.y + NODE_H / 2
  const toY = target.y + NODE_H / 2
  const bend = sameLane ? 40 : (toX - fromX) / 2
  return `M ${fromX} ${fromY} C ${fromX + bend} ${fromY}, ${toX - (sameLane ? -40 : bend)} ${toY}, ${toX} ${toY}`
}

const summary = computed(() => `Relationship graph of “${props.item.title}”: ${others.value.length} related entries. ${others.value.map(node => `${node.relation}: ${node.title}`).join('; ')}`)
</script>

<template>
  <div class="flex flex-col gap-3">
    <div
      class="overflow-x-auto rounded-lg border border-default bg-elevated/25"
      tabindex="0"
      role="region"
      aria-label="Relationship graph, scrolls sideways on small screens"
    >
      <svg
        :viewBox="`0 0 880 ${height}`"
        :height="height"
        class="block min-w-[720px] w-full"
        role="group"
        :aria-label="summary"
      >
        <!-- lane headings -->
        <text
          v-for="(lane, index) in LANES"
          :key="lane"
          :x="LANE_X[index]! + NODE_W / 2"
          y="26"
          text-anchor="middle"
          class="fill-(--ui-text-muted) text-[12px] font-medium"
        >{{ lane }}</text>

        <!-- lines -->
        <path
          v-for="node in others"
          :key="`line-${node.id}`"
          :d="path(node)"
          fill="none"
          class="stroke-(--ui-border-accented)"
          stroke-width="1.5"
          :stroke-dasharray="node.derived ? '5 4' : undefined"
        />

        <!-- nodes -->
        <a
          v-for="node in nodes"
          :key="node.id"
          :href="node.to"
          class="group outline-none"
          :aria-label="node.current ? `${node.title} (you are here)` : `${node.title}, ${node.subtitle}`"
          @click="openNode($event, node.to)"
        >
          <rect
            :x="node.x"
            :y="node.y"
            :width="NODE_W"
            :height="NODE_H"
            rx="8"
            :class="node.current
              ? 'fill-(--ui-primary) stroke-(--ui-primary)'
              : 'fill-(--ui-bg) stroke-(--ui-border-accented) group-hover:stroke-(--ui-primary) group-focus-visible:stroke-(--ui-primary)'"
            :stroke-width="node.current ? 2 : 1.5"
          />
          <!-- The type icon (an icon font cannot be drawn in SVG directly, hence foreignObject) -->
          <foreignObject
            :x="node.x + 10"
            :y="node.y + 9"
            width="16"
            height="16"
            aria-hidden="true"
          >
            <UIcon :name="node.icon" class="block size-4" :class="node.current ? 'text-inverted' : 'text-muted'" />
          </foreignObject>
          <text
            :x="node.x + 31"
            :y="node.y + 21"
            :class="node.current ? 'fill-(--ui-text-inverted) text-[12px] font-semibold' : 'fill-(--ui-text-highlighted) text-[12px] font-medium'"
          >{{ shorten(node.title, 27) }}</text>
          <text
            :x="node.x + 10"
            :y="node.y + 39"
            :class="node.current ? 'fill-(--ui-text-inverted) text-[11px]' : 'fill-(--ui-text-muted) text-[11px]'"
          >{{ shorten(node.subtitle, 34) }}</text>
        </a>
      </svg>
    </div>

    <div class="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted">
      <span class="flex items-center gap-1.5">
        <svg width="28" height="6" aria-hidden="true"><line
          x1="0"
          y1="3"
          x2="28"
          y2="3"
          class="stroke-(--ui-border-accented)"
          stroke-width="1.5"
        /></svg>
        Direct relationship (described in this entry)
      </span>
      <span class="flex items-center gap-1.5">
        <svg width="28" height="6" aria-hidden="true"><line
          x1="0"
          y1="3"
          x2="28"
          y2="3"
          class="stroke-(--ui-border-accented)"
          stroke-width="1.5"
          stroke-dasharray="5 4"
        /></svg>
        Used by / provides data for (described in the other entry)
      </span>
      <span class="flex items-center gap-1.5">
        <span class="inline-block size-3 rounded-sm bg-primary" aria-hidden="true" />
        You are here
      </span>
    </div>
  </div>
</template>
