// Simulated AI mode of the search ("semantic search", team workshop, November 2026).
// Keyword search (off): every typed word must appear in the entry.
// AI mode (on): the question is reduced to its meaningful words, topics are recognised (app/data/semanticTopics.ts)
// and their related words are searched too, also in German and French. An entry matches if it contains at least
// one of the words; entries with the typed words rank higher. No language model is involved.
// Shared by the database search (server/utils/search.ts) and the in-memory fallback, so relative imports only.
import { knownPlaces, openDataWords, questionWords, semanticTopics, typeWords } from '../data/semanticTopics'
import { stopWords, synonymGroups } from '../data/synonyms'

export type SearchMode = 'keyword' | 'ai'

export interface SemanticInterpretation {
  /** Meaningful words of the question (normalised, singular) */
  words: string[]
  /** Related words that are searched in addition (synonyms and words of the recognised topics) */
  related: string[]
  /** Labels of the recognised topics */
  topics: string[]
  /** Places named in the question */
  places: string[]
  /** Type of entry the question points to, e.g. "API" → dataservice */
  type?: 'dataset' | 'dataservice' | 'concept' | 'publicservice'
  /** True if the question asks for open or free data */
  openData: boolean
}

/** At most this many related words are searched, so that a question does not match the whole catalogue */
const MAX_RELATED = 30
/** Words per recognised topic, so that a second topic is not cut off by the first */
const WORDS_PER_TOPIC = 14

function normalize(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}

/** Same small singular form as app/utils/search.ts */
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

/** A typed word belongs to a topic word if they are equal or one is the start of the other (German compounds) */
function matchesTopicWord(word: string, topicWord: string): boolean {
  if (word === topicWord) {
    return true
  }
  // "luftqualitat" belongs to "luft", "verkehrsdaten" to "verkehr"; "cycl…" words need five letters
  return (topicWord.length >= 4 && word.length > topicWord.length && word.startsWith(topicWord))
    || (word.length >= 5 && topicWord.startsWith(word))
}

export function interpretQuery(query: string): SemanticInterpretation {
  const rawWords = normalize(query)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(word => word.length >= 2 && !stopWords.includes(word) && !questionWords.includes(word))

  const openData = rawWords.some(word => openDataWords.includes(word))
  const typeWord = rawWords.map(singular).find(word => word in typeWords)
  // "code list" in two words also points to code lists
  const type = typeWord ? typeWords[typeWord] : /\bcode ?lists?\b/.test(normalize(query)) ? 'concept' : undefined

  const words = [...new Set(rawWords
    .filter(word => !openDataWords.includes(word))
    .map(singular))]
    .slice(0, 8)

  const places = [...new Set(words.filter(word => word in knownPlaces).map(word => knownPlaces[word]!))]

  const topics = semanticTopics.filter(topic => words.some(word => topic.words.some(topicWord => matchesTopicWord(word, topicWord))))

  const synonyms = words.flatMap(word => synonymGroups.find(group => group.includes(word)) ?? [])
  const related = [...new Set([...synonyms, ...topics.flatMap(topic => topic.words.slice(0, WORDS_PER_TOPIC))])]
    .filter(word => !words.includes(word))
    .slice(0, MAX_RELATED)

  return {
    words,
    related,
    topics: topics.map(topic => topic.label),
    places,
    type,
    openData
  }
}
