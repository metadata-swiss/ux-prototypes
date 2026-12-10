// Research variants in the static build (GitHub Pages): pages are prerendered with the default variants, so the
// variants chosen on /test-session (cookie md-variants) are taken over once the page is running in the browser.
// With the dev server the server already renders the chosen variants and nothing changes.
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('app:mounted', () => {
    nuxtApp.runWithContext(() => usePrototypeVariants().syncFromCookie())
  })
})
