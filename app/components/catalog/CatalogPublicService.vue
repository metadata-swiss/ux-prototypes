<script setup lang="ts">
import type { CatalogItem } from '~/types/catalog'
import { channelKinds, resourceIcons } from '~/data/vocabularies'

// "How to use this service" for public services (prototype B, step 4): the channels through which the service is
// offered, each with the channel icon and a link to its sub-page (team workshop, November 2026: channels get an
// "embedded subpage" like the distribution). Without channels, the online service address is shown as before.
const props = defineProps<{
  item: CatalogItem
}>()

const { getOrganization } = useCatalog()
const publisher = computed(() => getOrganization(props.item.publisherId))
const online = computed(() => props.item.channels?.find(channel => channel.kind === 'online'))
const serviceUrl = computed(() => online.value?.url ?? props.item.serviceUrl)
</script>

<template>
  <section id="data-access" aria-labelledby="service-title" class="flex scroll-mt-14 flex-col gap-4">
    <h2 id="service-title" class="flex items-center gap-2 text-lg font-semibold text-highlighted">
      <UIcon :name="resourceIcons.channel" class="size-5 shrink-0 text-muted" />
      {{ item.channels?.length ? 'How to use this service' : 'Online service' }}
    </h2>

    <p class="text-sm text-muted">
      This service is offered by {{ publisher?.name }}. It is available for: <span class="text-default">{{ item.spatial }}</span>.
    </p>

    <ul v-if="item.channels?.length" class="divide-y divide-default rounded-lg border border-default">
      <li v-for="channel in item.channels" :key="channel.id" class="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div class="flex min-w-0 flex-1 items-start gap-3">
          <UBadge
            :label="channelKinds[channel.kind].label"
            color="neutral"
            variant="outline"
            class="mt-0.5 shrink-0"
          />
          <div class="min-w-0">
            <ULink
              :to="`/catalogue/${item.id}/channels/${channel.id}`"
              class="inline-flex items-start gap-1.5 font-medium text-highlighted hover:underline"
            >
              <UIcon :name="resourceIcons.channel" class="mt-0.5 size-4 shrink-0 text-muted" />
              {{ channel.title }}
            </ULink>
            <p class="text-sm text-muted">
              {{ [channel.fee, channel.processingTime].filter(Boolean).join(' · ') }}
            </p>
          </div>
        </div>
        <UButton
          v-if="channel.url"
          label="Go to the online service"
          trailing-icon="i-lucide-external-link"
          :to="channel.url"
          target="_blank"
          external
          class="self-start sm:self-center"
        />
        <UButton
          v-else
          label="Details"
          trailing-icon="i-lucide-arrow-right"
          :to="`/catalogue/${item.id}/channels/${channel.id}`"
          color="neutral"
          variant="outline"
          class="self-start sm:self-center"
        />
      </li>
    </ul>

    <div v-else-if="serviceUrl">
      <UButton
        label="Go to the online service"
        trailing-icon="i-lucide-external-link"
        :to="serviceUrl"
        target="_blank"
        external
      />
    </div>

    <p v-if="serviceUrl" class="text-xs text-dimmed">
      The online service is offered by the publisher. You will leave metadata.swiss.
    </p>
  </section>
</template>
