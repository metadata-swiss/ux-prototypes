// UI labels (British English), icons and semantic colours for all code values of the data model.
// Use these instead of writing labels inline so that wording stays consistent across prototypes.
// Terms and meaning: context/DOMAIN.md
import type {
  AccessRights,
  CatalogItem,
  Question,
  AdminLevel,
  CatalogItemType,
  ChannelKind,
  ConceptKind,
  Language,
  License,
  LinkStatus,
  Periodicity,
  PublicationLevel,
  PublicationStatus,
  RegistrationStatus,
  Confidentiality,
  HarvestSource,
  RelationType,
  Showcase,
  StructureAttribute,
  UserRole,
  VersionEntry
} from '~/types/catalog'

type SemanticColor = 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'

interface VocabEntry {
  label: string
  /** Plural or longer label where needed */
  labelPlural?: string
  description?: string
  icon?: string
  color?: SemanticColor
}

export const itemTypes: Record<CatalogItemType, VocabEntry> = {
  dataset: { label: 'Dataset', labelPlural: 'Datasets', icon: 'i-lucide-database', description: 'A collection of data, e.g. a table or geodata, that you can download.' },
  dataservice: { label: 'API', labelPlural: 'APIs', icon: 'i-lucide-plug', description: 'A technical interface that lets software retrieve data automatically.' },
  concept: { label: 'Code list / standard', labelPlural: 'Code lists & standards', icon: 'i-lucide-list-tree', description: 'Binding values and classifications, e.g. the municipality numbers.' },
  publicservice: { label: 'Public service', labelPlural: 'Public services', icon: 'i-lucide-landmark', description: 'A service provided by an authority, e.g. an online application.' }
}

/**
 * The six resource types of the catalogue, as tabs in the search and counts on organisation pages (team review,
 * 9 December 2026; wireframe metadata-swiss-prototype.html: Dataset, DataService, PublicService, Concept, Model,
 * MappingTable). Data models and mapping tables are stored as concepts of kind 'datastructure' and 'mapping';
 * getResourceType() in app/utils/resourceType.ts maps an entry to its resource type.
 */
export type ResourceType = CatalogItemType | 'model' | 'mappingtable'

export const resourceTypes: Record<ResourceType, VocabEntry> = {
  dataset: itemTypes.dataset,
  dataservice: itemTypes.dataservice,
  concept: itemTypes.concept,
  publicservice: itemTypes.publicservice,
  model: { label: 'Data model', labelPlural: 'Data models', icon: 'i-lucide-table-properties', description: 'A reusable structure that several datasets follow, e.g. an eCH standard for addresses.' },
  mappingtable: { label: 'Mapping table', labelPlural: 'Mapping tables', icon: 'i-lucide-git-compare-arrows', description: 'Translates the codes of one list into those of another, e.g. old to new municipality numbers.' }
}

/** Kinds of APIs with a plain-language explanation (prototype B, step 4, FR-09) */
export const apiTypes: Record<NonNullable<CatalogItem['apiType']>, VocabEntry> = {
  'REST': { label: 'REST API', description: 'A web interface that returns data (usually JSON) for simple web requests.' },
  'SOAP': { label: 'SOAP web service', description: 'An older, XML-based web service. Common in administrative software.' },
  'SPARQL': { label: 'SPARQL endpoint', description: 'Query linked data with the SPARQL query language.' },
  'OGC (WMS/WFS)': { label: 'Map service (OGC)', description: 'Standard map services that GIS software and web maps can display directly.' },
  'OJP': { label: 'Open Journey Planner (OJP)', description: 'European standard interface for public transport journey planning.' },
  'MCP': { label: 'MCP server', description: 'Model Context Protocol: lets AI assistants query the data directly.' }
}

// Every kind has its own icon, used wherever an entry of this kind is shown or linked (team workshop, November
// 2026: "use a dedicated icon for each resource type"); getTypeIcon() in useCatalog() picks it
export const conceptKinds: Record<ConceptKind, VocabEntry> = {
  codelist: { label: 'Code list', icon: 'i-lucide-list-ordered' },
  nomenclature: { label: 'Nomenclature', icon: 'i-lucide-folder-tree' },
  // Team review, 9 December 2026: reusable data structures are "data models", a resource type of their own
  datastructure: { label: 'Data model', icon: 'i-lucide-table-properties' },
  mapping: { label: 'Mapping table', icon: 'i-lucide-git-compare-arrows' },
  dataelement: { label: 'Data element', icon: 'i-lucide-tag', description: 'A concept with a fixed meaning and format but without a list of codes, e.g. a date or an identifier.' }
}

/** Kinds of channel of a public service; all channels share the channel icon (resourceIcons.channel) */
export const channelKinds: Record<ChannelKind, VocabEntry> = {
  online: { label: 'Online', description: 'Use the service on the internet, at any time.' },
  counter: { label: 'At the counter', description: 'Go to an office in person.' },
  phone: { label: 'By phone', description: 'Call the office.' },
  post: { label: 'By post', description: 'Send a form or a letter.' }
}

/**
 * Icons of resources that are not catalogue entries of their own: parts of an entry (distributions, the channels of
 * a public service) and related pages. Same rule as above: one icon per resource type, used wherever it is linked.
 */
export const resourceIcons = {
  distribution: 'i-lucide-file-down',
  channel: 'i-lucide-monitor-smartphone',
  series: 'i-lucide-layers',
  showcase: 'i-lucide-gallery-vertical-end',
  organisation: 'i-lucide-building-2'
} as const

export const adminLevels: Record<AdminLevel, VocabEntry> = {
  federal: { label: 'Confederation' },
  cantonal: { label: 'Canton' },
  communal: { label: 'Municipality / city' },
  other: { label: 'Other public organisation' }
}

export const accessRights: Record<AccessRights, VocabEntry> = {
  'public': { label: 'Public', icon: 'i-lucide-globe', color: 'success', description: 'Accessible to everyone.' },
  'restricted': { label: 'Restricted', icon: 'i-lucide-shield', color: 'warning', description: 'Access only on request or under a contract.' },
  'non-public': { label: 'Non-public', icon: 'i-lucide-lock', color: 'neutral', description: 'Visible within the administration only. The description is visible, the data itself is not.' }
}

export const licenses: Record<License, VocabEntry> = {
  'terms_open': { label: 'Open use', icon: 'i-lucide-circle-check' },
  'terms_by': { label: 'Open use. Must provide the source.', icon: 'i-lucide-quote' },
  'terms_ask': { label: 'Open use. Commercial use requires permission of the data owner.', icon: 'i-lucide-hand' },
  'terms_by_ask': { label: 'Open use. Must provide the source. Commercial use requires permission of the data owner.', icon: 'i-lucide-hand' },
  'cc-by-4.0': { label: 'Creative Commons CC BY 4.0', icon: 'i-lucide-creative-commons' },
  'none': { label: 'No terms of use (not open)', icon: 'i-lucide-ban' }
}

/** One condition of the terms of use, shown with an icon in "Data usage" and in the hero of the detail page */
export interface UsageCondition {
  label: string
  icon: string
  /** success = allowed without conditions, warning = allowed with a condition, neutral = not open */
  color: 'success' | 'warning' | 'neutral'
}

/** The three questions of the old opendata.swiss terms of use, each answered with an icon (team review, 9 December 2026) */
export const usageConditions = {
  nonCommercial: { label: 'Non-commercial use allowed', icon: 'i-lucide-user-check', color: 'success' },
  commercial: { label: 'Commercial use allowed', icon: 'i-lucide-briefcase-business', color: 'success' },
  commercialAsk: { label: 'Commercial use only with permission of the data owner', icon: 'i-lucide-hand', color: 'warning' },
  sourceFree: { label: 'No need to name the source', icon: 'i-lucide-quote', color: 'success' },
  sourceRequired: { label: 'You must name the source', icon: 'i-lucide-quote', color: 'warning' },
  notOpen: { label: 'No open terms of use: ask the publisher', icon: 'i-lucide-ban', color: 'neutral' }
} as const satisfies Record<string, UsageCondition>

/**
 * Terms of use as conditions with icons, like the terms of use of the old opendata.swiss. `code` is the short name of
 * the opendata.swiss terms (Opendata OPEN, BY, ASK, BY ASK).
 */
export const licenseTerms: Record<License, { code?: string, conditions: UsageCondition[] }> = {
  'terms_open': { code: 'Opendata OPEN', conditions: [usageConditions.nonCommercial, usageConditions.commercial, usageConditions.sourceFree] },
  'terms_by': { code: 'Opendata BY', conditions: [usageConditions.nonCommercial, usageConditions.commercial, usageConditions.sourceRequired] },
  'terms_ask': { code: 'Opendata ASK', conditions: [usageConditions.nonCommercial, usageConditions.commercialAsk, usageConditions.sourceFree] },
  'terms_by_ask': { code: 'Opendata BY ASK', conditions: [usageConditions.nonCommercial, usageConditions.commercialAsk, usageConditions.sourceRequired] },
  'cc-by-4.0': { code: 'CC BY 4.0', conditions: [usageConditions.nonCommercial, usageConditions.commercial, usageConditions.sourceRequired] },
  'none': { conditions: [usageConditions.notOpen] }
}

export const periodicities: Record<Periodicity, VocabEntry> = {
  realtime: { label: 'Continuous (real time)' },
  daily: { label: 'Daily' },
  weekly: { label: 'Weekly' },
  monthly: { label: 'Monthly' },
  quarterly: { label: 'Quarterly' },
  yearly: { label: 'Yearly' },
  irregular: { label: 'Irregular' }
}

export const languages: Record<Language, VocabEntry> = {
  de: { label: 'German' },
  fr: { label: 'French' },
  it: { label: 'Italian' },
  en: { label: 'English' },
  rm: { label: 'Romansh' }
}

/** Official languages of the Confederation (Leitfaden ch. 7.4: at least two are required) */
export const officialLanguages: Language[] = ['de', 'fr', 'it']

export const publicationStatuses: Record<PublicationStatus, VocabEntry> = {
  draft: { label: 'Draft', color: 'neutral', icon: 'i-lucide-pencil' },
  review: { label: 'In review', color: 'info', icon: 'i-lucide-hourglass' },
  published: { label: 'Published', color: 'success', icon: 'i-lucide-circle-check' },
  archived: { label: 'Archived', color: 'neutral', icon: 'i-lucide-archive' }
}

/**
 * Registration status (maturity) of a catalogue entry, based on ISO/IEC 11179 as used by I14Y
 * (Leitfaden zur Veröffentlichung von Metadaten, chapter 7.2).
 */
export const registrationStatuses: Record<RegistrationStatus, VocabEntry> = {
  'initial': { label: 'Initial', color: 'neutral', description: 'Being recorded or revised. Not complete yet, quality not checked.' },
  'candidate': { label: 'Candidate', color: 'neutral', description: 'Complete, but not yet reviewed.' },
  'recorded': { label: 'Recorded', color: 'info', description: 'Complete and reviewed by a data steward.' },
  'qualified': { label: 'Qualified', color: 'info', description: 'Has the potential to become a standard.' },
  'standard': { label: 'Standard', color: 'success', description: 'Defined as a standard by a recognised expert group (e.g. eCH, ISO).' },
  'preferred-standard': { label: 'Preferred standard', color: 'success', description: 'The standard that public administration should use in preference to others.' },
  'superseded': { label: 'Superseded', color: 'warning', description: 'Replaced by a newer entry. Use the newer one.' },
  'withdrawn': { label: 'Withdrawn', color: 'neutral', description: 'Was registered once, but has been withdrawn.' }
}

/** Publication level: is the metadata record visible in the public catalogue or only internally? */
export const publicationLevels: Record<PublicationLevel, VocabEntry> = {
  internal: { label: 'Internal', icon: 'i-lucide-lock', color: 'neutral', description: 'Visible within the administration only. The data itself may still be public.' },
  public: { label: 'Public', icon: 'i-lucide-globe', color: 'success', description: 'Visible in the public catalogue.' }
}

/** Confidentiality of the data itself (internal governance field, not the access level) */
export const confidentialityLevels: Record<Confidentiality, VocabEntry> = {
  'none': { label: 'No personal data' },
  'personal-data': { label: 'Personal data', color: 'warning' },
  'sensitive': { label: 'Sensitive personal data', color: 'error' }
}

export const linkStatuses: Record<LinkStatus, VocabEntry> = {
  ok: { label: 'Link works', icon: 'i-lucide-circle-check', color: 'success' },
  redirect: { label: 'Redirect', icon: 'i-lucide-corner-down-right', color: 'warning' },
  broken: { label: 'Broken link', icon: 'i-lucide-circle-x', color: 'error' },
  unchecked: { label: 'Not checked', icon: 'i-lucide-circle-help', color: 'neutral' }
}

export const relationTypes: Record<RelationType, VocabEntry> = {
  usesConcept: { label: 'Uses code list / standard', icon: 'i-lucide-list-tree', description: 'This entry uses these code lists or standards. Data that uses the same code list can be combined easily.' },
  usedBy: { label: 'Used by', icon: 'i-lucide-network', description: 'These entries use this one, for example datasets that contain these codes.' },
  servedBy: { label: 'Available via API', icon: 'i-lucide-plug', description: 'The data can also be retrieved automatically via these APIs.' },
  serves: { label: 'Provides data for', icon: 'i-lucide-database', description: 'This API provides the data of these entries.' },
  replaces: { label: 'Replaces', icon: 'i-lucide-history', description: 'This entry is the newer version of:' },
  replacedBy: { label: 'Replaced by', icon: 'i-lucide-circle-arrow-right', color: 'warning', description: 'This entry is outdated. Use the newer version instead:' },
  related: { label: 'Related content', icon: 'i-lucide-link', description: 'Content on a similar topic.' }
}

/** Status of a question to the publisher (prototype B, step 5) */
export const questionStatuses: Record<Question['status'], VocabEntry> = {
  open: { label: 'Not answered yet', icon: 'i-lucide-clock', color: 'neutral' },
  answered: { label: 'Answered', icon: 'i-lucide-message-circle-reply', color: 'success' }
}

export const userRoles: Record<UserRole, VocabEntry> = {
  'data-user': { label: 'Data user' },
  'data-steward': { label: 'Data provider (submitter)' },
  'publisher-admin': { label: 'Data provider (organisation administrator)' },
  'catalog-admin': { label: 'Platform administrator (FSO)' }
}

/**
 * Mutually exclusive access groups used for filtering (prototype A, step 4).
 * Derived from `isOpenData` and `accessRights`, see accessGroupOf().
 */
export type AccessGroup = 'open' | 'public' | 'restricted' | 'non-public'

export const accessGroups: Record<AccessGroup, VocabEntry> = {
  'open': { label: 'Open data', icon: 'i-lucide-lock-open', color: 'success', description: 'Free to use under the terms of use (Open Government Data).' },
  'public': { label: 'Public, not open data', icon: 'i-lucide-globe', color: 'neutral', description: 'Visible to everyone but not published as open data, e.g. public services.' },
  'restricted': { label: 'Restricted', icon: 'i-lucide-shield', color: 'warning', description: 'Access only on request or under a contract.' },
  'non-public': { label: 'Non-public', icon: 'i-lucide-lock', color: 'neutral', description: 'Within the administration only. The description is visible, the data itself is not.' }
}

/** Answer to "Can I use this data?" on detail pages (prototype B), per access group */
export const usageSummaries: Record<AccessGroup, VocabEntry> = {
  'open': { label: 'Yes, free to use', icon: 'i-lucide-circle-check', color: 'success', description: 'You may use, share and combine this data under the terms of use below.' },
  'public': { label: 'Visible to everyone', icon: 'i-lucide-globe', color: 'neutral', description: 'This entry is public, but it is not published as open data.' },
  'restricted': { label: 'Only on request', icon: 'i-lucide-shield', color: 'warning', description: 'The data is available on request or under a contract.' },
  'non-public': { label: 'Administration only', icon: 'i-lucide-lock', color: 'neutral', description: 'Only the description is public. The data itself is available to authorised administrative units only.' }
}

/** Short signals shown on search results and detail pages */
export const signals = {
  openData: { label: 'Open data', icon: 'i-lucide-lock-open', color: 'success', description: 'Published as Open Government Data (OGD): free to use under the terms of use.' },
  apiAvailable: { label: 'API available', icon: 'i-lucide-plug', color: 'info', description: 'The data can also be retrieved automatically via an API.' },
  brokenLink: { label: 'Broken link', icon: 'i-lucide-circle-x', color: 'error', description: 'At least one download did not work at the last check.' },
  updated: { label: 'Updated', icon: 'i-lucide-calendar-clock' },
  quality: { label: 'Metadata quality', icon: 'i-lucide-gauge' }
} as const satisfies Record<string, VocabEntry>

/**
 * Metadata quality rating in three levels with traffic-light colours, as on data.gouv.fr ("Qualité des métadonnées",
 * wish of the client, 9 December 2026): green good, orange fair, red poor. The thresholds are those of the European
 * MQA of data.europa.eu (0–405 points); "Excellent" and "Good" of the MQA are merged into "Good". Every level has its
 * own icon, so that the colour is not the only signal (WCAG 1.4.1).
 */
export const qualityRatings = [
  { value: 'good', min: 221, label: 'Good', color: 'success', icon: 'i-lucide-circle-check', meaning: 'The description is complete or nearly complete: you find what you need to judge and use the data.' },
  { value: 'fair', min: 121, label: 'Fair', color: 'warning', icon: 'i-lucide-triangle-alert', meaning: 'Some information is missing, for example the terms of use, a contact or a description of the columns.' },
  { value: 'poor', min: 0, label: 'Poor', color: 'error', icon: 'i-lucide-circle-x', meaning: 'Important information is missing. Ask the publisher before you rely on the data.' }
] as const satisfies { value: string, min: number, label: string, color: SemanticColor, icon: string, meaning: string }[]

/** Key of a quality level, used by the search filter `?quality=good,fair` */
export type QualityLevel = typeof qualityRatings[number]['value']

export const QUALITY_MAX = 405

/** Kinds of showcases (opendata.swiss); used on /showcases, detail pages and the submission form */
export const showcaseContentTypes: Record<Showcase['contentType'], VocabEntry> = {
  visualisation: { label: 'Data visualisation', icon: 'i-lucide-chart-scatter' },
  application: { label: 'Application', icon: 'i-lucide-app-window' },
  blog: { label: 'Blog post', icon: 'i-lucide-newspaper' },
  study: { label: 'Study', icon: 'i-lucide-file-text' }
}

/** Who built a showcase (filter on /showcases) */
export const showcaseAuthorTypes: Record<Showcase['authorType'], VocabEntry> = {
  organisation: { label: 'Organisation', icon: 'i-lucide-building-2' },
  private: { label: 'Private person', icon: 'i-lucide-user' }
}

/** Semantic versioning of concepts (GAP analysis ch. 10, "Versionierung") */
export const versionChanges: Record<VersionEntry['change'], VocabEntry> = {
  major: { label: 'Major change', color: 'error', description: 'Breaking change, e.g. codes removed. Applications must be adapted.' },
  minor: { label: 'Minor change', color: 'info', description: 'Compatible extension, e.g. codes added.' },
  patch: { label: 'Correction', color: 'neutral', description: 'Corrections only, e.g. spelling of labels.' }
}

/** Data types of the attributes of a data structure */
export const attributeDataTypes: Record<StructureAttribute['dataType'], VocabEntry> = {
  'Text': { label: 'Text' },
  'Integer': { label: 'Whole number' },
  'Decimal': { label: 'Decimal number' },
  'Date': { label: 'Date' },
  'Date and time': { label: 'Date and time' },
  'Year': { label: 'Year' },
  'Boolean': { label: 'Yes / no' },
  'Code': { label: 'Code from a list' },
  'Identifier': { label: 'Identifier' },
  'Geometry': { label: 'Geometry' }
}

/** Labels of the metadata fields on detail pages (sections "Details" and "System information") */
export const fieldLabels = {
  publisher: 'Publisher',
  updated: 'Updated',
  updateFrequency: 'Update frequency',
  areaCovered: 'Area covered',
  timePeriod: 'Time period',
  temporalResolution: 'Time resolution',
  languages: 'Languages',
  themes: 'Themes',
  keywords: 'Keywords',
  metadataQuality: 'Metadata quality',
  source: 'Source',
  firstPublished: 'First published',
  identifier: 'Identifier',
  permalink: 'Permanent link',
  landingPage: 'More information',
  conformsTo: 'Conforms to',
  version: 'Version',
  lifecycle: 'Lifecycle',
  registrationStatus: 'Registration status',
  publicationStatus: 'Publication status',
  downloads: 'Downloads',
  dataAccess: 'Data access',
  format: 'Format',
  size: 'Size',
  encoding: 'Encoding',
  description: 'Description',
  address: 'Address'
} as const

/** Status of a harvester or of one import run */
export const harvestStatuses: Record<HarvestSource['status'], VocabEntry> = {
  ok: { label: 'OK', icon: 'i-lucide-circle-check', color: 'success' },
  warning: { label: 'Warning', icon: 'i-lucide-triangle-alert', color: 'warning' },
  error: { label: 'Error', icon: 'i-lucide-circle-x', color: 'error' }
}

/** Editorial state of a showcase, including submissions that are still drafts or were rejected */
export const showcaseStatuses: Record<'draft' | 'submitted' | 'in-review' | 'published' | 'rejected', VocabEntry> = {
  'draft': { label: 'Draft', icon: 'i-lucide-pencil', color: 'neutral' },
  'submitted': { label: 'Submitted', icon: 'i-lucide-inbox', color: 'info' },
  'in-review': { label: 'In review', icon: 'i-lucide-eye', color: 'warning' },
  'published': { label: 'Published', icon: 'i-lucide-circle-check', color: 'success' },
  'rejected': { label: 'Rejected', icon: 'i-lucide-circle-x', color: 'error' }
}

/** Decision on a status proposal */
export const proposalStatuses: Record<'open' | 'approved' | 'rejected', VocabEntry> = {
  open: { label: 'Awaiting review', icon: 'i-lucide-clock', color: 'info' },
  approved: { label: 'Approved', icon: 'i-lucide-check', color: 'success' },
  rejected: { label: 'Rejected', icon: 'i-lucide-x', color: 'error' }
}
