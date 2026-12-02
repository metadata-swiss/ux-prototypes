<script setup lang="ts">
import type { CatalogItem } from '~/types/catalog'
import { apiTypes, linkStatuses } from '~/data/vocabularies'

// "Use the API" – type, endpoint, documentation and access conditions (prototype B, step 4, FR-09)
const props = defineProps<{
  item: CatalogItem
}>()

const toast = useToast()
const { copy } = useClipboard()

const apiType = computed(() => props.item.apiType ? apiTypes[props.item.apiType] : undefined)
const endpointStatus = computed(() => props.item.distributions.find(d => d.url === props.item.endpointUrl)?.linkStatus)

async function copyEndpoint() {
  if (!props.item.endpointUrl) {
    return
  }
  await copy(props.item.endpointUrl)
  toast.add({ title: 'Endpoint copied', icon: 'i-lucide-clipboard-check', color: 'success' })
}
</script>

<template>
  <section id="data-access" aria-labelledby="api-title" class="flex scroll-mt-14 flex-col gap-4">
    <h2 id="api-title" class="text-lg font-semibold text-highlighted">
      Use the API
    </h2>

    <div class="flex flex-col gap-4 rounded-lg border border-default p-4">
      <div v-if="apiType">
        <p class="font-medium text-highlighted">
          {{ apiType.label }}
        </p>
        <p class="text-sm text-muted">
          {{ apiType.description }}
        </p>
      </div>

      <div v-if="item.endpointUrl">
        <p class="mb-1 text-sm font-medium text-toned">
          Endpoint
        </p>
        <div class="flex items-center gap-2">
          <code class="min-w-0 flex-1 truncate rounded-md bg-elevated px-3 py-2 font-mono text-sm text-default">{{ item.endpointUrl }}</code>
          <UButton
            icon="i-lucide-copy"
            color="neutral"
            variant="outline"
            aria-label="Copy endpoint"
            @click="copyEndpoint"
          />
        </div>
        <p v-if="endpointStatus" class="mt-1 flex items-center gap-1 text-xs text-muted">
          <UIcon :name="linkStatuses[endpointStatus].icon!" class="size-3.5 shrink-0" />
          {{ linkStatuses[endpointStatus].label }} at the last automatic check
        </p>
      </div>

      <div>
        <p class="text-sm font-medium text-toned">
          Access conditions
        </p>
        <p class="text-sm text-muted">
          {{ item.accessNote ?? 'No registration required. You can use the API right away.' }}
        </p>
      </div>

      <div class="flex flex-wrap gap-2">
        <UButton
          v-if="item.documentationUrl"
          label="Read the documentation"
          icon="i-lucide-book-open"
          :to="item.documentationUrl"
          target="_blank"
          external
        />
        <UButton
          v-if="item.endpointUrl"
          label="Open endpoint"
          icon="i-lucide-external-link"
          :to="item.endpointUrl"
          target="_blank"
          external
          color="neutral"
          variant="outline"
        />
      </div>

      <!-- Copyable examples (USER-RESEARCH finding 4: wish for API access) -->
      <div v-if="item.endpointUrl" class="border-t border-default pt-4">
        <p class="mb-2 text-sm font-medium text-toned">
          Use it in your code
        </p>
        <CatalogCodeSnippets :url="item.endpointUrl" format="API" kind="api" />
      </div>
    </div>
  </section>
</template>
