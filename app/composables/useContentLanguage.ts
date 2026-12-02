import type { CatalogItem } from '~/types/catalog'

// Language of the catalogue content (FR-29, decision E16): the language selection in the top bar switches the
// titles and descriptions of the entries to German, French or Italian wherever the publisher provides them
// (`translations`; real opendata.swiss and I14Y records carry theirs). Menus and texts of the prototype stay English
// (decision E6). Kept in a cookie, so that server and browser render the same language from the start;
// "Reset demo data" sets it back to English.

export type ContentLanguage = 'en' | 'de' | 'fr' | 'it'

export const CONTENT_LANGUAGE_COOKIE = 'md-content-language'

const LANGUAGES: ContentLanguage[] = ['en', 'de', 'fr', 'it']

export interface LocalizedText {
  title: string
  description: string
  /** Language of the text actually shown (English when the publisher has no translation) */
  lang: ContentLanguage
  /** A translation was asked for but is missing */
  fallback: boolean
}

export function useContentLanguage() {
  const cookie = useCookie<ContentLanguage>(CONTENT_LANGUAGE_COOKIE, { default: () => 'en', sameSite: 'lax' })
  const language = useState<ContentLanguage>(CONTENT_LANGUAGE_COOKIE, () => LANGUAGES.includes(cookie.value) ? cookie.value : 'en')

  function setLanguage(value: ContentLanguage) {
    language.value = value
    cookie.value = value
  }

  /** Title and description of an entry in the chosen language, English as fallback */
  function localized(item: Pick<CatalogItem, 'title' | 'description' | 'translations'>, wanted: ContentLanguage = language.value): LocalizedText {
    if (wanted !== 'en') {
      const translation = item.translations?.[wanted]
      if (translation?.title) {
        return { title: translation.title, description: translation.description || item.description, lang: wanted, fallback: false }
      }
    }
    return { title: item.title, description: item.description, lang: 'en', fallback: wanted !== 'en' }
  }

  return { language, setLanguage, localized }
}
