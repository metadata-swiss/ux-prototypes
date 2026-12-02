<script setup lang="ts">
// Toolbox: small helpers offered by the platform (based on the I14Y toolbox).
// The tools are described; only the link checker points to a page that exists in the prototype.
definePageMeta({ layout: 'portal' })

useSeoMeta({ title: 'Toolbox', description: 'Helpers for preparing, checking and publishing metadata.' })

const { toolboxTools } = useCatalog()
const toast = useToast()

function openTool(tool: typeof toolboxTools[number]) {
  if (tool.url) {
    navigateTo(tool.url)
    return
  }
  toast.add({
    title: `${tool.title} is not part of the prototype`,
    description: 'The tool is described here so that stakeholders can judge whether it is needed.',
    icon: 'i-lucide-construction',
    color: 'neutral'
  })
}
</script>

<template>
  <UContainer class="pb-16">
    <UPageHeader
      title="Toolbox"
      description="Helpers for preparing, checking and publishing metadata – from schema conversion to link checking."
    />

    <UAlert
      class="mt-6"
      icon="i-lucide-flask-conical"
      color="neutral"
      variant="subtle"
      title="Prototype: the tools are described, not implemented"
      description="The toolbox shows which helpers the platform offers. Only the link checker leads to a page that exists in the prototype."
    />

    <div class="grid gap-6 py-8 sm:grid-cols-2 lg:grid-cols-3">
      <UPageCard
        v-for="tool in toolboxTools"
        :key="tool.id"
        :title="tool.title"
        :description="tool.summary"
        :icon="tool.icon"
        variant="outline"
      >
        <template #footer>
          <div class="flex flex-col gap-3">
            <dl class="grid grid-cols-1 gap-1 text-xs">
              <div class="flex gap-1">
                <dt class="shrink-0 font-medium text-toned">
                  Input:
                </dt>
                <dd class="text-muted">
                  {{ tool.input }}
                </dd>
              </div>
              <div class="flex gap-1">
                <dt class="shrink-0 font-medium text-toned">
                  Output:
                </dt>
                <dd class="text-muted">
                  {{ tool.output }}
                </dd>
              </div>
            </dl>

            <UButton
              :label="tool.url ? 'Open' : 'Details'"
              :trailing-icon="tool.url ? 'i-lucide-arrow-right' : 'i-lucide-info'"
              :color="tool.url ? 'primary' : 'neutral'"
              :variant="tool.url ? 'soft' : 'outline'"
              size="sm"
              @click="openTool(tool)"
            />
          </div>
        </template>
      </UPageCard>
    </div>

    <UCard>
      <template #header>
        <h2 class="font-semibold text-highlighted">
          Why a toolbox?
        </h2>
      </template>

      <p class="text-sm text-toned">
        Manually maintaining metadata is time-consuming and error-prone. The toolbox supports the steps
        that are easy to automate: converting schemas, profiling tables, mapping code lists, checking
        keywords and validating metadata against DCAT-AP CH. The goal is less manual work and better
        metadata quality.
      </p>
    </UCard>
  </UContainer>
</template>
