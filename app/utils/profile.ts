import type { Preview } from '~/types/catalog'

// Column profile of a table (FR-47 "profiling", FR-41 toolbox "Profile a CSV file"): data type, empty values,
// distinct values, range and the most frequent values per column. Used by the "Profile" tab of the file preview
// (based on the preview rows) and by the CSV profiler in the toolbox (based on a file read in the browser).

export type ProfileType = 'Number' | 'Date' | 'Yes/No' | 'Text'

export interface ColumnProfile {
  key: string
  label: string
  type: ProfileType
  /** Number of empty cells */
  empty: number
  distinct: number
  min?: string
  max?: string
  /** Up to three most frequent values with their count */
  top: { value: string, count: number }[]
  /** All values are different and none is empty: probably an identifier */
  isKey: boolean
}

const DATE = /^\d{4}(-\d{2}(-\d{2}([T ]\d{2}:\d{2}(:\d{2})?)?)?)?$/
const NUMBER = /^-?\d+(?:[.,]\d+)?$/
/** Column names of codes and identifiers (EN/DE/FR/IT) */
const CODE_LABEL = /\b(?:id|no|nr|nummer|number|num[eé]ro|code|codice|egid|ewid|uid|bfs|ofs|plz|npa|postcode|zip)\b|-nr\b|_id\b/i
const BOOLEAN = /^(?:true|false|yes|no|ja|nein|oui|non|0|1)$/i

function isEmpty(value: unknown) {
  return value === null || value === undefined || String(value).trim() === '' || String(value).trim() === '–'
}

function typeOf(values: string[]): ProfileType {
  if (!values.length) {
    return 'Text'
  }
  // Dates need a dash (2026-10-18, 2026-W40 is text): four-digit numbers such as 2701 stay numbers
  if (values.every(value => DATE.test(value) && value.includes('-'))) {
    return 'Date'
  }
  if (values.every(value => NUMBER.test(value.replace(/'/g, '')))) {
    return 'Number'
  }
  if (values.every(value => BOOLEAN.test(value)) && new Set(values.map(value => value.toLowerCase())).size <= 2) {
    return 'Yes/No'
  }
  return 'Text'
}

function toNumber(value: string) {
  return Number(value.replace(/'/g, '').replace(',', '.'))
}

export function profileTable(table: Preview): ColumnProfile[] {
  return table.columns.map((column) => {
    const all = table.rows.map(row => row[column.key])
    const values = all.filter(value => !isEmpty(value)).map(value => String(value).trim())
    const type = typeOf(values)
    const counts = new Map<string, number>()
    for (const value of values) {
      counts.set(value, (counts.get(value) ?? 0) + 1)
    }
    const isKey = values.length === all.length && counts.size === all.length && all.length > 1
    // Codes and identifiers (postcode, FSO no., EGID …) are shown as they are, not as "8'001"
    const isCode = CODE_LABEL.test(column.label) || CODE_LABEL.test(column.key)
    let min: string | undefined
    let max: string | undefined
    if (values.length && type === 'Number') {
      const numbers = values.map(toNumber)
      const show = (value: number) => isCode ? String(value) : formatNumber(value)
      min = show(Math.min(...numbers))
      max = show(Math.max(...numbers))
    } else if (values.length && type === 'Date') {
      const sorted = [...values].sort()
      min = sorted[0]
      max = sorted.at(-1)
    }
    return {
      key: column.key,
      label: column.label,
      type,
      empty: all.length - values.length,
      distinct: counts.size,
      min,
      max,
      top: [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([value, count]) => ({ value, count })),
      isKey
    }
  })
}

/** Separator that splits the first lines into the most equal number of columns */
export function detectDelimiter(text: string): string {
  const lines = text.split(/\r?\n/).filter(Boolean).slice(0, 10)
  const candidates = [';', ',', '\t', '|']
  let best = ','
  let bestScore = 0
  for (const candidate of candidates) {
    const counts = lines.map(line => splitCsvLine(line, candidate).length)
    const first = counts[0] ?? 0
    const consistent = counts.filter(count => count === first).length
    const score = first > 1 ? consistent * first : 0
    if (score > bestScore) {
      best = candidate
      bestScore = score
    }
  }
  return best
}

/** Splits one CSV line, respecting quoted values ("a;b") and doubled quotes ("") */
export function splitCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = []
  let cell = ''
  let quoted = false
  for (let index = 0; index < line.length; index++) {
    const char = line[index]
    if (quoted) {
      if (char === '"' && line[index + 1] === '"') {
        cell += '"'
        index++
      } else if (char === '"') {
        quoted = false
      } else {
        cell += char
      }
    } else if (char === '"') {
      quoted = true
    } else if (char === delimiter) {
      cells.push(cell)
      cell = ''
    } else {
      cell += char
    }
  }
  cells.push(cell)
  return cells.map(value => value.trim())
}

/** Reads CSV text into the preview format: the first line is the header (multi-line quoted values are not supported) */
export function parseCsv(text: string, maxRows = 500): Preview & { delimiter: string, totalRows: number } {
  const clean = text.replace(/^\uFEFF/, '')
  const delimiter = detectDelimiter(clean)
  const lines = clean.split(/\r?\n/).filter(line => line.trim() !== '')
  const header = splitCsvLine(lines[0] ?? '', delimiter)
  const keys = header.map((label, index) => `c${index}`)
  const rows = lines.slice(1, maxRows + 1).map((line) => {
    const cells = splitCsvLine(line, delimiter)
    return Object.fromEntries(keys.map((key, index) => [key, cells[index] ?? null]))
  })
  return {
    columns: header.map((label, index) => ({ key: keys[index]!, label: label || `Column ${index + 1}` })),
    rows,
    delimiter,
    totalRows: Math.max(0, lines.length - 1)
  }
}
