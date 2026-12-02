// Simple full-text search for the prototypes (prototype A, step 2). No real search engine:
// every query word must appear at the start of a word in one of the weighted fields.
import type { CatalogItem, Organization, Theme } from '~/types/catalog'
import { synonymGroups, stopWords } from '~/data/synonyms'
import { conceptKinds, itemTypes } from '~/data/vocabularies'

export interface SearchTerm {
  /** The word as typed (normalised, singular) */
  term: string
  /** The word plus its synonyms */
  alternatives: string[]
  /** AI mode: a related word of a recognised topic, not typed by the user (counts half) */
  related?: boolean
}

export interface SearchHit {
  item: CatalogItem
  score: number
}

const WORD_SPLIT = /[^\p{L}\p{N}]+/u

/** Lower case and without accents, so that "Zürich" matches "zurich" */
export function normalizeText(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}

/** Very small English singular form: municipalities → municipality, postcodes → postcode */
function singular(word: string): string {
  if (word.length > 4 && word.endsWith('ies')) {
    return `${word.slice(0, -3)}y`
  }
  if (word.endsWith('sses')) {
    return word.slice(0, -2)
  }
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) {
    return word.slice(0, -1)
  }
  return word
}

function prepareText(text: string): string {
  return normalizeText(text).split(WORD_SPLIT).map(singular).join(' ')
}

export function parseQuery(query: string): SearchTerm[] {
  const words = normalizeText(query)
    .split(WORD_SPLIT)
    .filter(word => word.length >= 2 && !stopWords.includes(word))
    .map(singular)

  return [...new Set(words)].map((term) => {
    const group = synonymGroups.find(words => words.includes(term))
    return { term, alternatives: group ? [term, ...group.filter(word => word !== term)] : [term] }
  })
}

function startsWord(text: string, word: string): boolean {
  return text === word || text.startsWith(word) || text.includes(` ${word}`)
}

interface SearchContext {
  getOrganization: (id: string) => Organization | undefined
  getTheme: (id: string) => Theme | undefined
}

/**
 * Returns matching items with a relevance score. Keyword search: items must match every search term.
 * AI mode (`matchAny`, app/utils/semantic.ts): items must match at least one term; related terms count half.
 */
export function searchCatalog(items: CatalogItem[], terms: SearchTerm[], context: SearchContext, { matchAny = false } = {}): SearchHit[] {
  if (!terms.length) {
    return items.map(item => ({ item, score: 0 }))
  }

  return items.flatMap((item) => {
    const publisher = context.getOrganization(item.publisherId)
    const fields = [
      { weight: 3, text: prepareText(item.title) },
      { weight: 3, text: prepareText(item.keywords.join(' ')) },
      {
        weight: 2,
        text: prepareText([
          itemTypes[item.type].label,
          item.conceptKind ? conceptKinds[item.conceptKind].label : '',
          ...item.themeIds.map(id => context.getTheme(id)?.label ?? '')
        ].join(' '))
      },
      { weight: 2, text: prepareText(`${publisher?.name ?? ''} ${publisher?.shortName ?? ''}`) },
      { weight: 1, text: prepareText(`${item.description} ${item.spatial}`) },
      // Titles and descriptions in further official languages (FR-29): "Baumkataster" finds the tree register
      { weight: 2, text: prepareText(Object.values(item.translations ?? {}).map(text => `${text.title} ${text.description}`).join(' ')) }
    ]

    let score = 0
    let typedMatches = 0
    for (const { alternatives, related } of terms) {
      const termScore = Math.max(0, ...fields.map(field =>
        alternatives.some(word => startsWord(field.text, word)) ? field.weight : 0
      ))
      if (!termScore && !matchAny) {
        return []
      }
      score += related ? termScore / 2 : termScore
      if (termScore && !related) {
        typedMatches++
      }
    }
    // AI mode: entries with more of the typed words first (same ranking as server/utils/search.ts)
    return score > 0 ? [{ item, score: matchAny ? typedMatches * 100 + score : score }] : []
  })
}

export interface TextSegment {
  text: string
  match: boolean
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Splits a text into plain and matching parts so that matches can be highlighted */
export function highlightSegments(text: string, terms: SearchTerm[] = []): TextSegment[] {
  const words = terms.flatMap(term => term.alternatives)
  if (!words.length) {
    return [{ text, match: false }]
  }

  // Singular words ending in -y also highlight the plural (-ies)
  const patterns = words
    .sort((a, b) => b.length - a.length)
    .map(word => word.endsWith('y') ? `${escapeRegExp(word.slice(0, -1))}(?:y|ies)` : escapeRegExp(word))
  const regex = new RegExp(`(?<![\\p{L}\\p{N}])((?:${patterns.join('|')})[\\p{L}\\p{N}]*)`, 'giu')

  // With one capture group, split() puts the matches at the odd positions
  return text
    .split(regex)
    .map((part, index) => ({ text: part, match: index % 2 === 1 }))
    .filter(segment => segment.text !== '')
}
