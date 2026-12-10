import type { CatalogItem } from '~/types/catalog'
import type { ResourceType } from '~/data/vocabularies'
import { resourceTypes } from '~/data/vocabularies'

// Resource type of an entry (team review, 9 December 2026): data models and mapping tables are concepts of kind
// 'datastructure' and 'mapping' in the data, but resource types of their own in the search and on organisation
// pages. The database search uses the same rule in SQL (RESOURCE_TYPE_EXPRESSION in server/utils/search.ts).

/** Order of the tabs and counts, as in the wireframe metadata-swiss-prototype.html */
export const RESOURCE_TYPE_ORDER: ResourceType[] = ['dataset', 'dataservice', 'publicservice', 'concept', 'model', 'mappingtable']

export function getResourceType(item: Pick<CatalogItem, 'type' | 'conceptKind'>): ResourceType {
  if (item.type === 'concept' && item.conceptKind === 'datastructure') {
    return 'model'
  }
  if (item.type === 'concept' && item.conceptKind === 'mapping') {
    return 'mappingtable'
  }
  return item.type
}

export function isResourceType(value: string): value is ResourceType {
  return value in resourceTypes
}
