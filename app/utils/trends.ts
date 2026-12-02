// Monthly series for the trend charts (FR-30 "trends over time", decision of 19 November 2026).
// [Assumption] The mock data has only totals (views, downloads, quality score). The months are spread from those
// totals with a fixed seed – fictional, but the same on every render and in every browser (no hydration mismatch),
// and the sum over the months always equals the stored total.

/** "Today" of the demo data: the trends end with this month, whatever the date of the computer */
export const DEMO_MONTH = '2026-11-01'

export interface MonthValue {
  /** First day of the month, ISO date */
  month: string
  /** Short label, e.g. "Nov 2026" */
  label: string
  value: number
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** The last `count` months up to the month of `until` (ISO date), oldest first */
export function lastMonths(until: string, count = 12) {
  const [year, month] = until.split('-').map(Number) as [number, number]
  return Array.from({ length: count }, (_, index) => {
    const offset = month - 1 - (count - 1 - index)
    const y = year + Math.floor(offset / 12)
    const m = ((offset % 12) + 12) % 12
    return { month: `${y}-${String(m + 1).padStart(2, '0')}-01`, label: `${MONTH_NAMES[m]} ${y}` }
  })
}

/** Small deterministic random generator (mulberry32) seeded from a text */
function random(seedText: string) {
  let seed = [...seedText].reduce((hash, char) => Math.imul(hash ^ char.charCodeAt(0), 16777619), 2166136261) >>> 0
  return () => {
    seed = (seed + 0x6D2B79F5) >>> 0
    let t = seed
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Spreads a total over the months: a slow growth, a summer dip and some noise. The values add up to `total`.
 * `share` is the part of the total that falls into these months (the rest happened earlier).
 */
export function spreadOverMonths(total: number, seedText: string, until: string, { count = 12, share = 0.45 } = {}): MonthValue[] {
  const months = lastMonths(until, count)
  const next = random(seedText)
  const weights = months.map((entry, index) => {
    const growth = 1 + index * 0.04
    const summer = ['-07-', '-08-'].some(part => entry.month.includes(part)) ? 0.8 : 1
    return growth * summer * (0.85 + next() * 0.3)
  })
  const sum = weights.reduce((a, b) => a + b, 0)
  const target = Math.round(total * share)
  const values = weights.map(weight => Math.round(weight / sum * target))
  // Put the rounding difference into the last month, so that the sum matches exactly
  values[values.length - 1]! += target - values.reduce((a, b) => a + b, 0)
  return months.map((entry, index) => ({ ...entry, value: Math.max(0, values[index]!) }))
}

/** A score that moved towards its current value: e.g. average metadata quality per month */
export function approachOverMonths(current: number, seedText: string, until: string, { count = 12, start = 0.85 } = {}): MonthValue[] {
  const months = lastMonths(until, count)
  const next = random(seedText)
  return months.map((entry, index) => {
    const progress = index / (count - 1)
    const base = current * (start + (1 - start) * progress)
    const noise = index === count - 1 ? 0 : (next() - 0.5) * current * 0.02
    return { ...entry, value: Math.round(base + noise) }
  })
}
