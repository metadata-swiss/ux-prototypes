<script setup lang="ts">
// "On this page" as the table of contents of the Swiss federal design system (detail page with anchor navigation,
// decision of the project owner 20 November 2026, replaces the horizontal anchor bar of E11): a box in the right
// column with one line per section; the section being read has a red line on the left. On large screens the box
// sticks to the top of the window while scrolling.
// A click scrolls smoothly to the section (instantly with "reduce motion"), moves the keyboard focus there and
// keeps the address with the anchor. The lines have no icon (project owner, 9 December 2026).
const props = defineProps<{
  sections: { id: string, label: string }[]
}>()

const activeId = ref<string>()
const prefersReducedMotion = usePreferredReducedMotion()

/** While a click scrolls to its section, the scroll position does not change the active line (no flicker) */
let scrollingTo: string | undefined
let releaseTimer: ReturnType<typeof setTimeout> | undefined

/** The section whose top has passed the upper part of the window is the one being read */
function updateActive() {
  if (scrollingTo) {
    return
  }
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

function release() {
  scrollingTo = undefined
  clearTimeout(releaseTimer)
}

function goTo(event: MouseEvent, id: string) {
  const element = document.getElementById(id)
  // Let the browser handle new tabs (Ctrl/Cmd click) and missing sections
  if (!element || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) {
    return
  }
  event.preventDefault()
  activeId.value = id
  scrollingTo = id
  clearTimeout(releaseTimer)
  // "scrollend" is not available in every browser; the timer is the fallback
  releaseTimer = setTimeout(release, 1200)

  element.scrollIntoView({ behavior: prefersReducedMotion.value === 'reduce' ? 'auto' : 'smooth', block: 'start' })
  history.replaceState(history.state, '', `#${id}`)
  // Screen readers and keyboard users continue in the section (sections are not focusable on their own)
  if (!element.hasAttribute('tabindex')) {
    element.setAttribute('tabindex', '-1')
  }
  element.focus({ preventScroll: true })
}

onMounted(updateActive)
useEventListener('scroll', useThrottleFn(updateActive, 100), { passive: true })
useEventListener('scrollend', () => {
  if (scrollingTo) {
    release()
    updateActive()
  }
}, { passive: true })
onBeforeUnmount(() => clearTimeout(releaseTimer))
watch(() => props.sections, updateActive)
</script>

<template>
  <nav aria-label="On this page" class="bg-default p-6 shadow-lg">
    <p class="mb-3 text-lg font-bold text-highlighted">
      On this page
    </p>
    <ul>
      <li v-for="section in sections" :key="section.id">
        <!-- A plain anchor instead of ULink: the router would jump to the section before the smooth scroll starts -->
        <a
          :href="`#${section.id}`"
          :aria-current="activeId === section.id ? 'location' : undefined"
          class="flex items-center gap-3 border-b border-default border-s-[3px] py-2.5 ps-3 pe-2 transition-colors hover:text-primary"
          :class="activeId === section.id ? 'border-s-primary text-highlighted' : 'border-s-transparent text-toned'"
          @click="goTo($event, section.id)"
        >
          <span>{{ section.label }}</span>
        </a>
      </li>
    </ul>
  </nav>
</template>
