// Showcases submitted in the prototype. They are kept in the browser (localStorage, prefix md-)
// so that "Reset demo data" removes them. See CLAUDE.md rule 5.
import type { Showcase } from '~/types/catalog'
import { STORAGE_PREFIX } from '~/composables/usePrototype'

export interface ShowcaseDraft {
  /** Stable id, so that a draft keeps its identity when the title changes */
  id: string
  title: string
  subtitle: string
  url: string
  contentType: Showcase['contentType']
  authorType: Showcase['authorType']
  authorName: string
  email: string
  github?: string
  themeIds: string[]
  keywords: string[]
  itemIds: string[]
  /** Answers to the optional questions of step 2 */
  answers: Record<string, string>
  /** draft → submitted → in-review → published (or rejected) */
  status: 'draft' | 'submitted' | 'in-review' | 'published' | 'rejected'
  /** Editorial note shown to the author */
  reviewNote?: string
  /** Description rewritten by the editorial team before publication (Submission workflow.md) */
  editedDescription?: string
  /** ISO date of the last change */
  updated: string
}

export const emptyDraft = (): ShowcaseDraft => ({
  id: `d${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
  title: '',
  subtitle: '',
  url: '',
  contentType: 'visualisation',
  authorType: 'organisation',
  authorName: '',
  email: '',
  github: '',
  themeIds: [],
  keywords: [],
  itemIds: [],
  answers: {},
  status: 'draft',
  updated: new Date().toISOString()
})

/** Optional questions of step 2 ("Tell us a little more") */
export const showcaseQuestions = [
  { id: 'problem', label: 'Which question or problem does your showcase answer?' },
  { id: 'audience', label: 'Who should use your showcase?' },
  { id: 'data', label: 'Which data did you use, and why this data?' },
  { id: 'method', label: 'How did you process the data?' },
  { id: 'finding', label: 'What is the most surprising finding?' },
  { id: 'limits', label: 'What should readers know about the limitations?' },
  { id: 'tech', label: 'Which tools or technologies did you use?' },
  { id: 'contact', label: 'How can interested people reach you?' }
] as const

export function useShowcaseDrafts() {
  const stored = useLocalStorage<ShowcaseDraft[]>(`${STORAGE_PREFIX}showcase-drafts`, [])
  // Drafts saved before drafts had an id get one derived from title and e-mail
  const drafts = computed({
    get: () => stored.value.map(draft => draft.id ? draft : { ...draft, id: `legacy-${draft.title}-${draft.email}`.toLowerCase().replace(/[^a-z0-9]+/g, '-') }),
    set: (value: ShowcaseDraft[]) => {
      stored.value = value
    }
  })

  /** Replaces one draft (all changes write a new list, so that localStorage is updated) */
  function update(id: string, change: (draft: ShowcaseDraft) => ShowcaseDraft) {
    let result: ShowcaseDraft | undefined
    drafts.value = drafts.value.map((draft) => {
      if (draft.id !== id) {
        return draft
      }
      result = change(draft)
      return result
    })
    return result
  }

  function saveDraft(draft: ShowcaseDraft) {
    const entry = { ...draft, updated: new Date().toISOString() }
    if (drafts.value.some(existing => existing.id === draft.id)) {
      update(draft.id, () => entry)
    } else {
      drafts.value = [...drafts.value, entry]
    }
    return entry
  }

  function submitDraft(draft: ShowcaseDraft) {
    return saveDraft({ ...draft, status: 'submitted' })
  }

  /** Editorial decision: accept (published) or reject with a note */
  function reviewDraft(id: string, decision: 'published' | 'rejected', note?: string) {
    return update(id, draft => ({ ...draft, status: decision, reviewNote: note, updated: new Date().toISOString() }))
  }

  /** Moves a submitted showcase into editorial review */
  function startReview(id: string) {
    return update(id, draft => ({ ...draft, status: 'in-review' as const, updated: new Date().toISOString() }))
  }

  /** The editorial team rewrites the description before publishing (Submission workflow.md) */
  function setEditedDescription(id: string, text: string) {
    update(id, draft => ({ ...draft, editedDescription: text }))
  }

  function removeDraft(id: string) {
    drafts.value = drafts.value.filter(draft => draft.id !== id)
  }

  return { drafts, saveDraft, submitDraft, startReview, reviewDraft, setEditedDescription, removeDraft }
}

/** Stable id of a submitted showcase, used in its URL after publication */
export function draftShowcaseId(draft: Pick<ShowcaseDraft, 'id'>) {
  return `sc-submitted-${draft.id}`
}

/** A published submission as a showcase: the edited description, or the answers of step 2 */
export function draftToShowcase(draft: ShowcaseDraft): Showcase {
  const answers = showcaseQuestions.map(question => draft.answers[question.id]).filter((answer): answer is string => Boolean(answer?.trim()))
  return {
    id: draftShowcaseId(draft),
    title: draft.title,
    subtitle: draft.subtitle,
    url: draft.url,
    contentType: draft.contentType,
    itemIds: draft.itemIds,
    themeIds: draft.themeIds,
    keywords: draft.keywords,
    authorName: draft.authorName || 'Anonymous',
    authorType: draft.authorType,
    githubAccount: draft.github || undefined,
    description: draft.editedDescription?.trim() ? draft.editedDescription.split(/\n\s*\n/) : answers,
    published: draft.updated.slice(0, 10),
    status: 'published',
    views: 0,
    favourites: 0
  }
}

/**
 * All published showcases: the curated ones from app/data/showcases.ts plus submissions that the editorial
 * team published in this browser. In the opendata.swiss view only showcases that use open data are listed.
 */
export function useShowcases() {
  const { showcases, getItem } = useCatalog()
  const { drafts } = useShowcaseDrafts()
  const { isOpenDataView } = useCatalogueView()

  // Drafts live in localStorage, so they are only read after mounting (avoids hydration mismatches)
  const isMounted = ref(false)
  onMounted(() => {
    isMounted.value = true
  })

  const published = computed<Showcase[]>(() => [
    ...showcases,
    ...(isMounted.value ? drafts.value.filter(draft => draft.status === 'published').map(draftToShowcase) : [])
  ].filter(showcase => showcase.status === 'published'
    && (!isOpenDataView.value || showcase.itemIds.some(id => getItem(id)?.isOpenData))))

  const findShowcase = (id: string) => published.value.find(showcase => showcase.id === id)

  return { published, findShowcase }
}
