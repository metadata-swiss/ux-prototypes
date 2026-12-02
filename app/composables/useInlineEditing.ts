import type { ComputedRef, InjectionKey, Ref } from 'vue'
import type { CatalogItem, Language, Periodicity } from '~/types/catalog'

// Editing an entry on its own detail page (preparation for phase 2, the admin frontend: "on the dataset detail page
// the fields will become editable"; no separate admin application, same look and feel as the public frontend).
// The detail page provides the state, sections such as the hero and "Details" read it and show inputs instead of
// values while editing. Changes are stored like those of the entry form (useEntryEdits, browser, prefix md-).
// The edit mode is part of the address (`?edit=1`), so that it survives a reload and can be linked.
// To make another section editable: add its fields to InlineDraft, draftOf() and save(), then use
// `useInlineEditing()` in the section and show an input while `editing` is true.

/** The fields that can be edited on the page (phase 2 will add the remaining ones) */
export interface InlineDraft {
  title: string
  description: string
  periodicity: Periodicity
  spatial: string
  languages: Language[]
  themeIds: string[]
  keywords: string[]
}

export interface InlineEditing {
  /** True while the page is in edit mode */
  editing: ComputedRef<boolean>
  /** True if the signed-in role may edit this entry */
  canEdit: ComputedRef<boolean>
  draft: Ref<InlineDraft>
  /** Validation messages per field */
  errors: ComputedRef<Partial<Record<keyof InlineDraft, string>>>
  /** True if the draft differs from the entry */
  dirty: ComputedRef<boolean>
  start: () => void
  cancel: () => void
  save: () => boolean
}

const KEY: InjectionKey<InlineEditing> = Symbol('inline-editing')

function draftOf(item: CatalogItem): InlineDraft {
  return {
    title: item.title,
    description: item.description,
    periodicity: item.periodicity,
    spatial: item.spatial,
    languages: [...item.languages],
    themeIds: [...item.themeIds],
    keywords: [...item.keywords]
  }
}

/** Called by the detail page: creates the state and gives it to the sections */
export function provideInlineEditing(item: ComputedRef<CatalogItem>, canEdit: ComputedRef<boolean>, isMounted: Ref<boolean>) {
  const route = useRoute()
  const router = useRouter()
  const toast = useToast()
  const { save: saveEdit } = useEntryEdits()

  // Edits live in the browser, so the edit mode starts after mounting (same first render on server and client)
  const editing = computed(() => isMounted.value && canEdit.value && route.query.edit === '1')
  const draft = ref<InlineDraft>(draftOf(item.value))

  // A fresh draft whenever the edit mode starts (also when the page is opened with ?edit=1)
  watch(editing, (value) => {
    if (value) {
      draft.value = draftOf(item.value)
    }
  }, { immediate: true })

  const errors = computed(() => {
    const result: Partial<Record<keyof InlineDraft, string>> = {}
    if (!draft.value.title.trim()) {
      result.title = 'The title is required.'
    }
    if (draft.value.description.trim().length < 20) {
      result.description = 'Describe the content in at least 20 characters.'
    }
    if (!draft.value.languages.length) {
      result.languages = 'Choose at least one language.'
    }
    return result
  })

  const dirty = computed(() => JSON.stringify(draft.value) !== JSON.stringify(draftOf(item.value)))

  function setEditQuery(value: boolean) {
    const { edit: _edit, ...rest } = route.query
    router.replace({ query: value ? { ...rest, edit: '1' } : rest, hash: route.hash })
  }

  function start() {
    setEditQuery(true)
  }

  function cancel() {
    setEditQuery(false)
  }

  function save() {
    if (Object.keys(errors.value).length) {
      toast.add({ title: 'Please check the marked fields', color: 'warning', icon: 'i-lucide-triangle-alert' })
      return false
    }
    saveEdit(item.value.id, {
      title: draft.value.title.trim(),
      description: draft.value.description.trim(),
      periodicity: draft.value.periodicity,
      spatial: draft.value.spatial.trim(),
      languages: draft.value.languages,
      themeIds: draft.value.themeIds,
      keywords: draft.value.keywords
    })
    toast.add({
      title: 'Changes saved',
      description: 'In the prototype they are kept in this browser. “Reset demo data” removes them.',
      color: 'success',
      icon: 'i-lucide-check'
    })
    setEditQuery(false)
    return true
  }

  const state: InlineEditing = { editing, canEdit, draft, errors, dirty, start, cancel, save }
  provide(KEY, state)
  return state
}

/** Used by the sections of the detail page; undefined outside of it (then nothing is editable) */
export function useInlineEditing() {
  return inject(KEY, undefined)
}
