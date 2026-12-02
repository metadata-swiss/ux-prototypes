import type { ArchivePreview, CatalogItem, Distribution, DocumentPreview, GeoAdminLayer, MapPreview, Preview, TextPreview } from '~/types/catalog'

// Which file of an entry can be previewed before downloading, and how (FR-07, OA-4: "preview before
// download", 27 % of the FSO survey 2022). Every file type that a browser can show gets a preview:
//
// | Kind     | Formats                                               | Content in the prototype                        |
// | table    | CSV, XLSX, XLS, PX, Parquet                           | own rows, else the entry preview or the codes   |
// | map      | GeoJSON, SHP, GeoPackage, WMS, WMTS, WFS, GDB, GPX    | schematic map, layer of map.geo.admin.ch        |
// |          | (GeoJSON also as text: its first features)            |                                                 |
// | text     | JSON, XML, RDF, RDF/XML, JSON-LD, TXT, MARKDOWN, SQL  | own lines, else derived from the table rows     |
// | document | PDF                                                   | first page and table of contents                |
// | archive  | ZIP, GZIP, GTFS                                       | list of the files inside                        |
// | media    | PDF, PNG, JPEG, GIF, SVG, MP4 of real records          | the file itself, loaded only on request         |
//
// No preview: APIs and services (they have their own page), websites (HTML), binary files (OCTET, DXF, TIFF).

/** Formats the entry preview (item.preview) can be taken from: the first working file of these */
export const TABULAR_FORMATS = ['CSV', 'XLSX', 'JSON', 'GeoJSON', 'PX', 'Parquet']

/** Formats shown as a table */
export const TABLE_FORMATS = ['CSV', 'XLSX', 'XLS', 'PX', 'Parquet']

/** Formats that contain geodata and get a map preview */
export const MAP_FORMATS = ['GeoJSON', 'SHP', 'GeoPackage', 'WMS', 'WMTS', 'WFS', 'GDB', 'GPX']

/** Text formats shown as code */
export const TEXT_FORMATS = ['JSON', 'XML', 'RDF', 'RDF/XML', 'JSON-LD', 'TXT', 'MARKDOWN', 'SQL']

/** Archives: the preview lists their content */
export const ARCHIVE_FORMATS = ['ZIP', 'GZIP', 'GTFS']

/** Files a browser can show directly (only for real records, whose addresses exist) */
const MEDIA_FORMATS: Record<string, MediaPreview['type']> = {
  'PDF': 'pdf',
  'PNG': 'image',
  'JPEG': 'image',
  'JPG': 'image',
  'GIF': 'image',
  'WEBP': 'image',
  'SVG+XML': 'image',
  'MP4': 'video',
  'WEBM': 'video'
}

export interface MediaPreview {
  type: 'pdf' | 'image' | 'video'
  url: string
}

export interface FilePreview {
  table?: Preview
  map: boolean
  text?: TextPreview
  document?: DocumentPreview
  archive?: ArchivePreview
  media?: MediaPreview
}

/** The file the entry preview (item.preview) is taken from */
export function getEntryPreviewSource(item: CatalogItem): Distribution | undefined {
  return item.distributions.find(d => TABULAR_FORMATS.includes(d.format) && d.linkStatus !== 'broken')
}

/** Rows that describe the content of the entry: the entry preview, the codes of a code list or a mapping sample */
export function getEntryRows(item: CatalogItem): Preview | undefined {
  if (item.preview) {
    return item.preview
  }
  if (item.codeSample?.length) {
    return {
      columns: [{ key: 'code', label: 'Code' }, { key: 'label', label: 'Label' }],
      rows: item.codeSample.map(entry => ({ code: entry.code, label: entry.label }))
    }
  }
  if (item.mappingSample?.length) {
    return {
      columns: [
        { key: 'oldCode', label: 'Old code' },
        { key: 'oldLabel', label: 'Old value' },
        { key: 'newCode', label: 'New code' },
        { key: 'newLabel', label: 'New value' },
        { key: 'validFrom', label: 'Valid from' }
      ],
      rows: item.mappingSample.map(row => ({
        oldCode: row.from.code,
        oldLabel: row.from.label,
        newCode: row.to.code,
        newLabel: row.to.label,
        validFrom: row.validFrom ?? null
      }))
    }
  }
  return undefined
}

function tablePreview(item: CatalogItem, distribution: Distribution): Preview | undefined {
  if (distribution.preview) {
    return distribution.preview
  }
  // GeoJSON is a map; it gets the table only as the source file of the entry preview (attribute table)
  if (distribution.format === 'GeoJSON') {
    return item.preview && getEntryPreviewSource(item)?.id === distribution.id ? item.preview : undefined
  }
  return TABLE_FORMATS.includes(distribution.format) ? getEntryRows(item) : undefined
}

// ---------------------------------------------------------------------------------------------------------
// Text derived from the table rows: the same records as JSON, XML or Turtle (RDF)
// ---------------------------------------------------------------------------------------------------------

const SAMPLE_ROWS = 3

/** "First 3 of 6 records" – the derived excerpts stay valid files, so the shortening is said here */
function sampleSummary(total: number, noun = 'records') {
  return total > SAMPLE_ROWS ? `First ${SAMPLE_ROWS} of ${total} ${noun}` : `${total} ${total === 1 ? noun.replace(/s$/, '') : noun}`
}

function toJson(table: Preview): string {
  return JSON.stringify(table.rows.slice(0, SAMPLE_ROWS), null, 2)
}

/** JSON-LD: the same records with schema.org as vocabulary */
function toJsonLd(table: Preview): string {
  return JSON.stringify({ '@context': { '@vocab': 'http://schema.org/' }, '@graph': table.rows.slice(0, SAMPLE_ROWS) }, null, 2)
}

function xmlEscape(value: unknown) {
  return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

/** Column key as a valid XML element name */
function xmlName(key: string) {
  const name = key.replace(/[^\w.-]/g, '_')
  return /^[A-Z_]/i.test(name) ? name : `_${name}`
}

function toXml(table: Preview): string {
  const rows = table.rows.slice(0, SAMPLE_ROWS).map(row => [
    '  <record>',
    ...Object.entries(row).map(([key, value]) => `    <${xmlName(key)}>${xmlEscape(value)}</${xmlName(key)}>`),
    '  </record>'
  ].join('\n'))
  return ['<?xml version="1.0" encoding="UTF-8"?>', '<records>', ...rows, '</records>'].join('\n')
}

function turtleLiteral(value: unknown) {
  return `"${String(value ?? '').replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
}

/** Address of a record: the first value of the row, percent-encoded (keeps "Zürich" as Z%C3%BCrich) */
function subjectOf(item: CatalogItem, row: Record<string, unknown>) {
  const first = Object.values(row)[0]
  return `https://ld.example.ch/${item.id}/${encodeURIComponent(String(first ?? '').trim().replace(/\s+/g, '-'))}`
}

function toTurtle(item: CatalogItem, table: Preview): string {
  const lines = ['@prefix skos: <http://www.w3.org/2004/02/skos/core#> .', '@prefix schema: <http://schema.org/> .', '']
  for (const row of table.rows.slice(0, SAMPLE_ROWS)) {
    if ('code' in row) {
      lines.push(`<${subjectOf(item, row)}> a skos:Concept ;`, `  skos:notation ${turtleLiteral(row.code)} ;`, `  skos:prefLabel ${turtleLiteral(row.label)} .`, '')
      continue
    }
    const rest = Object.entries(row).slice(1)
    lines.push(`<${subjectOf(item, row)}> a schema:Thing${rest.length ? ' ;' : ' .'}`)
    lines.push(...rest.map(([key, value], index) => `  schema:${xmlName(key)} ${turtleLiteral(value)}${index === rest.length - 1 ? ' .' : ' ;'}`), '')
  }
  return lines.join('\n').trim()
}

function toRdfXml(item: CatalogItem, table: Preview): string {
  const isCodeList = table.rows.some(row => 'code' in row)
  const records = table.rows.slice(0, SAMPLE_ROWS).map((row) => {
    const about = xmlEscape(subjectOf(item, row))
    if (isCodeList) {
      return `  <skos:Concept rdf:about="${about}">\n    <skos:notation>${xmlEscape(row.code)}</skos:notation>\n    <skos:prefLabel>${xmlEscape(row.label)}</skos:prefLabel>\n  </skos:Concept>`
    }
    const properties = Object.entries(row).slice(1).map(([key, value]) => `    <schema:${xmlName(key)}>${xmlEscape(value)}</schema:${xmlName(key)}>`)
    return [`  <schema:Thing rdf:about="${about}">`, ...properties, '  </schema:Thing>'].join('\n')
  })
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"',
    '         xmlns:skos="http://www.w3.org/2004/02/skos/core#"',
    '         xmlns:schema="http://schema.org/">',
    ...records,
    '</rdf:RDF>'
  ].join('\n')
}

/** The points of the schematic map as a GeoJSON feature collection (first features only) */
function toGeoJson(map: MapPreview): string {
  const features = map.points.slice(0, SAMPLE_ROWS).map(point => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [point.lon, point.lat] },
    properties: { name: point.label, ...(point.value ? { value: point.value } : {}) }
  }))
  // Coordinates on one line, as in usual GeoJSON files
  return JSON.stringify({ type: 'FeatureCollection', features }, null, 2)
    .replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g, '[$1, $2]')
}

/** JSON Schema of a data structure, from its attributes */
function toJsonSchema(item: CatalogItem): string {
  const types: Record<string, string> = { Integer: 'integer', Decimal: 'number', Boolean: 'boolean' }
  const properties = Object.fromEntries((item.structure ?? []).map(attribute => [attribute.name, {
    type: types[attribute.dataType] ?? 'string',
    ...(attribute.dataType === 'Date' ? { format: 'date' } : {}),
    ...(attribute.dataType === 'Date and time' ? { format: 'date-time' } : {}),
    title: attribute.label,
    ...(attribute.description ? { description: attribute.description } : {})
  }]))
  return JSON.stringify({
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    title: item.title,
    type: 'object',
    required: (item.structure ?? []).filter(attribute => attribute.required).map(attribute => attribute.name),
    properties
  }, null, 2)
}

function textPreview(item: CatalogItem, distribution: Distribution): TextPreview | undefined {
  if (distribution.contentPreview?.kind === 'text') {
    return distribution.contentPreview
  }
  // GeoJSON is text as well: the points of the schematic map as features
  if (distribution.format === 'GeoJSON' && item.mapPreview) {
    return { kind: 'text', syntax: 'json', content: toGeoJson(item.mapPreview), summary: sampleSummary(item.mapPreview.points.length, 'features') }
  }
  if (!TEXT_FORMATS.includes(distribution.format)) {
    return undefined
  }
  if (item.structure?.length && distribution.format === 'JSON') {
    return { kind: 'text', syntax: 'json', content: toJsonSchema(item), summary: 'JSON Schema of the data structure' }
  }
  const table = getEntryRows(item)
  if (!table) {
    return undefined
  }
  const summary = sampleSummary(table.rows.length)
  switch (distribution.format) {
    case 'XML':
      return { kind: 'text', syntax: 'xml', content: toXml(table), summary }
    case 'RDF':
      return { kind: 'text', syntax: 'turtle', content: toTurtle(item, table), summary }
    case 'RDF/XML':
      return { kind: 'text', syntax: 'xml', content: toRdfXml(item, table), summary }
    case 'JSON':
      return { kind: 'text', syntax: 'json', content: toJson(table), summary }
    case 'JSON-LD':
      return { kind: 'text', syntax: 'json', content: toJsonLd(table), summary }
    default:
      return undefined
  }
}

/** Preview of one file, or undefined if there is nothing to show (or the link does not work) */
export function getFilePreview(item: CatalogItem, distribution: Distribution): FilePreview | undefined {
  if (distribution.linkStatus === 'broken' || ['API', 'SERVICE', 'SPARQL', 'HTML'].includes(distribution.format)) {
    return undefined
  }
  const content = distribution.contentPreview
  const mediaType = MEDIA_FORMATS[distribution.format]
  const preview: FilePreview = {
    table: tablePreview(item, distribution),
    map: MAP_FORMATS.includes(distribution.format) && Boolean(item.mapPreview || item.geoAdminLayer),
    text: textPreview(item, distribution),
    document: content?.kind === 'document' ? content : undefined,
    archive: content?.kind === 'archive' ? content : undefined,
    // Real records point to real files: the browser can show them, but only after the user asks for it
    media: mediaType && item.importedFrom ? { type: mediaType, url: distribution.url } : undefined
  }
  const hasContent = preview.table || preview.map || preview.text || preview.document || preview.archive || preview.media
  return hasContent ? preview : undefined
}

/** Short description of what the preview shows, for the button's accessible name */
export function describeFilePreview(preview: FilePreview) {
  const parts = [
    preview.table && 'table',
    preview.map && 'map',
    preview.text && 'content',
    preview.document && 'first page',
    preview.archive && 'files in the archive',
    preview.media && 'file'
  ].filter(Boolean)
  return parts.join(' and ')
}

const BACKGROUND_LAYER = 'ch.swisstopo.pixelkarte-grau'

function geoAdminQuery(layer: GeoAdminLayer) {
  const [east, north] = layer.center ?? [2660000, 1190000]
  return `lang=en&center=${east},${north}&z=${layer.zoom ?? 1}&bgLayer=${BACKGROUND_LAYER}&layers=${layer.id}`
}

/** Embeddable map of map.geo.admin.ch with the layer (loaded only after the user asks for it) */
export function geoAdminEmbedUrl(layer: GeoAdminLayer) {
  return `https://map.geo.admin.ch/#/embed?${geoAdminQuery(layer)}`
}

/** The full map viewer of map.geo.admin.ch with the layer */
export function geoAdminMapUrl(layer: GeoAdminLayer) {
  return `https://map.geo.admin.ch/#/map?${geoAdminQuery(layer)}`
}
