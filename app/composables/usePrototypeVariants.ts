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
}

export const VARIANTS_COOKIE = 'md-variants'

export const defaultVariants: PrototypeVariants = { quality: 'points', entryForm: 'wizard', accessHelp: 'badge' }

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
  }
} as const

function normalise(value: unknown): PrototypeVariants {
  const raw = (value && typeof value === 'object' ? value : {}) as Partial<PrototypeVariants>
  return {
    quality: ['points', 'level', 'hidden'].includes(raw.quality as string) ? raw.quality! : defaultVariants.quality,
    entryForm: ['wizard', 'single'].includes(raw.entryForm as string) ? raw.entryForm! : defaultVariants.entryForm,
    accessHelp: ['badge', 'explained'].includes(raw.accessHelp as string) ? raw.accessHelp! : defaultVariants.accessHelp
  }
}

/** Short text for test events, e.g. "quality=level, entryForm=single, accessHelp=badge" */
export function describeVariants(variants: PrototypeVariants) {
  return `quality=${variants.quality}, entryForm=${variants.entryForm}, accessHelp=${variants.accessHelp}`
}

export function usePrototypeVariants() {
  const cookie = useCookie<PrototypeVariants>(VARIANTS_COOKIE, { default: () => ({ ...defaultVariants }), sameSite: 'lax' })
  const variants = useState<PrototypeVariants>(VARIANTS_COOKIE, () => normalise(cookie.value))

  const isDefault = computed(() => describeVariants(variants.value) === describeVariants(defaultVariants))

  function setVariant<K extends keyof PrototypeVariants>(key: K, value: PrototypeVariants[K]) {
    variants.value = { ...variants.value, [key]: value }
    cookie.value = variants.value
  }

  function resetVariants() {
    variants.value = { ...defaultVariants }
    cookie.value = variants.value
  }

  return { variants, isDefault, setVariant, resetVariants }
}
