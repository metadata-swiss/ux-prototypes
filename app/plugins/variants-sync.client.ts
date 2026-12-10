// Research variants in the static build (GitHub Pages): pages are prerendered with the default variants, so the
// variants chosen on /test-session or with ?toc= (cookie md-variants) are taken over once the page is fully hydrated.
// onNuxtReady and not app:mounted: at app:mounted the page itself may still be hydrating, and a change at that moment
// would not reach it. With the dev server the server already renders the chosen variants and nothing changes.
export default defineNuxtPlugin((nuxtApp) => {
  onNuxtReady(() => {
    nuxtApp.runWithContext(() => usePrototypeVariants().syncFromCookie())
  })
})
