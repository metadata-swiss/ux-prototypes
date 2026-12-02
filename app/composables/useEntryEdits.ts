// Changes that data providers make to existing entries in the prototype.
// They are kept in the browser (localStorage, prefix md-) so that "Reset demo data" removes them.
// See CLAUDE.md rule 5. The curated data in app/data/ stays untouched.
import type {
  AccessRights,
  CatalogItem,
  Format,
  Language,
  License,
  Periodicity,
  PublicationLevel,
  PublicationStatus,
  RegistrationStatus
} from '~/types/catalog'
import { STORAGE_PREFIX } from '~/composables/usePrototype'

/** The values of the entry form, used by the wizard and the editor */
export interface EntryFormValues {
  title: string
  description: string
  themeIds: string[]
  keywords: string[]
  publisherId: string
  languages: Language[]
  accessRights: AccessRights
  isOpenData: boolean
  license: License
  periodicity: Periodicity
  spatial: string
  contactName: string
  contactEmail: string
  distributionTitle: string
  distributionUrl: string
  distributionFormat: Format
  /** Title and description in further official languages (FR-29) */
  translations: NonNullable<CatalogItem['translations']>
}

/** The fields the entry editor can change. Everything else stays as it is in app/data/. */
export interface EntryEdit {
  title?: string
  description?: string
  themeIds?: string[]
  keywords?: string[]
  publisherId?: string
  languages?: Language[]
  accessRights?: AccessRights
  isOpenData?: boolean
  license?: License
  periodicity?: Periodicity
  spatial?: string
  contactName?: string
  contactEmail?: string
  distributionTitle?: string
  distributionUrl?: string
  distributionFormat?: Format
  translations?: CatalogItem['translations']
  publicationStatus?: PublicationStatus
  publicationLevel?: PublicationLevel
  /** Set by bulk actions in "My entries" or by an approved status proposal */
  registrationStatus?: RegistrationStatus
  /** ISO timestamp of the last change */
  updated: string
}

/** The form values of an existing entry, so that the editor starts from what is published */
export function formValuesOf(item: CatalogItem): EntryFormValues {
  const first = item.distributions[0]
  return {
    title: item.title,
    description: item.description,
    themeIds: [...item.themeIds],
    keywords: [...item.keywords],
    publisherId: item.publisherId,
    languages: [...item.languages],
    accessRights: item.accessRights,
    isOpenData: item.isOpenData,
    license: item.license,
    periodicity: item.periodicity,
    spatial: item.spatial,
    contactName: item.contactPoint.name,
    contactEmail: item.contactPoint.email,
    distributionTitle: first?.title ?? '',
    distributionUrl: first?.url ?? '',
    distributionFormat: first?.format ?? 'CSV',
    translations: JSON.parse(JSON.stringify(item.translations ?? {}))
  }
}

/**
 * Applies a stored edit to a catalogue entry. Distributions are merged into the first one, so that
 * an entry that had no download gets one and an existing download keeps its link status.
 */
export function applyEntryEdit(item: CatalogItem, edit?: EntryEdit): CatalogItem {
  if (!edit) {
    return item
  }

  const distributions = [...item.distributions]
  if (edit.distributionTitle || edit.distributionUrl) {
    const first = distributions[0]
    const merged = {
      id: first?.id ?? 'd1',
      title: edit.distributionTitle ?? first?.title ?? 'Download',
      format: edit.distributionFormat ?? first?.format ?? 'CSV',
      url: edit.distributionUrl ?? first?.url ?? '',
      size: first?.size,
      // A changed address has not been checked yet
      linkStatus: edit.distributionUrl && edit.distributionUrl !== first?.url ? 'unchecked' as const : first?.linkStatus ?? 'unchecked' as const,
      lastChecked: edit.distributionUrl && edit.distributionUrl !== first?.url ? undefined : first?.lastChecked
    }
    if (first) {
      distributions[0] = merged
    } else {
      distributions.push(merged)
    }
  }

  return {
    ...item,
    title: edit.title ?? item.title,
    description: edit.description ?? item.description,
    translations: edit.translations ?? item.translations,
    themeIds: edit.themeIds ?? item.themeIds,
    keywords: edit.keywords ?? item.keywords,
    publisherId: edit.publisherId ?? item.publisherId,
    languages: edit.languages ?? item.languages,
    accessRights: edit.accessRights ?? item.accessRights,
    isOpenData: edit.isOpenData ?? item.isOpenData,
    license: edit.license ?? item.license,
    periodicity: edit.periodicity ?? item.periodicity,
    spatial: edit.spatial ?? item.spatial,
    contactPoint: {
      name: edit.contactName ?? item.contactPoint.name,
      email: edit.contactEmail ?? item.contactPoint.email
    },
    publicationStatus: edit.publicationStatus ?? item.publicationStatus,
    publicationLevel: edit.publicationLevel ?? item.publicationLevel,
    registrationStatus: edit.registrationStatus ?? item.registrationStatus,
    distributions,
    modified: edit.updated.slice(0, 10)
  }
}

export function useEntryEdits() {
  const edits = useLocalStorage<Record<string, EntryEdit>>(`${STORAGE_PREFIX}entry-edits`, {})

  /** The entry with the changes made in the prototype applied */
  function withEdits(item: CatalogItem): CatalogItem {
    return applyEntryEdit(item, edits.value[item.id])
  }

  function save(id: string, edit: Omit<EntryEdit, 'updated'>) {
    const entry: EntryEdit = { ...edits.value[id], ...edit, updated: new Date().toISOString() }
    edits.value = { ...edits.value, [id]: entry }
    return entry
  }

  function hasEdits(id: string) {
    return Boolean(edits.value[id])
  }

  function discard(id: string) {
    const { [id]: _removed, ...rest } = edits.value
    edits.value = rest
  }

  return { edits, withEdits, save, hasEdits, discard }
}
