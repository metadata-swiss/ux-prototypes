<script setup lang="ts">
import type { CatalogItem } from '~/types/catalog'
import { questionStatuses } from '~/data/vocabularies'

// Questions to the publisher and their answers (FR-14). Asking needs an account (permission matrix of the
// UX brief: comments are not available to anonymous visitors); reading is open to everyone.
const props = defineProps<{
  item: CatalogItem
}>()

const { getQuestions, getUser, getOrganization } = useCatalog()
const { localQuestions, askQuestion } = useFeedback()
const { isSignedIn } = usePrototype()
const { displayName } = useAccount()
const route = useRoute()
const toast = useToast()

// Local questions live in localStorage, so they are only added after mounting (avoids hydration mismatch)
const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})

const questions = computed(() => [
  ...getQuestions(props.item.id),
  ...(isMounted.value ? localQuestions.value.filter(question => question.itemId === props.item.id) : [])
].sort((a, b) => b.date.localeCompare(a.date)))

// --- ask a question in the platform (FR-14) -----------------------------------------------------
const isFormOpen = ref(false)
const questionText = ref('')
const signInLink = computed(() => ({ path: '/sign-in', query: { redirect: `${route.path}#questions`, reason: 'comment' } }))

function submitQuestion() {
  const text = questionText.value.trim()
  if (!text) {
    return
  }
  askQuestion({
    itemId: props.item.id,
    authorName: displayName.value,
    text
  })
  questionText.value = ''
  isFormOpen.value = false
  toast.add({
    title: 'Question sent',
    description: 'The data provider has been notified. The answer will appear here for everyone.',
    icon: 'i-lucide-message-circle-question',
    color: 'success'
  })
}

function answeredBy(userId: string) {
  const user = getUser(userId)
  const organization = user?.organizationId ? getOrganization(user.organizationId) : undefined
  return user ? `${formatUserName(user)}${organization ? `, ${organization.shortName}` : ''}` : 'Publisher'
}
</script>

<template>
  <section id="questions" aria-labelledby="questions-title" class="flex scroll-mt-14 flex-col gap-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 id="questions-title" class="text-lg font-semibold text-highlighted">
        Questions and answers ({{ questions.length }})
      </h2>
      <UButton
        v-if="isSignedIn"
        label="Ask a question"
        icon="i-lucide-message-circle-question"
        color="neutral"
        variant="outline"
        size="sm"
        @click="isFormOpen = !isFormOpen"
      />
      <UButton
        v-else
        label="Sign in to ask a question"
        icon="i-lucide-log-in"
        color="neutral"
        variant="outline"
        size="sm"
        :to="signInLink"
      />
    </div>

    <UCard v-if="isFormOpen">
      <div class="flex flex-col gap-4">
        <p class="text-sm text-muted">
          Shown with your name “{{ displayName }}”. You can change it in your
          <ULink to="/account/profile" class="text-primary underline underline-offset-2 hover:decoration-2">profile</ULink>.
        </p>
        <UFormField label="Your question" required>
          <UTextarea
            v-model="questionText"
            :rows="3"
            placeholder="What would you like to know about this entry?"
            class="w-full"
          />
        </UFormField>
        <div class="flex flex-wrap items-center justify-end gap-2">
          <UButton
            label="Cancel"
            color="neutral"
            variant="ghost"
            @click="isFormOpen = false"
          />
          <UButton
            label="Send question"
            icon="i-lucide-send"
            :disabled="!questionText.trim()"
            @click="submitQuestion"
          />
        </div>
      </div>
    </UCard>

    <ul v-if="questions.length" class="flex flex-col gap-3">
      <li
        v-for="question in questions"
        :key="question.id"
        class="rounded-lg border border-default p-4 text-sm"
      >
        <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted">
          <span class="font-medium text-toned">{{ question.authorName }}</span>
          <span>· {{ formatDate(question.date) }}</span>
          <UBadge
            :label="questionStatuses[question.status].label"
            :icon="questionStatuses[question.status].icon"
            :color="questionStatuses[question.status].color"
            variant="subtle"
            size="sm"
            class="ms-auto"
          />
        </div>
        <p class="mt-2 text-default">
          {{ question.text }}
        </p>

        <div v-if="question.answer" class="mt-3 border-s-2 border-primary/40 ps-3">
          <p class="text-xs text-muted">
            Answer from {{ answeredBy(question.answer.authorId) }} · {{ formatDate(question.answer.date) }}
          </p>
          <p class="mt-1 text-default">
            {{ question.answer.text }}
          </p>
        </div>
      </li>
    </ul>

    <p v-else class="rounded-lg border border-dashed border-default p-4 text-sm text-muted">
      No questions yet. If something is unclear, ask the publisher – the answer will be shown here for everyone.
    </p>

    <p class="text-xs text-dimmed">
      Prototype: questions are stored in the test database (or in this browser without a database). In the real
      platform they are sent to the data provider and the answer is published here. Your questions are listed in your
      account under “My feedback”.
    </p>
  </section>
</template>
