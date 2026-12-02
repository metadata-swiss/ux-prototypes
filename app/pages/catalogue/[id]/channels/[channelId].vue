<script setup lang="ts">
import { channelKinds, languages as languageLabels, resourceIcons } from '~/data/vocabularies'

// Sub-resource page "Channel" of a public service (team workshop, November 2026: channels get an "embedded subpage"
// like the distribution). One way of using the service – online, at the counter, by phone or by post – with what
// it costs, how long it takes and in which languages it is offered. Fictional data (app/data/catalog.ts).
definePageMeta({ layout: 'portal' })

const route = useRoute()
const channelId = String(route.params.channelId)
const { item } = await useSubresourceEntry('Channel not found')

const channel = computed(() => item.value.channels?.find(entry => entry.id === channelId))
if (!channel.value) {
  throw createError({ statusCode: 404, statusMessage: 'Channel not found' })
}

useSeoMeta({ title: () => `${channel.value?.title ?? 'Channel'} – ${item.value.title}` })

const kind = computed(() => channelKinds[channel.value!.kind])
const others = computed(() => (item.value.channels ?? []).filter(entry => entry.id !== channelId))

const rows = computed(() => {
  const entry = channel.value!
  return [
    { label: 'Channel', value: kind.value.label },
    { label: 'Where', value: entry.location },
    { label: 'Opening hours', value: entry.openingHours },
    { label: 'Costs', value: entry.fee },
    { label: 'Processing time', value: entry.processingTime },
    { label: 'Languages', value: entry.languages?.map(code => languageLabels[code].label).join(', ') },
    { label: 'Available for', value: item.value.spatial }
  ].filter(row => row.value)
})

const headerLinks = computed(() => channel.value?.url
  ? [{ label: 'Go to the online service', trailingIcon: 'i-lucide-external-link', to: channel.value.url, target: '_blank', external: true }]
  : [])
</script>

<template>
  <CatalogSubpage
    v-if="channel"
    :item="item"
    :title="channel.title"
    :description="channel.description"
    :icon="resourceIcons.channel"
    kind="Channel"
    back-anchor="data-access"
    :links="headerLinks"
  >
    <template #header>
      <div class="mt-4 flex flex-wrap items-center gap-3">
        <UBadge :label="kind.label" color="neutral" variant="outline" />
        <span class="text-sm text-muted">{{ kind.description }}</span>
      </div>
    </template>

    <section aria-labelledby="channel-details" class="flex flex-col gap-4">
      <h2 id="channel-details" class="text-lg font-semibold text-highlighted">
        About this channel
      </h2>
      <dl class="grid grid-cols-1 gap-x-6 gap-y-3 rounded-lg border border-default p-4 text-sm sm:grid-cols-[12rem_1fr]">
        <template v-for="row in rows" :key="row.label">
          <dt class="font-medium text-toned">
            {{ row.label }}
          </dt>
          <dd class="min-w-0 text-muted">
            {{ row.value }}
          </dd>
        </template>
      </dl>
      <p v-if="channel.url" class="text-xs text-dimmed">
        The online service is offered by the publisher. You will leave metadata.swiss.
      </p>
    </section>

    <template v-if="others.length" #aside>
      <h2 class="font-semibold text-highlighted">
        Other channels of this service
      </h2>
      <ul class="divide-y divide-default rounded-lg border border-default">
        <li v-for="other in others" :key="other.id">
          <ULink :to="`/catalogue/${item.id}/channels/${other.id}`" class="flex items-center gap-3 p-3 hover:bg-elevated/50">
            <UIcon :name="resourceIcons.channel" class="size-4 shrink-0 text-muted" />
            <span class="min-w-0 flex-1 text-sm text-toned">{{ other.title }}</span>
            <UBadge
              :label="channelKinds[other.kind].label"
              color="neutral"
              variant="outline"
              size="sm"
            />
          </ULink>
        </li>
      </ul>
    </template>
  </CatalogSubpage>
</template>
