const FORMAT_VARIANTS: Record<string, string[]> = {
  'CSV': ['CSV'],
  'JSON': ['JSON'],
  'XLSX': ['XLSX'],
  'XML': ['XML'],
  'GeoJSON': ['GeoJSON', 'GEOJSON'],
  'SHP': ['SHP'],
  'GeoPackage': ['GeoPackage', 'GPKG'],
  'PDF': ['PDF'],
  'RDF': ['RDF'],
  'PX': ['PX'],
  'GTFS': ['GTFS'],
  'Parquet': ['Parquet', 'PARQUET'],
  'HTML': ['HTML'],
  'API': ['API'],
  'RDF/XML': ['RDF/XML', 'RDF XML']
}

const FORMAT_LABELS = new Map(
  Object.entries(FORMAT_VARIANTS).flatMap(([label, variants]) =>
    variants.map(value => [value.toUpperCase(), label] as const)
  )
)

const SPATIAL_VARIANTS: Record<string, string[]> = {
  'Switzerland': ['Switzerland', 'CH', 'CHE', 'Schweiz', 'Suisse'],
  'Switzerland and neighbouring countries': ['Switzerland and neighbouring countries', 'Schweiz (mit grenznahem Ausland)'],
  'Canton of Zurich': ['Canton of Zurich', 'Kanton Zürich'],
  'Canton of Bern': ['Canton of Bern', 'Kanton Bern', 'Kanton Bern / Canton de Berne'],
  'Canton of Thurgau': ['Canton of Thurgau', 'Kanton Thurgau (TG)'],
  'Canton of Geneva': ['Canton of Geneva', 'GE']
}

function normalisedKey(value: string) {
  return value
    .trim()
    .replace(/\s+/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

const SPATIAL_LABELS = new Map(
  Object.entries(SPATIAL_VARIANTS).flatMap(([label, variants]) =>
    variants.map(value => [normalisedKey(value), label] as const)
  )
)

export function normalizeFormat(value: string) {
  const cleaned = value.trim()
  const lookup = cleaned.replace(/\s+/g, ' ').toUpperCase()
  return FORMAT_LABELS.get(lookup) ?? cleaned.toUpperCase()
}

export function formatFilterValues(value: string) {
  const normalized = normalizeFormat(value)
  return FORMAT_VARIANTS[normalized] ?? [normalized]
}

export function normalizeSpatial(value: string) {
  const cleaned = value.trim()
  return SPATIAL_LABELS.get(normalisedKey(cleaned)) ?? cleaned
}

export function spatialFilterValues(value: string) {
  const normalized = normalizeSpatial(value)
  return SPATIAL_VARIANTS[normalized] ?? [normalized]
}
