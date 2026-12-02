<script setup lang="ts">
// "Use it in your code" (USER-RESEARCH finding 4: access is rarely possible with one click, repeated wish for API
// access): copyable examples in curl, Python and R for a file or an API endpoint.
const props = defineProps<{
  url: string
  format: string
  /** 'file' reads a download, 'api' calls an endpoint */
  kind: 'file' | 'api'
}>()

const { copy, copied } = useClipboard({ copiedDuring: 2000 })

type Language = 'curl' | 'python' | 'r'
const language = ref<Language>('python')

const tabs = [
  { label: 'Python', value: 'python' },
  { label: 'R', value: 'r' },
  { label: 'curl', value: 'curl' }
]

const fileName = computed(() => props.url.split('/').pop()?.split('?')[0] || 'data')
const isTable = computed(() => ['CSV', 'XLSX', 'XLS'].includes(props.format))
const isJson = computed(() => ['JSON', 'GeoJSON', 'JSON-LD'].includes(props.format) || props.kind === 'api')
const separator = computed(() => props.format === 'CSV' ? ';' : ',')

const snippets = computed<Record<Language, string>>(() => {
  const url = props.url
  if (props.kind === 'api') {
    return {
      curl: `curl -H "Accept: application/json" "${url}"`,
      python: `import requests\n\nresponse = requests.get("${url}", headers={"Accept": "application/json"})\nresponse.raise_for_status()\ndata = response.json()`,
      r: `library(httr2)\n\ndata <- request("${url}") |>\n  req_headers(Accept = "application/json") |>\n  req_perform() |>\n  resp_body_json()`
    }
  }
  return {
    curl: `curl -L -o "${fileName.value}" "${url}"`,
    python: isTable.value
      ? props.format === 'CSV'
        ? `import pandas as pd\n\n# Check the separator in the preview (often ";" in Switzerland)\ndata = pd.read_csv("${url}", sep="${separator.value}")`
        : `import pandas as pd\n\ndata = pd.read_excel("${url}")`
      : isJson.value
        ? `import requests\n\ndata = requests.get("${url}").json()`
        : `import requests\n\nwith open("${fileName.value}", "wb") as file:\n    file.write(requests.get("${url}").content)`,
    r: isTable.value
      ? props.format === 'CSV'
        ? `data <- read.csv("${url}", sep = "${separator.value}", encoding = "UTF-8")`
        : `library(readxl)\n\ndownload.file("${url}", "${fileName.value}", mode = "wb")\ndata <- read_excel("${fileName.value}")`
      : isJson.value
        ? `library(jsonlite)\n\ndata <- fromJSON("${url}")`
        : `download.file("${url}", "${fileName.value}", mode = "wb")`
  }
})
</script>

<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <UTabs
        v-model="language"
        :items="tabs"
        :content="false"
        size="xs"
        aria-label="Programming language"
      />
      <UButton
        :label="copied ? 'Copied' : 'Copy'"
        :icon="copied ? 'i-lucide-check' : 'i-lucide-copy'"
        color="neutral"
        variant="ghost"
        size="sm"
        @click="copy(snippets[language])"
      />
    </div>
    <pre
      class="overflow-x-auto rounded-lg border border-default bg-elevated/50 p-4 font-mono text-xs leading-relaxed text-default"
      tabindex="0"
      role="region"
      :aria-label="`Code example in ${tabs.find(tab => tab.value === language)?.label}`"
    ><code>{{ snippets[language] }}</code></pre>
  </div>
</template>
