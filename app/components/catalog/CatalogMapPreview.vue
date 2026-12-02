<script setup lang="ts">
import type { MapPreview } from '~/types/catalog'

// Schematic map preview for geodata (FR-07). The prototype draws the points on a simplified
// outline of Switzerland instead of loading map tiles, so that it works as a static site.
const props = defineProps<{
  map: MapPreview
}>()

// Rough bounding box of Switzerland
const BOUNDS = { minLat: 45.8, maxLat: 47.9, minLon: 5.9, maxLon: 10.5 }

const WIDTH = 320
const HEIGHT = 200

/** Project lat/lon into the SVG viewBox */
function project(point: { lat: number, lon: number }) {
  const x = ((point.lon - BOUNDS.minLon) / (BOUNDS.maxLon - BOUNDS.minLon)) * WIDTH
  const y = HEIGHT - ((point.lat - BOUNDS.minLat) / (BOUNDS.maxLat - BOUNDS.minLat)) * HEIGHT
  return { x, y }
}

const points = computed(() => props.map.points.map(point => ({ ...point, ...project(point) })))

/** Link to an interactive map for a point (the prototype itself does not load map tiles) */
function mapLink(point: { lat: number, lon: number }) {
  return `https://www.openstreetmap.org/?mlat=${point.lat}&mlon=${point.lon}#map=13/${point.lat}/${point.lon}`
}

/** Centre of all points, for the "open all in a map" link */
const centre = computed(() => {
  const list = props.map.points
  if (!list.length) {
    return undefined
  }
  return {
    lat: list.reduce((sum, point) => sum + point.lat, 0) / list.length,
    lon: list.reduce((sum, point) => sum + point.lon, 0) / list.length
  }
})

/** OpenStreetMap link for the centre of all points */
const centreLink = computed(() => {
  const value = centre.value
  return value
    ? `https://www.openstreetmap.org/#map=8/${value.lat.toFixed(3)}/${value.lon.toFixed(3)}`
    : undefined
})

/** Simplified outline of Switzerland as lat/lon pairs, projected like the points */
const OUTLINE: [number, number][] = [
  [47.808, 8.0], [47.66, 9.5], [47.5, 9.6], [47.0, 9.6], [46.9, 10.5], [46.5, 10.45],
  [46.4, 9.0], [46.0, 8.9], [45.82, 9.0], [46.0, 8.4], [46.1, 7.0], [45.9, 6.8],
  [46.2, 6.1], [46.4, 6.0], [46.9, 6.1], [47.3, 6.9], [47.5, 7.5], [47.6, 7.6],
  [47.55, 8.5]
]

const outlinePath = computed(() => OUTLINE
  .map(([lat, lon], index) => {
    const { x, y } = project({ lat, lon })
    return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`
  })
  .join(' ') + ' Z')
</script>

<template>
  <figure class="flex flex-col gap-2">
    <div class="overflow-hidden rounded-lg border border-default bg-elevated/30">
      <svg
        :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
        class="mx-auto h-auto max-h-72 w-full"
        role="img"
        :aria-label="`Schematic map with ${points.length} ${map.label.toLowerCase()}`"
      >
        <!-- Simplified outline of Switzerland, only as orientation -->
        <path
          :d="outlinePath"
          fill="currentColor"
          stroke="currentColor"
          stroke-width="1.5"
          class="text-muted opacity-40"
        />

        <g v-for="point in points" :key="point.label">
          <circle
            :cx="point.x"
            :cy="point.y"
            r="5"
            fill="currentColor"
            stroke="currentColor"
            stroke-width="1.5"
            class="text-primary"
          />
          <title>{{ point.label }}<template v-if="point.value"> – {{ point.value }}</template></title>
        </g>
      </svg>
    </div>

    <figcaption class="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-dimmed">
      <span>
        Schematic map with {{ points.length }} of {{ map.points.length }} {{ map.label.toLowerCase() }}.
        The prototype does not load map tiles.
      </span>
      <ULink
        v-if="centreLink"
        :to="centreLink"
        target="_blank"
        external
        class="inline-flex items-center gap-1 text-primary underline underline-offset-2 hover:decoration-2"
      >
        Open in a map
        <UIcon name="i-lucide-arrow-up-right" class="size-3" />
      </ULink>
    </figcaption>

    <ul class="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
      <li v-for="point in points" :key="`legend-${point.label}`">
        <ULink
          :to="mapLink(point)"
          target="_blank"
          external
          class="flex items-center gap-1.5 hover:text-default hover:underline"
        >
          <UIcon name="i-lucide-map-pin" class="size-3.5 shrink-0 text-primary" />
          <span>{{ point.label }}<template v-if="point.value"> · {{ point.value }}</template></span>
        </ULink>
      </li>
    </ul>
  </figure>
</template>
