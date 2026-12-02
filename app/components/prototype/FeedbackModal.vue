<script setup lang="ts">
// Feedback: stored in the local SQLite database (with page, role, view and test session), and can
// additionally be copied or sent by e-mail. Without a database it falls back to copy/e-mail only.
const { isFeedbackOpen, roleDefinition, role } = usePrototype()
const { view } = useCatalogueView()
const { session } = useTestSession()
const route = useRoute()
const toast = useToast()
const { copy } = useClipboard()

const message = ref('')
const isSending = ref(false)

const contextLines = computed(() => [
  `Page: ${route.fullPath}`,
  `Role: ${roleDefinition.value.label}`,
  `View: ${view.value}`,
  ...(session.value ? [`Test session: ${session.value}`] : []),
  `Date: ${formatDateTime(new Date().toISOString())}`
])

async function sendFeedback() {
  const text = message.value.trim()
  if (!text) {
    return
  }
  isSending.value = true
  try {
    await $fetch('/api/feedback', {
      method: 'POST',
      body: {
        kind: 'feedback',
        message: text,
        page: route.fullPath,
        role: role.value,
        view: view.value
      },
      query: session.value ? { session: session.value } : undefined
    })
    toast.add({
      title: 'Thank you for your feedback',
      description: 'It has been saved for the evaluation of this test round.',
      icon: 'i-lucide-circle-check',
      color: 'success'
    })
    message.value = ''
    isFeedbackOpen.value = false
  } catch {
    toast.add({
      title: 'Feedback could not be saved',
      description: 'Please use “Copy text” or “Send by email” instead.',
      icon: 'i-lucide-triangle-alert',
      color: 'warning'
    })
  } finally {
    isSending.value = false
  }
}

const fullText = computed(() => `${message.value.trim()}\n\n---\n${contextLines.value.join('\n')}`)

const mailto = computed(() => {
  const subject = encodeURIComponent('Feedback on the metadata.swiss prototype')
  return `mailto:?subject=${subject}&body=${encodeURIComponent(fullText.value)}`
})

async function copyFeedback() {
  await copy(fullText.value)
  toast.add({ title: 'Feedback copied', description: 'You can now paste the text, e.g. into an email or meeting notes.', icon: 'i-lucide-clipboard-check', color: 'success' })
}

watch(isFeedbackOpen, (open) => {
  if (!open) {
    message.value = ''
  }
})
</script>

<template>
  <UModal
    v-model:open="isFeedbackOpen"
    title="Feedback on the prototype"
    description="What did you notice? What is unclear, what is missing, what do you like?"
  >
    <template #body>
      <div class="space-y-4">
        <UFormField label="Your feedback" name="feedback">
          <UTextarea
            v-model="message"
            :rows="5"
            autoresize
            placeholder="e.g. “I didn’t understand what ‘restricted’ means.”"
            class="w-full"
          />
        </UFormField>

        <div class="rounded-md bg-elevated p-3 text-sm text-muted">
          <p class="mb-1 font-medium text-toned">
            Added automatically
          </p>
          <p v-for="line in contextLines" :key="line">
            {{ line }}
          </p>
        </div>
      </div>
    </template>

    <template #footer>
      <div class="flex w-full flex-wrap justify-end gap-2">
        <UButton
          label="Copy text"
          icon="i-lucide-clipboard"
          color="neutral"
          variant="outline"
          :disabled="!message.trim()"
          @click="copyFeedback"
        />
        <UButton
          label="Send by email"
          icon="i-lucide-mail"
          :to="mailto"
          :disabled="!message.trim()"
          external
        />
        <UButton
          label="Save feedback"
          icon="i-lucide-send"
          :loading="isSending"
          :disabled="!message.trim()"
          @click="sendFeedback"
        />
      </div>
    </template>
  </UModal>
</template>
