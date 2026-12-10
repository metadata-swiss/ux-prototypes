// Menus and lists (select, select menu, dropdown menu …) move the focus to the option under the mouse, and the browser
// then shows the purple keyboard focus ring on it. With a mouse only the background should change (project owner,
// 10 December 2026). This plugin marks the last way of input on <html data-input="pointer|keyboard">; main.css hides
// the ring of options and menu items while the pointer is used. Keyboard users keep the ring (WCAG 2.4.7).
export default defineNuxtPlugin(() => {
  const root = document.documentElement
  const set = (value: 'pointer' | 'keyboard') => {
    if (root.dataset.input !== value) {
      root.dataset.input = value
    }
  }
  window.addEventListener('pointermove', () => set('pointer'), { passive: true })
  window.addEventListener('pointerdown', () => set('pointer'), { passive: true })
  window.addEventListener('keydown', () => set('keyboard'), { passive: true })
})
