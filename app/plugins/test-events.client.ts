// Records page views as task events for the usability tests (no third-party analytics).
// The event type is derived from the route so that the evaluation can show which pages a
// participant visited during a scenario.
import { useTestEvents } from '~/composables/useTestEvents'

export default defineNuxtPlugin((nuxtApp) => {
  const { track, flush } = useTestEvents()
  const { adoptFromUrl } = useTestSession()

  // A ?session=T3 link sets the test session
  adoptFromUrl()
  flush()

  nuxtApp.hook('page:finish', () => {
    const route = nuxtApp.$router.currentRoute.value
    const path = route.path

    if (path.startsWith('/catalogue/')) {
      track({ type: 'entry-opened', itemId: path.replace('/catalogue/', '') })
      return
    }
    if (path === '/search') {
      track({ type: 'search', detail: String(route.query.q ?? '') })
      return
    }
    if (path === '/publish/new') {
      track({ type: 'entry-wizard-opened' })
      return
    }
    if (path === '/showcases/submit') {
      track({ type: 'showcase-form-opened' })
    }
  })
})
