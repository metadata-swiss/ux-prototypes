// Variants for open research questions (context/USER-RESEARCH.md §4, APPROACH.md "variants instead of discussions").
// The moderator sets them per participant on /test-session; changes are recorded as test events, and every
// finished scenario carries the variants in its detail, so that /admin/feedback can compare them.
// Kept in a cookie (not localStorage), so that server and browser render the same variant from the start.
// "Reset demo data" sets them back to the defaults.

export interface PrototypeVariants {
  /** Does a quality score help external users, or confuse them? */
  quality: 'points' | 'level' | 'hidden'
  /** Do data stewards prefer a step-by-step wizard or one page with a quality sidebar? */
  entryForm: 'wizard' | 'single'
  /** Is "public / restricted / non-public" understood without an explanation? */
  accessHelp: 'badge' | 'explained'
  /** Is the table of contents of a detail page easier to use on the right or on the left? (team review, 9 December 2026) */
  tocPosition: 'right' | 'left'
}

export const VARIANTS_COOKIE = 'md-variants'

export const defaultVariants: PrototypeVariants = { quality: 'points', entryForm: 'wizard', accessHelp: 'badge', tocPosition: 'right' }

export const variantOptions = {
  quality: {
    label: 'Metadata quality in the public catalogue',
    question: 'Does a quality score help external users, or does it confuse them?',
    options: [
      { value: 'points', label: 'Level and points', description: '“Good · 340 of 405 points” and the five dimensions on the detail page' },
      { value: 'level', label: 'Level only', description: '“Good”, explained in plain words, no points' },
      { value: 'hidden', label: 'Hidden', description: 'No quality shown to the public' }
    ]
  },
  entryForm: {
    label: 'Entry form for data providers',
    question: 'Do data stewards prefer a step-by-step wizard or one page with a quality sidebar?',
    options: [
      { value: 'wizard', label: 'Wizard', description: 'Four steps with “Continue”' },
      { value: 'single', label: 'One page', description: 'All fields on one page' }
    ]
  },
  accessHelp: {
    label: 'Access level on results and detail pages',
    question: 'Do users understand “public”, “restricted” and “non-public” without an explanation?',
    options: [
      { value: 'badge', label: 'Badge only', description: 'Label with a help icon' },
      { value: 'explained', label: 'Badge with explanation', description: 'A short sentence next to the label' }
    ]
  },
  tocPosition: {
    label: 'Table of contents on detail pages',
    question: 'Do users find their way better with the table of contents on the right or on the left?',
    options: [
      { value: 'right', label: 'Right', description: 'Table of contents right of the text (default)' },
      { value: 'left', label: 'Left', description: 'The table of contents left of the text; also with ?toc=left on a detail page' }
    ]
  }
} as const

function normalise(value: unknown): PrototypeVariants {
  const raw = (value && typeof value === 'object' ? value : {}) as Partial<PrototypeVariants>
  return {
    quality: ['points', 'level', 'hidden'].includes(raw.quality as string) ? raw.quality! : defaultVariants.quality,
    entryForm: ['wizard', 'single'].includes(raw.entryForm as string) ? raw.entryForm! : defaultVariants.entryForm,
    accessHelp: ['badge', 'explained'].includes(raw.accessHelp as string) ? raw.accessHelp! : defaultVariants.accessHelp,
    tocPosition: ['right', 'left'].includes(raw.tocPosition as string) ? raw.tocPosition! : defaultVariants.tocPosition
  }
}

/** Short text for test events, e.g. "quality=level, entryForm=single, accessHelp=badge, tocPosition=right" */
export function describeVariants(variants: PrototypeVariants) {
  return `quality=${variants.quality}, entryForm=${variants.entryForm}, accessHelp=${variants.accessHelp}, tocPosition=${variants.tocPosition}`
}

export function usePrototypeVariants() {
  const cookie = useCookie<PrototypeVariants>(VARIANTS_COOKIE, { default: () => ({ ...defaultVariants }), sameSite: 'lax' })
  const nuxtApp = useNuxtApp()
  // Static build (GitHub Pages): the prerendered page has no state for the variants, so the browser would read the
  // cookie before hydration and the page would keep the prerendered defaults. Start with the defaults while hydrating;
  // syncFromCookie() (plugin variants-sync.client.ts) takes over the cookie once the page is mounted.
  const variants = useState<PrototypeVariants>(VARIANTS_COOKIE, () => import.meta.client && nuxtApp.isHydrating
    ? { ...defaultVariants }
    : normalise(cookie.value))

  const isDefault = computed(() => describeVariants(variants.value) === describeVariants(defaultVariants))

  function setVariant<K extends keyof PrototypeVariants>(key: K, value: PrototypeVariants[K]) {
    variants.value = { ...variants.value, [key]: value }
    cookie.value = variants.value
  }

  function resetVariants() {
    variants.value = { ...defaultVariants }
    cookie.value = variants.value
  }

  /**
   * Takes over the variants stored in the cookie. Needed in the static build (GitHub Pages): its pages are prerendered
   * with the defaults, so after loading a page the state must follow the cookie (plugin variants-sync.client.ts).
   */
  function syncFromCookie() {
    const stored = normalise(cookie.value)
    if (describeVariants(stored) !== describeVariants(variants.value)) {
      variants.value = stored
    }
  }

  return { variants, isDefault, setVariant, resetVariants, syncFromCookie }
}
