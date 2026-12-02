// Swiss formats for dates and numbers in the (English) UI, see CLAUDE.md rule 6.

/** ISO date → 'DD.MM.YYYY' */
export function formatDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return iso
  }
  return date.toLocaleDateString('de-CH', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

/** ISO date and time → 'DD.MM.YYYY, HH:MM' */
export function formatDateTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return iso
  }
  return `${formatDate(iso)}, ${date.toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' })}`
}

/** 1250 → "1'250" */
export function formatNumber(value: number, maximumFractionDigits = 0): string {
  return value
    .toLocaleString('de-CH', { maximumFractionDigits })
    .replace(/[’’]/g, '\'')
}

/** Display name of a mock account: "Denise" or "Thomas Keller" */
export function formatUserName(user: { firstName: string, lastName?: string }): string {
  return [user.firstName, user.lastName].filter(Boolean).join(' ')
}

/** A version number as it is shown: versions that are dates (e.g. 2026-07-01) in the Swiss date format */
export function formatVersion(value?: string): string | undefined {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? formatDate(value) : value
}
