// Old addresses of opendata.swiss and where they lead now (FR-23, OA-9: "migration without breaks").
// opendata.swiss shows a dataset at /<language>/dataset/<name>. The real records imported from opendata.swiss
// keep that name in their id (`odsn-<name>`) and are resolved through the database; the curated, fictional entries
// get fictional old names here. [Assumption] The real platform keeps these addresses as permanent redirects (301).

/** Old opendata.swiss name → id of the entry in metadata.swiss (fictional names for the curated entries) */
export const legacyDatasetNames: Record<string, string> = {
  'ladestationen-elektromobilitaet': 'ds-charging-stations',
  'ortschaftenverzeichnis-plz': 'ds-localities-postcodes',
  'krankenkassenpraemien': 'ds-health-insurance-premiums',
  'abstimmungsresultate-echtzeit': 'ds-popular-votes-real-time',
  'bevoelkerung-gemeinden-statpop': 'ds-statpop',
  'gebaeude-und-wohnungsregister': 'ds-rbd',
  'verkehrszaehlungen-nationalstrassen': 'ds-traffic-counts',
  'baumkataster-bern': 'ds-be-tree-register',
  'amtliches-gemeindeverzeichnis': 'cl-municipality-numbers',
  'oev-fahrplan-gtfs': 'ds-public-transport-timetable'
}

/** Languages of the old opendata.swiss addresses */
export const legacyLanguages = ['de', 'fr', 'it', 'en'] as const

/** Prefix of the ids of real records imported from opendata.swiss (see scripts/import-opendata.mjs) */
export const OPENDATA_ID_PREFIX = 'odsn-'

/** Transition period of the old APIs [Assumption: fictional dates for the prototype] */
export const apiTransition = {
  ckan: { name: 'opendata.swiss CKAN API (/api/3/action/…)', until: '2029-12-31' },
  i14y: { name: 'I14Y public API v1', until: '2029-06-30' }
} as const

/** Id of a real record from its old opendata.swiss name – the same rule as scripts/import-opendata.mjs (slug) */
export function opendataIdFor(name: string) {
  const slug = String(name)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80)
  return `${OPENDATA_ID_PREFIX}${slug}`
}
