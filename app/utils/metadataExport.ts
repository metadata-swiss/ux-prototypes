// Machine-readable metadata export for detail pages (FR-11, wireframe "Export metadata").
// The prototype offers JSON, JSON-LD, Turtle and RDF/XML – the formats the real platform provides.
import type { CatalogItem, Organization } from '~/types/catalog'
import { catalogItemJsonLd } from '~/utils/structuredData'

/** DCAT-AP CH style JSON: the fields the prototype models, with their property names */
export function catalogItemDcat(item: CatalogItem, publisher: Organization | undefined, url: string) {
  return {
    '@id': url,
    'dct:identifier': item.id,
    'dct:title': item.title,
    'dct:description': item.description,
    'dct:publisher': publisher
      ? { '@id': publisher.website, 'foaf:name': publisher.name }
      : undefined,
    'dcat:theme': item.themeIds,
    'dcat:keyword': item.keywords,
    'dct:language': item.languages,
    'dct:accessRights': item.accessRights,
    'dct:license': item.license,
    'dct:spatial': item.spatial,
    'dct:temporal': item.temporal
      ? { 'dcat:startDate': item.temporal.start, 'dcat:endDate': item.temporal.end }
      : undefined,
    'dct:accrualPeriodicity': item.periodicity,
    'dct:issued': item.issued,
    'dct:modified': item.modified,
    'dcat:contactPoint': {
      'vcard:fn': item.contactPoint.name,
      'vcard:hasEmail': item.contactPoint.email
    },
    'dcat:distribution': item.distributions.map(distribution => ({
      '@id': `${url}#${distribution.id}`,
      'dct:title': distribution.title,
      'dcat:mediaType': distribution.format,
      'dcat:accessURL': distribution.url,
      'dcat:byteSize': distribution.size
    })),
    'dcat:inSeries': item.seriesId,
    'mds:registrationStatus': item.registrationStatus,
    'mds:publicationLevel': item.publicationLevel
  }
}

/** Minimal Turtle serialisation of the same fields */
export function catalogItemTurtle(item: CatalogItem, publisher: Organization | undefined, url: string) {
  const escape = (value: string) => value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n')
  const lines = [
    '@prefix dcat: <http://www.w3.org/ns/dcat#> .',
    '@prefix dct: <http://purl.org/dc/terms/> .',
    '@prefix foaf: <http://xmlns.com/foaf/0.1/> .',
    '@prefix vcard: <http://www.w3.org/2006/vcard/ns#> .',
    '',
    `<${url}> a dcat:Dataset ;`,
    `  dct:identifier "${escape(item.id)}" ;`,
    `  dct:title "${escape(item.title)}"@en ;`,
    `  dct:description "${escape(item.description)}"@en ;`,
    ...(publisher ? [`  dct:publisher [ a foaf:Organization ; foaf:name "${escape(publisher.name)}" ] ;`] : []),
    `  dct:accessRights <http://publications.europa.eu/resource/authority/access-right/${item.accessRights.toUpperCase().replace('-', '_')}> ;`,
    `  dct:language ${item.languages.map(language => `"${language}"`).join(', ')} ;`,
    `  dct:issued "${item.issued}"^^<http://www.w3.org/2001/XMLSchema#date> ;`,
    `  dct:modified "${item.modified}"^^<http://www.w3.org/2001/XMLSchema#date> ;`,
    `  dcat:contactPoint [ a vcard:Kind ; vcard:fn "${escape(item.contactPoint.name)}" ; vcard:hasEmail <mailto:${escape(item.contactPoint.email)}> ] ;`,
    ...item.distributions.map(distribution =>
      `  dcat:distribution [ a dcat:Distribution ; dct:title "${escape(distribution.title)}" ; dcat:mediaType "${escape(distribution.format)}" ; dcat:accessURL <${distribution.url}> ] ;`
    ),
    '  .'
  ]
  return lines.join('\n')
}

/** Minimal RDF/XML serialisation of the same fields */
export function catalogItemRdfXml(item: CatalogItem, publisher: Organization | undefined, url: string) {
  const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  return `<?xml version="1.0" encoding="UTF-8"?>
<rdf:RDF
  xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
  xmlns:dcat="http://www.w3.org/ns/dcat#"
  xmlns:dct="http://purl.org/dc/terms/"
  xmlns:foaf="http://xmlns.com/foaf/0.1/">
  <dcat:Dataset rdf:about="${escape(url)}">
    <dct:identifier>${escape(item.id)}</dct:identifier>
    <dct:title xml:lang="en">${escape(item.title)}</dct:title>
    <dct:description xml:lang="en">${escape(item.description)}</dct:description>
${publisher ? `    <dct:publisher><foaf:Organization><foaf:name>${escape(publisher.name)}</foaf:name></foaf:Organization></dct:publisher>` : ''}
    <dct:accessRights>${escape(item.accessRights)}</dct:accessRights>
    <dct:issued rdf:datatype="http://www.w3.org/2001/XMLSchema#date">${escape(item.issued)}</dct:issued>
    <dct:modified rdf:datatype="http://www.w3.org/2001/XMLSchema#date">${escape(item.modified)}</dct:modified>
${item.distributions.map(distribution => `    <dcat:distribution rdf:parseType="Resource">
      <dct:title>${escape(distribution.title)}</dct:title>
      <dcat:mediaType>${escape(distribution.format)}</dcat:mediaType>
      <dcat:accessURL rdf:resource="${escape(distribution.url)}"/>
    </dcat:distribution>`).join('\n')}
  </dcat:Dataset>
</rdf:RDF>
`
}

export type ExportFormat = 'json' | 'jsonld' | 'turtle' | 'rdfxml'

export const exportFormats: { value: ExportFormat, label: string, mime: string, extension: string }[] = [
  { value: 'json', label: 'JSON', mime: 'application/json', extension: 'json' },
  { value: 'jsonld', label: 'JSON-LD', mime: 'application/ld+json', extension: 'jsonld' },
  { value: 'turtle', label: 'Turtle', mime: 'text/turtle', extension: 'ttl' },
  { value: 'rdfxml', label: 'RDF/XML', mime: 'application/rdf+xml', extension: 'rdf' }
]

/** Serialises an entry in the requested format */
export function serialiseItem(format: ExportFormat, item: CatalogItem, publisher: Organization | undefined, url: string) {
  switch (format) {
    case 'jsonld':
      return JSON.stringify(catalogItemJsonLd(item, publisher, url), null, 2)
    case 'turtle':
      return catalogItemTurtle(item, publisher, url)
    case 'rdfxml':
      return catalogItemRdfXml(item, publisher, url)
    default:
      return JSON.stringify(catalogItemDcat(item, publisher, url), null, 2)
  }
}
