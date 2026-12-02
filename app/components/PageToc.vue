<script setup lang="ts">
// "On this page" as the table of contents of the Swiss federal design system (detail page with anchor navigation,
// decision of the project owner 20 November 2026, replaces the horizontal anchor bar of E11): a box in the right
// column with one line per section and a return arrow; the section being read has a red line on the left. On large
// screens the box sticks to the top of the window while scrolling.
const props = defineProps<{
  sections: { id: string, label: string }[]
}>()

const activeId = ref<string>()

/** The section whose top has passed the upper part of the window is the one being read */
function updateActive() {
  const offset = 120
  let current = props.sections[0]?.id
  for (const section of props.sections) {
    const element = document.getElementById(section.id)
    if (element && element.getBoundingClientRect().top - offset <= 0) {
      current = section.id
    }
  }
  // At the end of the page the last section counts as read, even if it is short
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
    current = props.sections.at(-1)?.id ?? current
  }
  activeId.value = current
}

onMounted(updateActive)
useEventListener('scroll', useThrottleFn(updateActive, 100), { passive: true })
watch(() => props.sections, updateActive)
</script>

<template>
  <nav aria-label="On this page" class="bg-default p-6 shadow-lg">
    <p class="mb-3 text-lg font-bold text-highlighted">
      On this page
    </p>
    <ul>
      <li v-for="section in sections" :key="section.id">
        <ULink
          raw
          :to="`#${section.id}`"
          :aria-current="activeId === section.id ? 'location' : undefined"
          class="flex items-center justify-between gap-3 border-b border-default border-s-[3px] py-2.5 ps-3 pe-2 transition-colors hover:text-primary"
          :class="activeId === section.id ? 'border-s-primary text-highlighted' : 'border-s-transparent text-toned'"
        >
          <span>{{ section.label }}</span>
          <UIcon name="i-lucide-corner-down-left" class="size-4 shrink-0 text-muted" />
        </ULink>
      </li>
    </ul>
  </nav>
</template>
