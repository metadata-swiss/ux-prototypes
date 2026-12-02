// Structured data (schema.org JSON-LD) for detail pages, so that search engines understand the entries
// (prototype B, step 5, FR-11). Fictional demo data – the prototype is not indexed (robots: noindex).
import type { CatalogItem, Organization } from '~/types/catalog'

const LICENSE_URLS: Partial<Record<CatalogItem['license'], string>> = {
  'cc-by-4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'terms_open': 'https://opendata.swiss/en/terms-of-use',
  'terms_by': 'https://opendata.swiss/en/terms-of-use',
  'terms_ask': 'https://opendata.swiss/en/terms-of-use',
  'terms_by_ask': 'https://opendata.swiss/en/terms-of-use'
}

export function catalogItemJsonLd(item: CatalogItem, publisher: Organization | undefined, url: string) {
  const organization = publisher ? { '@type': 'GovernmentOrganization', 'name': publisher.name, 'url': publisher.website } : undefined
  const common = {
    '@context': 'https://schema.org',
    'name': item.title,
    'description': item.description,
    'url': url,
    'identifier': item.id,
    'keywords': item.keywords,
    'inLanguage': item.languages,
    'dateModified': item.modified,
    'datePublished': item.issued
  }

  if (item.type === 'dataservice') {
    return {
      ...common,
      '@type': 'WebAPI',
      'provider': organization,
      'documentation': item.documentationUrl,
      'termsOfService': LICENSE_URLS[item.license]
    }
  }

  if (item.type === 'concept') {
    return {
      ...common,
      '@type': 'DefinedTermSet',
      'publisher': organization,
      'version': item.version,
      'hasDefinedTerm': (item.codeSample ?? []).map(code => ({ '@type': 'DefinedTerm', 'termCode': code.code, 'name': code.label }))
    }
  }

  if (item.type === 'publicservice') {
    return {
      ...common,
      '@type': 'GovernmentService',
      'serviceOperator': organization,
      'areaServed': item.spatial,
      'url': item.serviceUrl ?? url
    }
  }

  return {
    ...common,
    '@type': 'Dataset',
    'creator': organization,
    'publisher': organization,
    'license': LICENSE_URLS[item.license],
    'isAccessibleForFree': item.isOpenData,
    'conditionsOfAccess': item.accessNote,
    'spatialCoverage': item.spatial,
    'temporalCoverage': item.temporal ? `${item.temporal.start}/${item.temporal.end ?? '..'}` : undefined,
    'distribution': item.distributions.map(distribution => ({
      '@type': 'DataDownload',
      'name': distribution.title,
      'encodingFormat': distribution.format,
      'contentUrl': distribution.url
    }))
  }
}
