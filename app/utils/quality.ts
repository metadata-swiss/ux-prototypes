// Breakdown of the metadata quality of an entry into the five MQA dimensions of data.europa.eu
// (Findability 100, Accessibility 100, Interoperability 110, Reusability 75, Contextuality 20 = 405 points).
//
// The prototype stores only the total score per entry (`qualityScore`). The breakdown is derived from the
// fields of the entry and then scaled so that the dimensions add up to the stored total. It is an
// illustration for the UX tests [Assumption], not the real MQA algorithm.
import type { CatalogItem } from '~/types/catalog'

export type QualityDimension = 'findability' | 'accessibility' | 'interoperability' | 'reusability' | 'contextuality'

export const qualityDimensions: Record<QualityDimension, { label: string, max: number, description: string }> = {
  findability: { label: 'Findability', max: 100, description: 'Keywords, themes, area and time period help people find the entry.' },
  accessibility: { label: 'Accessibility', max: 100, description: 'Download and access addresses work.' },
  interoperability: { label: 'Interoperability', max: 110, description: 'Open, machine-readable formats and standard vocabularies.' },
  reusability: { label: 'Reusability', max: 75, description: 'Terms of use, access level, contact point and publisher.' },
  contextuality: { label: 'Contextuality', max: 20, description: 'Dates, file sizes and languages give context.' }
}

export interface QualityCheck {
  id: string
  dimension: QualityDimension
  label: string
  points: number
  done: boolean
  /** What to do to get the points */
  fix: string
}

const MACHINE_READABLE = new Set(['CSV', 'JSON', 'XML', 'GeoJSON', 'RDF', 'JSON-LD', 'RDF/XML', 'Parquet', 'GeoPackage', 'GTFS', 'API', 'SPARQL', 'WFS', 'WMS', 'WMTS'])
const OFFICIAL = ['de', 'fr', 'it']

/** Checks of one entry. Entries without downloads (APIs, concepts, services) are not penalised for that. */
export function qualityChecks(item: CatalogItem, { federal = false } = {}): QualityCheck[] {
  const hasDownloads = item.distributions.length > 0
  const needsDownloads = item.type === 'dataset' && item.accessRights === 'public'
  const allOk = hasDownloads && item.distributions.every(d => d.linkStatus === 'ok' || d.linkStatus === 'redirect')
  const anyBroken = item.distributions.some(d => d.linkStatus === 'broken')
  const anyUnchecked = item.distributions.some(d => d.linkStatus === 'unchecked')
  const machineReadable = item.distributions.some(d => MACHINE_READABLE.has(d.format)) || item.type !== 'dataset'
  const officialCount = item.languages.filter(code => OFFICIAL.includes(code)).length

  return [
    { id: 'keywords', dimension: 'findability', label: 'At least three keywords', points: 30, done: item.keywords.length >= 3, fix: 'Add keywords, ideally from a controlled vocabulary (TERMDAT, GEMET).' },
    { id: 'themes', dimension: 'findability', label: 'Theme', points: 30, done: item.themeIds.length > 0, fix: 'Choose at least one theme.' },
    { id: 'spatial', dimension: 'findability', label: 'Area covered', points: 20, done: Boolean(item.spatial), fix: 'Describe which area the data covers.' },
    { id: 'temporal', dimension: 'findability', label: 'Time period', points: 20, done: Boolean(item.temporal) || item.type !== 'dataset', fix: 'Add the time period the data covers.' },
    { id: 'links-ok', dimension: 'accessibility', label: 'Download addresses work', points: 50, done: !anyBroken && (allOk || !needsDownloads), fix: anyBroken ? 'Repair the broken download address or replace it.' : 'Add a working download.' },
    { id: 'links-checked', dimension: 'accessibility', label: 'Addresses were checked', points: 30, done: !anyUnchecked, fix: 'Run the link check so that users see whether the downloads work.' },
    { id: 'download', dimension: 'accessibility', label: 'Direct download', points: 20, done: hasDownloads || !needsDownloads, fix: 'Offer at least one file to download.' },
    { id: 'format', dimension: 'interoperability', label: 'Machine-readable format', points: 60, done: machineReadable, fix: 'Offer the data in an open, machine-readable format such as CSV or JSON, not only as PDF or Excel.' },
    { id: 'vocabulary', dimension: 'interoperability', label: 'Uses a code list or standard', points: 50, done: item.relations.some(relation => relation.type === 'usesConcept') || item.type === 'concept', fix: 'Link the code lists or standards the data uses (e.g. municipality numbers).' },
    { id: 'license', dimension: 'reusability', label: 'Terms of use', points: 30, done: item.license !== 'none' || item.accessRights !== 'public', fix: 'Choose terms of use. Open data needs a licence.' },
    { id: 'access', dimension: 'reusability', label: 'Access level', points: 15, done: Boolean(item.accessRights), fix: 'Set the access level of the data.' },
    { id: 'contact', dimension: 'reusability', label: 'Contact point', points: 20, done: Boolean(item.contactPoint.name && item.contactPoint.email), fix: 'Add a contact point so that users can ask questions.' },
    { id: 'publisher', dimension: 'reusability', label: 'Publisher', points: 10, done: Boolean(item.publisherId), fix: 'Set the publishing organisation.' },
    { id: 'languages', dimension: 'contextuality', label: federal ? 'Two official languages' : 'Language of the metadata', points: 10, done: federal ? officialCount >= 2 : item.languages.length > 0, fix: federal ? 'Federal metadata must be available in at least two official languages (DE/FR/IT).' : 'State the language of the metadata.' },
    { id: 'dates', dimension: 'contextuality', label: 'Dates and update rhythm', points: 10, done: Boolean(item.issued && item.modified && item.periodicity), fix: 'Add the publication date and how often the data is updated.' }
  ]
}

export interface QualityBreakdown {
  dimension: QualityDimension
  label: string
  score: number
  max: number
  percent: number
}

/** Scores per dimension, scaled to the stored total score of the entry */
export function qualityBreakdown(item: CatalogItem, options: { federal?: boolean } = {}): QualityBreakdown[] {
  const checks = qualityChecks(item, options)
  const dims = Object.keys(qualityDimensions) as QualityDimension[]
  const raw = dims.map((dimension) => {
    const own = checks.filter(check => check.dimension === dimension)
    const possible = own.reduce((sum, check) => sum + check.points, 0)
    const achieved = own.filter(check => check.done).reduce((sum, check) => sum + check.points, 0)
    // Share of the dimension maximum that the checks reach (at least a small base, MQA never starts at 0)
    return Math.max(0.15, possible ? achieved / possible : 1) * qualityDimensions[dimension].max
  })
  const rawTotal = raw.reduce((sum, value) => sum + value, 0) || 1
  const factor = item.qualityScore / rawTotal

  // Scale, cap at the maximum of each dimension and give points above a cap to the dimensions that still have
  // room, so that the five scores add up to the stored total
  const scores = raw.map(value => value * factor)
  for (let round = 0; round < 5; round++) {
    const overflow = scores.reduce((sum, value, index) => sum + Math.max(0, value - qualityDimensions[dims[index]!].max), 0)
    if (overflow < 0.5) {
      break
    }
    const open = scores.map((value, index) => Math.max(0, qualityDimensions[dims[index]!].max - value))
    const room = open.reduce((sum, value) => sum + value, 0) || 1
    scores.forEach((value, index) => {
      const max = qualityDimensions[dims[index]!].max
      scores[index] = Math.min(max, value) + overflow * open[index]! / room
    })
  }
  const rounded = scores.map((value, index) => Math.min(qualityDimensions[dims[index]!].max, Math.round(value)))
  // Rounding difference goes to the dimension with the most room
  const difference = Math.min(item.qualityScore, QUALITY_TOTAL) - rounded.reduce((sum, value) => sum + value, 0)
  if (difference) {
    const target = rounded.map((value, index) => ({ index, room: qualityDimensions[dims[index]!].max - value }))
      .sort((a, b) => (difference > 0 ? b.room - a.room : a.room - b.room))[0]!.index
    rounded[target] = Math.max(0, rounded[target]! + difference)
  }

  return dims.map((dimension, index) => {
    const max = qualityDimensions[dimension].max
    const score = rounded[index]!
    return { dimension, label: qualityDimensions[dimension].label, score, max, percent: Math.round(score / max * 100) }
  })
}

const QUALITY_TOTAL = 405

/** Average breakdown of several entries (organisation or catalogue) */
export function averageBreakdown(items: CatalogItem[], federal: (item: CatalogItem) => boolean = () => false): QualityBreakdown[] {
  const dims = Object.keys(qualityDimensions) as QualityDimension[]
  const all = items.map(item => qualityBreakdown(item, { federal: federal(item) }))
  return dims.map((dimension, index) => {
    const max = qualityDimensions[dimension].max
    const score = all.length ? Math.round(all.reduce((sum, entry) => sum + entry[index]!.score, 0) / all.length) : 0
    return { dimension, label: qualityDimensions[dimension].label, score, max, percent: Math.round(score / max * 100) }
  })
}
