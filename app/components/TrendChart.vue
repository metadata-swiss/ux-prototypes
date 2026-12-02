<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { MonthValue } from '~/utils/trends'
import { VisArea, VisAxis, VisCrosshair, VisLine, VisTooltip, VisXYContainer } from '@unovis/vue'

// One measure over the months (FR-30 trends). One series per chart – two measures of different scale get two charts,
// never two y-axes. Hover shows the month and the value; the same numbers are available as a table.
// Unovis draws in the browser only, so the chart is wrapped in <ClientOnly> with a placeholder of the same height.
const props = withDefaults(defineProps<{
  title: string
  data: MonthValue[]
  /** e.g. "views" – used in the tooltip and the table */
  unit: string
  height?: number
  /** Start the y-axis at 0 (counts) or near the values (scores) */
  zeroBased?: boolean
}>(), {
  height: 200,
  zeroBased: true
})

type Point = MonthValue & { index: number }
const points = computed<Point[]>(() => props.data.map((entry, index) => ({ ...entry, index })))

const x = (d: Point) => d.index
const y = (d: Point) => d.value
const color = 'var(--chart-series)'

const yDomain = computed<[number, number] | undefined>(() => {
  if (props.zeroBased || !props.data.length) {
    return undefined
  }
  const values = props.data.map(entry => entry.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const pad = Math.max(1, (max - min) * 0.2)
  return [Math.floor(min - pad), Math.ceil(max + pad)]
})

function tickLabel(index: number) {
  const entry = props.data[Math.round(index)]
  return entry ? entry.label.split(' ')[0]! : ''
}

function tooltip(d: Point) {
  return `<div style="font-size:12px"><strong>${d.label}</strong><br>${formatNumber(d.value)} ${props.unit}</div>`
}

const tableColumns: TableColumn<MonthValue>[] = [
  { accessorKey: 'label', header: 'Month' },
  {
    accessorKey: 'value',
    header: () => h('span', { class: 'block text-end' }, props.unit.charAt(0).toUpperCase() + props.unit.slice(1)),
    cell: ({ row }) => h('span', { class: 'block text-end tabular-nums' }, formatNumber(row.original.value))
  }
]

const last = computed(() => props.data.at(-1))
const first = computed(() => props.data[0])
const change = computed(() => first.value && last.value && first.value.value
  ? Math.round((last.value.value - first.value.value) / first.value.value * 100)
  : undefined)
</script>

<template>
  <figure class="flex flex-col gap-2">
    <figcaption class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
      <span class="font-medium text-highlighted">{{ title }}</span>
      <span v-if="last" class="text-sm text-muted">
        {{ last.label }}: {{ formatNumber(last.value) }} {{ unit }}<template v-if="change !== undefined">
          · {{ change >= 0 ? '+' : '' }}{{ change }} % in 12 months
        </template>
      </span>
    </figcaption>

    <ClientOnly>
      <VisXYContainer
        :data="points"
        :height="height"
        :y-domain="yDomain"
        :padding="{ top: 8, right: 8 }"
        :aria-label="`${title}, chart. The same values are in the table below.`"
      >
        <!-- Straight lines between the monthly values: a smoothed curve would suggest values between the months -->
        <VisArea
          :x="x"
          :y="y"
          :color="color"
          :opacity="0.12"
          curve-type="linear"
        />
        <VisLine
          :x="x"
          :y="y"
          :color="color"
          :line-width="2"
          curve-type="linear"
        />
        <VisAxis
          type="x"
          :tick-format="tickLabel"
          :num-ticks="Math.min(12, data.length)"
          :grid-line="false"
          :tick-line="false"
        />
        <VisAxis
          type="y"
          :tick-format="(value: number) => formatNumber(value)"
          :num-ticks="4"
          :domain-line="false"
        />
        <VisCrosshair
          :x="x"
          :y="y"
          :template="tooltip"
          :color="() => color"
        />
        <VisTooltip />
      </VisXYContainer>
      <template #fallback>
        <div class="rounded-md bg-elevated/50" :style="{ height: `${height}px` }" />
      </template>
    </ClientOnly>

    <UCollapsible>
      <UButton
        label="Show the values as a table"
        icon="i-lucide-table"
        trailing-icon="i-lucide-chevron-down"
        color="neutral"
        variant="link"
        size="xs"
        class="group px-0"
        :ui="{ trailingIcon: 'group-data-[state=open]:rotate-180 transition-transform duration-200' }"
      />
      <template #content>
        <UTable
          :data="data"
          :columns="tableColumns"
          :aria-label="`${title} per month`"
          class="mt-2"
          :ui="{ th: 'py-1.5', td: 'py-1.5' }"
        />
      </template>
    </UCollapsible>
  </figure>
</template>
