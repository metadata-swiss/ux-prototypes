<script setup lang="ts">
import type { Question } from '~/types/catalog'
import { questionStatuses } from '~/data/vocabularies'
import { questions } from '~/data/questions'

// Own feedback of the signed-in user (FR-14, FR-30). Reference: context/sources/Layouts/my-ogd-datauser.html
// (panel "Feedbacks") and my-mds.html ("Comments by others on my objects" for data providers).
useSeoMeta({ title: 'My feedback' })

const { user, canPublish, organization } = usePrototype()
const { getItem, getOrganizationItems, getQuestions } = useCatalog()
const { localQuestions } = useFeedback()

const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})

const firstName = computed(() => user.value?.firstName ?? '')

const myQuestions = computed<Question[]>(() => [
  ...(isMounted.value ? localQuestions.value : []),
  ...questions.filter(question => question.authorName === firstName.value)
])

// Data providers: questions that others asked about entries of the own organisation
const questionsOnMyEntries = computed(() => canPublish.value && organization.value
  ? getOrganizationItems(organization.value.id, { includeChildren: true, includeUnpublished: true })
      .flatMap(item => getQuestions(item.id).map(question => ({ ...question, itemTitle: item.title })))
      .sort((a, b) => b.date.localeCompare(a.date))
  : [])
</script>

<template>
  <UDashboardPanel id="account-feedback">
    <template #header>
      <UDashboardNavbar title="My feedback">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-col gap-6">
        <div>
          <h1 class="text-xl font-semibold text-highlighted">
            My feedback
          </h1>
          <p class="mt-1 text-sm text-muted">
            Questions you asked about entries, with their answers and current status.
          </p>
        </div>

        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              My questions ({{ myQuestions.length }})
            </h2>
          </template>
          <ul v-if="myQuestions.length" class="divide-y divide-default">
            <li v-for="question in myQuestions" :key="question.id" class="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
              <div class="flex flex-wrap items-center gap-2">
                <ULink :to="`/catalogue/${question.itemId}#questions`" class="font-medium text-toned hover:underline">
                  {{ getItem(question.itemId)?.title ?? question.itemId }}
                </ULink>
                <UBadge
                  :label="questionStatuses[question.status].label"
                  :icon="questionStatuses[question.status].icon"
                  :color="questionStatuses[question.status].color"
                  variant="subtle"
                  size="sm"
                />
                <span class="ms-auto text-xs text-muted">{{ formatDate(question.date) }}</span>
              </div>
              <p class="text-sm text-toned">
                “{{ question.text }}”
              </p>
              <p v-if="question.answer" class="border-s-2 border-success ps-3 text-sm text-muted">
                {{ question.answer.text }}
              </p>
            </li>
          </ul>
          <p v-else class="text-sm text-muted">
            You have not asked any questions yet. Use “Ask a question” on a detail page.
          </p>
        </UCard>

        <UCard v-if="questionsOnMyEntries.length">
          <template #header>
            <h2 class="font-semibold text-highlighted">
              Questions by others about entries of {{ organization?.shortName }} ({{ questionsOnMyEntries.length }})
            </h2>
          </template>
          <ul class="divide-y divide-default">
            <li v-for="question in questionsOnMyEntries" :key="question.id" class="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
              <div class="flex flex-wrap items-center gap-2">
                <ULink :to="`/catalogue/${question.itemId}#questions`" class="font-medium text-toned hover:underline">
                  {{ question.itemTitle }}
                </ULink>
                <UBadge
                  :label="questionStatuses[question.status].label"
                  :color="questionStatuses[question.status].color"
                  variant="subtle"
                  size="sm"
                />
              </div>
              <p class="text-sm text-muted">
                {{ question.authorName }}: “{{ question.text }}”
              </p>
            </li>
          </ul>
        </UCard>
      </div>
    </template>
  </UDashboardPanel>
</template>
