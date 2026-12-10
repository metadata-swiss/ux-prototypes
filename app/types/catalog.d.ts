// Data model for the metadata.swiss prototypes (fictional demo data in app/data/).
// Loosely based on DCAT-AP CH / I14Y. Terms and meaning: context/DOMAIN.md

/** Kind of catalog entry */
export type CatalogItemType = 'dataset' | 'dataservice' | 'concept' | 'publicservice'

/** Sub-kind of a concept (I14Y) */
/** 'dataelement': a concept without a code list, e.g. a defined text or number (I14Y concept types String, Numeric, Date …) */
export type ConceptKind = 'codelist' | 'nomenclature' | 'datastructure' | 'mapping' | 'dataelement'

/** Administrative level of the publishing organization */
export type AdminLevel = 'federal' | 'cantonal' | 'communal' | 'other'

/** Access rights (I14Y / EU vocabulary) */
export type AccessRights = 'public' | 'restricted' | 'non-public'

/** opendata.swiss terms of use */
export type License = 'terms_open' | 'terms_by' | 'terms_ask' | 'terms_by_ask' | 'cc-by-4.0' | 'none'

export type Periodicity = 'realtime' | 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'irregular'

export type Language = 'de' | 'fr' | 'it' | 'en' | 'rm'

export type PublicationStatus = 'draft' | 'review' | 'published' | 'archived'

/**
 * Publication level: whether the metadata record is visible in the public catalogue or only
 * within the administration. Independent of the access level of the data itself.
 */
export type PublicationLevel = 'internal' | 'public'

/** Registration status (maturity) of a catalogue entry, based on ISO/IEC 11179 as used by I14Y */
export type RegistrationStatus = 'initial' | 'candidate' | 'recorded' | 'qualified' | 'standard' | 'preferred-standard' | 'superseded' | 'withdrawn'

/** Confidentiality of the data itself (not the access level), used in the internal governance fields */
export type Confidentiality = 'none' | 'personal-data' | 'sensitive'

/**
 * Internal governance fields (MDS only, not part of DCAT-AP CH). They describe who is responsible
 * for the data and how long it is kept; they are shown to signed-in users only.
 */
export interface Governance {
  /** Data owner: responsible for quality, protection and accessibility of the data */
  dataOwner?: string
  /** Data steward: responsible for the metadata of this entry */
  responsiblePerson?: string
  /** Deputy of the responsible person */
  deputy?: string
  confidentiality?: Confidentiality
  /** Retention period as text, e.g. 'Until 2034' */
  retentionPeriod?: string
}

export type LinkStatus = 'ok' | 'broken' | 'redirect' | 'unchecked'

/** Stored relations: usesConcept, servedBy, related, replaces. Derived reverse relations: usedBy, serves, replacedBy */
export type RelationType = 'usesConcept' | 'usedBy' | 'servedBy' | 'serves' | 'related' | 'replaces' | 'replacedBy'

type CuratedFormat = 'CSV' | 'JSON' | 'XLSX' | 'XML' | 'GeoJSON' | 'SHP' | 'GeoPackage' | 'PDF' | 'RDF' | 'PX' | 'GTFS' | 'Parquet' | 'HTML' | 'API'
type ImportedFormat = 'DXF' | 'GDB' | 'GPX' | 'GZIP' | 'JSON-LD' | 'MARKDOWN' | 'MP4' | 'OCTET' | 'RDF/XML' | 'SERVICE' | 'SPARQL' | 'SQL' | 'SVG+XML' | 'TIFF' | 'TXT' | 'WFS' | 'WMS' | 'WMTS' | 'XLS' | 'ZIP'
export type Format = CuratedFormat | ImportedFormat

export interface Organization {
  id: string
  name: string
  shortName: string
  level: AdminLevel
  /** Canton abbreviation for cantonal/communal organizations */
  canton?: string
  website: string
  /** Short description shown on the organisation page */
  description?: string
  /** Parent organisation (e.g. a department of a canton) */
  parentId?: string
  /** Two-letter mark shown instead of a logo */
  initials?: string
  /**
   * Logo under /logos/organisations/ (team review, 9 December 2026: real logos as on I14Y, prototype only; copied
   * once from the I14Y organisation records, the app never loads them from I14Y). Without a logo the initials are shown.
   */
  logo?: string
}

export interface Theme {
  id: string
  label: string
  icon: string
}

export interface Distribution {
  id: string
  title: string
  format: Format
  url: string
  /** Size as text, e.g. '12.4 MB' */
  size?: string
  linkStatus: LinkStatus
  /** ISO date of the last automatic link check */
  lastChecked?: string
  /** Short description of the file (dct:description) */
  description?: string
  /** ISO date when the distribution was published */
  issued?: string
  /** Character encoding of text files, e.g. 'UTF-8' */
  encoding?: string
  /** Language of the content, if it differs from the entry */
  language?: Language
  /** Preview of this file as a table (first rows); without it the entry preview is used for tabular files */
  preview?: Preview
  /** Preview of files that are not tables: text and code, documents, archives (see app/utils/filePreview.ts) */
  contentPreview?: TextPreview | DocumentPreview | ArchivePreview
}

/** First lines of a text file: JSON, XML, RDF, plain text … */
export interface TextPreview {
  kind: 'text'
  syntax: 'json' | 'xml' | 'turtle' | 'text' | 'markdown' | 'sql'
  content: string
  /** Number of lines of the whole file (fictional) */
  totalLines?: number
  /** What the excerpt shows, e.g. "First 3 of 6 records" (derived previews); replaces the line count */
  summary?: string
}

/** First page and table of contents of a document (PDF) */
export interface DocumentPreview {
  kind: 'document'
  title: string
  pages: number
  outline: string[]
  /** Paragraphs of the first page */
  excerpt: string[]
}

/** Content list of an archive (ZIP, GTFS), optionally with the first rows of one file in it */
export interface ArchivePreview {
  kind: 'archive'
  files: { name: string, size?: string, description?: string }[]
  sample?: { file: string, preview: Preview }
}

/** One attribute (column or property) of a data structure (I14Y "Datenstruktur", GAP analysis ch. 10.3) */
export interface StructureAttribute {
  name: string
  label: string
  dataType: 'Text' | 'Integer' | 'Decimal' | 'Date' | 'Date and time' | 'Year' | 'Boolean' | 'Code' | 'Identifier' | 'Geometry'
  required: boolean
  description?: string
  /** Code list or nomenclature that defines the allowed values (common data element) */
  conceptId?: string
}

/** One row of a mapping table: a value of the source mapped to a value of the target */
export interface MappingRow {
  from: CodeEntry
  to: CodeEntry
  /** ISO date from which the mapping applies */
  validFrom?: string
  /** e.g. 'Merger', 'Rename' */
  reason?: string
}

/** A version of a concept with semantic versioning (GAP analysis ch. 10, "Versionierung") */
export interface VersionEntry {
  version: string
  date: string
  change: 'major' | 'minor' | 'patch'
  note: string
}

export interface PreviewColumn {
  key: string
  label: string
  description?: string
}

export interface Preview {
  columns: PreviewColumn[]
  rows: Record<string, string | number | null>[]
  /** Number of rows in the whole file (fictional), shown as "first 6 of 4'097 rows" */
  totalRows?: number
  /** Column separator of a CSV file, e.g. ';' */
  delimiter?: string
  /** Worksheet of an Excel file the rows come from */
  sheet?: string
}

/**
 * Layer of the federal geoportal map.geo.admin.ch (swisstopo) that shows the same geodata. The file preview
 * loads it as an interactive map only when the user asks for it (external service, see CatalogFilePreview).
 */
export interface GeoAdminLayer {
  /** Layer id of map.geo.admin.ch, e.g. 'ch.bfe.ladestellen-elektromobilitaet' */
  id: string
  label: string
  /** Map centre in Swiss coordinates (LV95, E/N); default: the whole of Switzerland */
  center?: [number, number]
  /** Zoom level of map.geo.admin.ch; default 1 */
  zoom?: number
}

/** A point on the schematic map preview of geodata */
export interface MapPoint {
  lat: number
  lon: number
  label: string
  /** Optional value shown in the tooltip, e.g. the number of charging points */
  value?: string
}

/**
 * Schematic map preview for geodata (FR-07). The prototype draws the points on a simplified
 * outline instead of loading map tiles, so that it works as a static site.
 */
export interface MapPreview {
  points: MapPoint[]
  /** What the points show, e.g. 'Charging stations' */
  label: string
}

export interface Relation {
  type: RelationType
  targetId: string
}

export interface ContactPoint {
  name: string
  email: string
}

/** Kind of channel through which a public service is offered (I14Y public services: "Kanäle") */
export type ChannelKind = 'online' | 'counter' | 'phone' | 'post'

/** One channel of a public service. Fictional; contacts are organisations, never persons */
export interface ServiceChannel {
  id: string
  kind: ChannelKind
  title: string
  description: string
  /** Online channel: address of the online service */
  url?: string
  /** Counter or post: the office (organisation unit) */
  location?: string
  openingHours?: string
  /** e.g. 'Free', 'CHF 20' */
  fee?: string
  /** e.g. 'Immediately', '3 working days' */
  processingTime?: string
  languages?: Language[]
}

export interface CodeEntry {
  code: string
  label: string
}

export interface CatalogItem {
  id: string
  type: CatalogItemType
  /** Only for type 'concept' */
  conceptKind?: ConceptKind
  title: string
  description: string
  publisherId: string
  themeIds: string[]
  keywords: string[]
  languages: Language[]
  /**
   * Title and description in the official languages of the publisher (FR-29 multilingual metadata). The English
   * title and description are the language of the prototype; the detail page switches between them.
   */
  translations?: Partial<Record<Exclude<Language, 'en'>, { title: string, description: string }>>
  accessRights: AccessRights
  /** Shown/published as Open Government Data (opendata.swiss) */
  isOpenData: boolean
  license: License
  /** Additional remark on access, e.g. "Registrierung erforderlich" */
  accessNote?: string
  /** Spatial coverage as text, e.g. 'Schweiz', 'Kanton Bern' */
  spatial: string
  temporal?: { start: string, end?: string }
  periodicity: Periodicity
  /** ISO dates */
  issued: string
  modified: string
  contactPoint: ContactPoint
  publicationStatus: PublicationStatus
  /** Public catalogue or administration only (MDS governance field) */
  publicationLevel?: PublicationLevel
  /** Internal governance fields, shown to signed-in users only */
  governance?: Governance
  /** Maturity of the entry (all types); for concepts it is the maturity of the standard */
  registrationStatus?: RegistrationStatus
  /** Only for type 'concept' */
  version?: string
  /** Only for type 'concept': number of codes and a sample */
  codeCount?: number
  codeSample?: CodeEntry[]
  /** Data structures (concept kind 'datastructure'): attributes with data types and code lists. Real I14Y datasets
   * carry their own structure (SHACL) here, as in the I14Y information model */
  structure?: StructureAttribute[]
  /** Name of the dataset's own structure (I14Y), if it has one */
  structureTitle?: string
  /** Mapping tables (concept kind 'mapping'): extract of the mapping */
  mappingSample?: MappingRow[]
  /** Version history (mainly concepts) */
  versionHistory?: VersionEntry[]
  /** Website with more information about the data (dcat:landingPage) */
  landingPage?: string
  /** Standards the entry conforms to (dct:conformsTo), e.g. 'eCH-0071' */
  conformsTo?: string[]
  /** Smallest time unit of the data (dcat:temporalResolution), e.g. 'Day' */
  temporalResolution?: string
  /** Dataset series this entry belongs to (dcat:inSeries), e.g. 'Crime and criminal justice' */
  seriesId?: string
  /** Only for type 'dataservice' */
  endpointUrl?: string
  apiType?: 'REST' | 'SOAP' | 'SPARQL' | 'OGC (WMS/WFS)' | 'OJP' | 'MCP'
  documentationUrl?: string
  /** Only for type 'publicservice' */
  serviceUrl?: string
  /** Only for type 'publicservice': the ways the service is offered (online, at the counter …); each has a sub-page */
  channels?: ServiceChannel[]
  distributions: Distribution[]
  preview?: Preview
  /** Schematic map preview for geodata */
  mapPreview?: MapPreview
  /** The same geodata as a layer of map.geo.admin.ch (file preview "Map") */
  geoAdminLayer?: GeoAdminLayer
  /** External references (geocat.ch permalinks, legal bases …) shown as "Related content" */
  externalLinks?: { label: string, url: string }[]
  relations: Relation[]
  /** Real record from an import snapshot (decision E9); undefined for the curated, fictional entries */
  importedFrom?: 'opendata.swiss' | 'i14y'
  /** Name of the publisher for imported records whose organisation is not in app/data/organizations.ts */
  publisherName?: string
  /** Metadata quality according to MQA (0–405) */
  qualityScore: number
  /** How the entry got into the catalog */
  source: 'manual' | 'harvested'
  harvestSourceId?: string
  views: number
  downloads: number
}

export type UserRole = 'data-user' | 'data-steward' | 'publisher-admin' | 'catalog-admin'

export interface CatalogUser {
  id: string
  firstName: string
  /** The persona source document gives first names only; other demo accounts keep a surname */
  lastName?: string
  email: string
  role: UserRole
  organizationId?: string
  /** Persona reference in context/PERSONAS.md, e.g. 'P4' */
  persona?: string
  avatar: string
}

export interface Question {
  id: string
  itemId: string
  authorName: string
  date: string
  text: string
  answer?: { authorId: string, date: string, text: string }
  status: 'open' | 'answered'
}

export interface HarvestSource {
  id: string
  organizationId: string
  name: string
  type: 'CKAN' | 'DCAT-AP CH (RDF)' | 'CSW (geocat.ch)' | 'OpenDataSoft'
  url: string
  schedule: string
  lastRun: string
  status: 'ok' | 'warning' | 'error'
  itemCount: number
  message?: string
}

/** Dataset series (dcat:inSeries): a group of datasets published over time, e.g. a statistical series */
export interface DatasetSeries {
  id: string
  title: string
  description: string
  publisherId: string
  themeIds: string[]
  /** How often a new dataset of the series is published */
  periodicity: Periodicity
  /** First year covered by the series */
  since?: string
}

/** Showcase: an application, visualisation or story built with catalogue data (opendata.swiss) */
export interface Showcase {
  id: string
  title: string
  subtitle: string
  /** External link to the showcase */
  url: string
  contentType: 'visualisation' | 'application' | 'blog' | 'study'
  /** Dataset ids used by the showcase */
  itemIds: string[]
  themeIds: string[]
  keywords: string[]
  authorName: string
  authorType: 'organisation' | 'private'
  /** Organisation in app/data/organizations.ts, if the showcase was built by a publisher itself */
  organizationId?: string
  /** GitHub account of the author (showcase fields of opendata.swiss next) */
  githubAccount?: string
  /** Longer description, rewritten by the editorial team before publication (plain paragraphs) */
  description?: string[]
  /** ISO date of publication */
  published: string
  /** Editorial state: submitted showcases are reviewed before publication */
  status: 'submitted' | 'in-review' | 'published'
  views: number
  /** Number of users who added the showcase to their favourites */
  favourites?: number
  /** Chosen by the editorial team for "In focus" on /showcases */
  featured?: boolean
  /** Moderated comments with an optional reply of the author */
  comments?: { authorName: string, date: string, text: string, reply?: string }[]
  /** Cover picture (path under public/ or URL), shown on cards, the home page and the detail page (team review E21) */
  image?: ShowcaseMedia
  /** Further pictures shown on the detail page */
  gallery?: ShowcaseMedia[]
  /** Demo video (local file under public/) with a cover picture */
  video?: { src: string, poster: string, caption: string, type?: string }
  /** Use cases in groups, like the showcase mockup ("Concrete use cases") */
  useCases?: { group: string, items: { title: string, text: string }[] }[]
  /** "Technology and data" as plain paragraphs */
  technology?: string[]
  /** Topics the showcase covers */
  topics?: string[]
  /** "Access and terms of use" as plain paragraphs */
  access?: string[]
  /** "Tips for use" as plain paragraphs */
  tips?: string[]
  /** Set for a real showcase taken from opendata.swiss: link to the original record (decision E9) */
  source?: { label: string, url: string }
}

/** Picture of a showcase */
export interface ShowcaseMedia {
  src: string
  alt: string
  caption?: string
}

/** Blog post: news, background and announcements from the platform team (opendata.swiss / I14Y) */
export interface BlogPost {
  id: string
  title: string
  /** Short teaser shown in the list */
  summary: string
  /** Body as plain paragraphs; the prototype does not render Markdown */
  paragraphs: string[]
  authorName: string
  /** ISO date of publication */
  published: string
  themeIds: string[]
  /** Optional catalogue entries the post is about */
  itemIds: string[]
  /** Editorial state: drafts are not shown publicly */
  status: 'draft' | 'published'
  readingMinutes: number
}

/** Handbook article: step-by-step help for data providers and users */
export interface HandbookArticle {
  id: string
  title: string
  summary: string
  /** Grouping in the handbook navigation */
  section: 'getting-started' | 'publishing' | 'finding-data' | 'quality' | 'account'
  paragraphs: string[]
  /** Related catalogue entries or pages */
  links?: { label: string, to: string }[]
  /** Order inside the section */
  order: number
}

/**
 * Persona for design and test work. Content comes from context/PERSONAS.md, which is the English
 * working version of the project's source documents; nothing here is empirically validated.
 */
export interface Persona {
  /** 'P1' … 'P7' */
  id: string
  name: string
  /** Pronoun used in the source document */
  pronoun: 'she' | 'he' | 'it'
  role: string
  /** Short addition to the role, e.g. '(basic knowledge)' */
  roleNote?: string
  group: 'platform' | 'provider' | 'user' | 'machine'
  /** One sentence that sums up the persona (derived from the source) */
  tagline: string
  jobTitles: string[]
  organisationalContext: string
  dataLiteracy: { level: 'basic' | 'advanced' | 'expert', label: string }
  yearsInOrganisation?: number
  platformAccess: string
  interactionFrequency: string
  /** Mock account in app/data/users.ts */
  mockAccount?: { id: string, organizationId?: string, role: UserRole }
  /** Simulated role in the prototype (see usePrototype) */
  prototypeRole?: 'public' | 'christina' | 'luna' | 'denise' | 'jim'
  avatar: { src?: string, icon?: string, alt: string }
  quotes: string[]
  goals: { business: string[], personal: string[], jobsToBeDone: string[] }
  dataUse: { summary: string, tools: string[], flow: string[] }
  expectations: string[]
  painPoints: { category: 'technical' | 'organisational' | 'cognitive' | 'emotional', items: string[] }[]
  /** Most important areas in the prototype */
  areas: string[]
  device?: string
  prototype: { summary: string, pages: { label: string, to: string, icon: string }[] }
  /** Note shown as an alert, e.g. that P7 is not a person */
  note?: string
}

/** Toolbox tool: a small helper offered by the platform (I14Y toolbox) */
export interface ToolboxTool {
  id: string
  title: string
  summary: string
  description: string
  icon: string
  /** What the tool needs and produces */
  input: string
  output: string
  /** External tool or a page in the prototype */
  url?: string
  /** True if the tool is only described, not clickable in the prototype */
  placeholder?: boolean
}
