import type { CatalogItem, RelationType } from '~/types/catalog'
import { catalog } from '~/data/catalog'
import { organizations } from '~/data/organizations'
import { themes } from '~/data/themes'
import { users } from '~/data/users'
import { questions } from '~/data/questions'
import { harvestSources } from '~/data/harvestSources'
import { series } from '~/data/series'
import { showcases } from '~/data/showcases'
import { statusProposals } from '~/data/proposals'
import { blogPosts } from '~/data/blog'
import { handbookArticles, handbookSections } from '~/data/handbook'
import { toolboxTools } from '~/data/toolbox'
import { featuredDatasets } from '~/data/featuredDatasets'
import type { AccessGroup } from '~/data/vocabularies'
import { conceptKinds, itemTypes, qualityRatings } from '~/data/vocabularies'

const reverseRelation: Partial<Record<RelationType, RelationType>> = {
  usesConcept: 'usedBy',
  servedBy: 'serves',
  replaces: 'replacedBy',
  related: 'related'
}

/**
 * Read access to the fictional catalog data in app/data/ plus lookup helpers.
 * Prototypes that change data should keep their changes in their own composable
 * (useLocalStorage, with a reset function), see CLAUDE.md rule 5.
 */
export function useCatalog() {
  const getItem = (id: string) => catalog.find(item => item.id === id)
  const getOrganization = (id: string) => organizations.find(org => org.id === id)
  const getTheme = (id: string) => themes.find(theme => theme.id === id)
  const getUser = (id: string) => users.find(user => user.id === id)
  const getHarvestSource = (id: string) => harvestSources.find(source => source.id === id)
  const getSeries = (id: string) => series.find(entry => entry.id === id)
  /** Direct sub-units of an organisation */
  const getChildOrganizations = (id: string) => organizations.filter(org => org.parentId === id)
  /** Parent organisation, if the organisation is a sub-unit */
  const getParentOrganization = (id: string) => {
    const org = organizations.find(entry => entry.id === id)
    return org?.parentId ? organizations.find(entry => entry.id === org.parentId) : undefined
  }
  /**
   * Entries of an organisation, optionally including its sub-units.
   * Published entries only by default; the publisher area also needs drafts and entries in review.
   */
  const getOrganizationItems = (id: string, { includeChildren = false, includeUnpublished = false } = {}) => {
    const ids = new Set([id, ...(includeChildren ? getChildOrganizations(id).map(org => org.id) : [])])
    return catalog.filter(item =>
      ids.has(item.publisherId) && (includeUnpublished || item.publicationStatus === 'published')
    )
  }
  const getShowcase = (id: string) => showcases.find(entry => entry.id === id)
  const getBlogPost = (id: string) => blogPosts.find(post => post.id === id)
  const getHandbookArticle = (id: string) => handbookArticles.find(article => article.id === id)
  const getToolboxTool = (id: string) => toolboxTools.find(tool => tool.id === id)
  /** Open status proposals for the entries of an organisation */
  /** Status proposals for entries of an organisation and its sub-units */
  const getProposalsForOrganization = (organizationId: string) => {
    const ids = new Set([organizationId, ...getChildOrganizations(organizationId).map(org => org.id)])
    return statusProposals.filter((proposal) => {
      const item = catalog.find(entry => entry.id === proposal.itemId)
      return Boolean(item && ids.has(item.publisherId))
    })
  }
  /** "Selected open datasets" of the home page: published open datasets only, in the editorial order */
  const getFeaturedDatasets = () => featuredDatasets.flatMap(({ itemId, teaser }) => {
    const item = getItem(itemId)
    return item && item.publicationStatus === 'published' && item.isOpenData ? [{ item, teaser }] : []
  })
  const getQuestions = (itemId: string) => questions.filter(question => question.itemId === itemId)
  /** Published showcases that use this entry */
  const getShowcasesForItem = (itemId: string) => showcases.filter(showcase => showcase.status === 'published' && showcase.itemIds.includes(itemId))
  /** Published entries that belong to a dataset series */
  const getSeriesItems = (seriesId: string) => catalog.filter(item => item.seriesId === seriesId && item.publicationStatus === 'published')

  /** Stored and derived (reverse) relations of an entry, without duplicates */
  /**
   * Stored and derived relationships of an entry. Drafts and entries in review are left out (FR-28): they are
   * not part of the public catalogue, so a link to them would lead to "not found".
   */
  function getRelations(item: CatalogItem): { type: RelationType, item: CatalogItem }[] {
    const result: { type: RelationType, item: CatalogItem }[] = []
    const add = (type: RelationType, target?: CatalogItem) => {
      if (target && target.publicationStatus === 'published' && !result.some(r => r.type === type && r.item.id === target.id)) {
        result.push({ type, item: target })
      }
    }

    item.relations.forEach(relation => add(relation.type, getItem(relation.targetId)))
    catalog.forEach((other) => {
      other.relations
        .filter(relation => relation.targetId === item.id)
        .forEach((relation) => {
          const type = reverseRelation[relation.type]
          if (type) {
            add(type, other)
          }
        })
    })

    return result
  }

  function getQualityRating(score: number) {
    return qualityRatings.find(rating => score >= rating.min) ?? qualityRatings[qualityRatings.length - 1]!
  }

  /** Mutually exclusive access group: open data, other public content, restricted, non-public */
  function getAccessGroup(item: CatalogItem): AccessGroup {
    if (item.isOpenData) {
      return 'open'
    }
    return item.accessRights
  }

  /**
   * Type label of an entry: concepts use their kind (code list, nomenclature, data structure, mapping table)
   * instead of the umbrella term "Code list / standard"
   */
  function getTypeLabel(item: Pick<CatalogItem, 'type' | 'conceptKind'>) {
    return item.type === 'concept' && item.conceptKind ? conceptKinds[item.conceptKind].label : itemTypes[item.type].label
  }
  /** Icon of the type; code lists and standards get the icon of their kind (code list, data structure …) */
  function getTypeIcon(item: Pick<CatalogItem, 'type' | 'conceptKind'>): string {
    return (item.type === 'concept' && item.conceptKind ? conceptKinds[item.conceptKind].icon : undefined)
      ?? itemTypes[item.type].icon!
  }

  /**
   * Data models a dataset or API follows (dct:conformsTo and "uses" relations to entries of kind 'datastructure')
   * that describe attributes. Used by the section "Data structure" and its sub-page /catalogue/<id>/structure.
   */
  function getLinkedDataModels(item: CatalogItem): CatalogItem[] {
    const ids = new Set([
      ...(item.conformsTo ?? []),
      ...getRelations(item).filter(relation => relation.type === 'usesConcept').map(relation => relation.item.id)
    ])
    return [...ids]
      .map(id => getItem(id))
      .filter((entry): entry is CatalogItem => entry?.conceptKind === 'datastructure' && Boolean(entry.structure?.length))
  }

  /** Showcases of an organisation: built by the organisation itself, or by others with its data */
  function getShowcasesForOrganization(organizationId: string) {
    const ids = new Set([organizationId, ...getChildOrganizations(organizationId).map(org => org.id)])
    const published = showcases.filter(showcase => showcase.status === 'published')
    const ownItems = new Set(catalog.filter(item => ids.has(item.publisherId)).map(item => item.id))
    return {
      own: published.filter(showcase => showcase.organizationId && ids.has(showcase.organizationId)),
      byUsers: published.filter(showcase => !(showcase.organizationId && ids.has(showcase.organizationId)) && showcase.itemIds.some(id => ownItems.has(id)))
    }
  }

  /** True if at least one distribution has a broken link */
  const hasBrokenLink = (item: CatalogItem) => item.distributions.some(d => d.linkStatus === 'broken')

  return {
    catalog,
    organizations,
    themes,
    users,
    questions,
    harvestSources,
    series,
    showcases,
    blogPosts,
    handbookArticles,
    handbookSections,
    toolboxTools,
    statusProposals,
    getItem,
    getFeaturedDatasets,
    getOrganization,
    getTheme,
    getUser,
    getHarvestSource,
    getSeries,
    getShowcase,
    getBlogPost,
    getHandbookArticle,
    getToolboxTool,
    getProposalsForOrganization,
    getChildOrganizations,
    getParentOrganization,
    getOrganizationItems,
    getQuestions,
    getShowcasesForItem,
    getSeriesItems,
    getShowcasesForOrganization,
    getTypeLabel,
    getTypeIcon,
    getRelations,
    getLinkedDataModels,
    getQualityRating,
    getAccessGroup,
    hasBrokenLink
  }
}
