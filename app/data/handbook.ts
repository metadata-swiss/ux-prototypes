// Handbook articles: step-by-step help for data providers and data users.
// Fictional demo data based on the I14Y handbook and the FSO metadata guide
// (context/sources/Layouts/context/be-d-00.00-NaDB-06.pdf).
import type { HandbookArticle } from '~/types/catalog'

export const handbookSections = [
  { id: 'getting-started', label: 'Getting started', icon: 'i-lucide-rocket' },
  { id: 'publishing', label: 'Publishing metadata', icon: 'i-lucide-upload' },
  { id: 'finding-data', label: 'Finding and using data', icon: 'i-lucide-search' },
  { id: 'quality', label: 'Quality and governance', icon: 'i-lucide-gauge' },
  { id: 'account', label: 'Account and roles', icon: 'i-lucide-user-cog' }
] as const

export const handbookArticles: HandbookArticle[] = [
  {
    id: 'hb-what-is-metadata-swiss',
    title: 'What is metadata.swiss?',
    summary: 'The shared catalogue of opendata.swiss and I14Y: what it contains and who it is for.',
    section: 'getting-started',
    order: 1,
    paragraphs: [
      'metadata.swiss is the shared platform of opendata.swiss (Open Government Data) and I14Y (interoperability). It describes data without containing it: who offers what, in which format, under which conditions and how it relates to other things.',
      'The catalogue holds datasets, APIs, public services, code lists and standards, dataset series and showcases. Organisations are described as well, including their sub-units.',
      'opendata.swiss remains the entry point for open data. It is a filtered view of the same catalogue: only entries that are published as Open Government Data appear there.',
      'The platform is operated by the Federal Statistical Office (FSO). The legal basis is Article 14 EMBAG and Article 19 DigiV.'
    ],
    links: [
      { label: 'Search the catalogue', to: '/search' },
      { label: 'Organisations', to: '/organisations' }
    ]
  },
  {
    id: 'hb-migration',
    title: 'Old opendata.swiss and I14Y addresses',
    summary: 'Bookmarks, links and scripts keep working: how old addresses and APIs move to metadata.swiss.',
    section: 'getting-started',
    order: 2,
    paragraphs: [
      'Old addresses of datasets keep working. A link such as opendata.swiss/de/dataset/<name> leads to the same entry in metadata.swiss. The entry page tells you that it has moved and shows the new address, so that you can update your bookmark.',
      'If an old address leads nowhere, the entry was renamed or withdrawn. The page then offers a search for the words of the old address.',
      'The old opendata.swiss API (CKAN, /api/3/action/package_show) keeps answering during a transition period until 31.12.2029. Its answers contain the new address of the entry and the standard headers “Deprecation” and “Sunset”, so that scripts can be changed in time. The I14Y public API v1 keeps running until 30.06.2029. (Prototype: the dates are fictional.)',
      'Developers can switch to the metadata.swiss API at any time. The export of each entry (JSON, JSON-LD, Turtle, RDF/XML) works without an API key.'
    ],
    links: [
      { label: 'Example: an old opendata.swiss address', to: '/de/dataset/ladestationen-elektromobilitaet' },
      { label: 'Example: the old API (JSON)', to: '/api/3/action/package_show?id=ladestationen-elektromobilitaet' }
    ]
  },
  {
    id: 'hb-find-data',
    title: 'Find the right data',
    summary: 'How to search, filter and judge whether an entry suits your question.',
    section: 'finding-data',
    order: 1,
    paragraphs: [
      'Start with a word from your question, not with a technical term. The search understands synonyms: "PLZ" finds postcode entries, "Velo" finds bicycle counts.',
      'Narrow the results down with the filters: type, theme, organisation, administrative level, format, area covered and time period. Active filters appear as chips and can be removed one by one.',
      'On the result card, look at the access level first: "Open data" means you may use it freely, "Restricted" means you need to request access, "Non-public" means the data is for the administration only.',
      'The detail page answers three questions: what is in the data (preview), may I use it (terms of use) and is it reliable (link status, last update, metadata quality).'
    ],
    links: [
      { label: 'Search', to: '/search' }
    ]
  },
  {
    id: 'hb-read-detail-page',
    title: 'Read a detail page',
    summary: 'Preview, downloads, relationships, governance and export – what each section means.',
    section: 'finding-data',
    order: 2,
    paragraphs: [
      'The preview shows the first rows of a file with a description of each column, so that you can judge the content before downloading. For geodata a schematic map shows where the points are.',
      'The downloads section shows the link status and the date of the last automatic check. If a link is broken, the page tells you what you can do – usually ask the data provider a question.',
      '"Related" shows how the entry is connected to others: which code lists it uses, through which API it can be retrieved, which entries use it and which version replaces it.',
      'Signed-in users also see the governance block: registration status, publication level, data owner, contact person, deputy, confidentiality and retention period.',
      'Under "Export metadata" you can download the description as JSON, JSON-LD, Turtle or RDF/XML – useful if you want to import it into another catalogue.'
    ],
    links: [
      { label: 'Example: charging stations', to: '/catalogue/ds-charging-stations' }
    ]
  },
  {
    id: 'hb-first-entry',
    title: 'Record your first entry',
    summary: 'The four steps of the entry wizard, from the title to the OGD switch.',
    section: 'publishing',
    order: 1,
    paragraphs: [
      'Open "New entry" in the area for data providers. The wizard guides you through four steps: basics, access and use, files and contact, check and publish.',
      'In the first step, write a title of at least ten characters and a description of at least eighty. Choose at least one theme and a few keywords – ideally from a controlled vocabulary.',
      'In the second step you decide on the access level of the data. Only entries whose data is public can be published as open data; the switch then explains the consequences.',
      'The quality sidebar shows how complete the metadata is and what is still missing. You can submit the entry even with open hints, but the platform administration will ask you to complete them.',
      'After submission the entry is "In review". You can find it under "My entries" and continue editing it there.'
    ],
    links: [
      { label: 'New entry', to: '/publish/new' },
      { label: 'My entries', to: '/publish/entries' }
    ]
  },
  {
    id: 'hb-ogd-switch',
    title: 'Publish an internal entry as open data',
    summary: 'What the switch "also publish as OGD" does and what you need to prepare.',
    section: 'publishing',
    order: 2,
    paragraphs: [
      'Many holdings are described internally first. If the responsible office decides to publish the data openly, you do not need a second entry: activate "Also publish as open data" on the existing one.',
      'Before you do that, three things must be clear: the data is publicly accessible, the terms of use are defined, and at least one download works.',
      'After activation the entry also appears when “Open data only” is chosen in the search. It is also reported to data.europa.eu.',
      'You can remove the OGD publication later without deleting the entry – the internal description stays.'
    ],
    links: [
      { label: 'Example: internal entry', to: '/catalogue/ds-be-energy-consumption' }
    ]
  },
  {
    id: 'hb-harvesting',
    title: 'Harvesting from your own catalogue',
    summary: 'How automatic imports work, which formats are supported and what to do when an import fails.',
    section: 'publishing',
    order: 3,
    paragraphs: [
      'If you already maintain metadata in your own catalogue, harvesting avoids double entry. metadata.swiss imports your records on a schedule and updates them when they change.',
      'Supported formats are DCAT-AP CH (RDF), CKAN, OpenDataSoft and CSW (geocat.ch). The setup is done together with the platform team.',
      'The harvester page shows the schedule, the last run and the number of imported, updated and deleted records. If an import fails, you see an understandable error message.',
      'Entries that were imported earlier stay visible when an import fails. The platform administration is informed automatically.'
    ],
    links: [
      { label: 'Harvesting', to: '/publish/harvesting' }
    ]
  },
  {
    id: 'hb-registration-status',
    title: 'Registration status and publication level',
    summary: 'The difference between maturity and visibility – and why both matter.',
    section: 'quality',
    order: 1,
    paragraphs: [
      'The registration status describes how mature an entry is: Initial (being recorded), Candidate (complete, not reviewed), Recorded (reviewed by a data steward), Qualified, Standard and Preferred standard. Superseded and Withdrawn mark entries that should no longer be used.',
      'The publication level describes whether the description is visible in the public catalogue or only within the administration. It is independent of the access level of the data: an internal entry can describe data that is public.',
      'Recommendation: publish an entry only once it has reached at least "Recorded". That way only reviewed metadata becomes public.',
      'The status "Standard" can only be assigned by the FSO, for example for a list recognised by eCH or ISO.'
    ],
    links: [
      { label: 'Status proposals of my organisation', to: '/publish/proposals' }
    ]
  },
  {
    id: 'hb-metadata-quality',
    title: 'Improve metadata quality',
    summary: 'What the MQA score measures, which fields matter most and how to fix common problems.',
    section: 'quality',
    order: 2,
    paragraphs: [
      'The metadata quality score (MQA, up to 405 points) measures how completely and correctly an entry is described – not how good the data itself is.',
      'The score has five dimensions: findability (keywords, themes, area, time period), accessibility (working downloads), interoperability (machine-readable formats, linked code lists), reusability (terms of use, access level, contact point) and contextuality (dates, languages).',
      'Common problems are broken links, missing terms of use, missing contact details and too few keywords. Under “Quality of my entries”, data providers see their entries with a concrete fix for each problem and can check all download links before publishing.',
      'Federal metadata should be available in at least two official languages (German, French or Italian). English is optional.'
    ],
    links: [
      { label: 'Quality of my entries', to: '/publish/quality' }
    ]
  },
  {
    id: 'hb-roles',
    title: 'Roles and permissions',
    summary: 'Who may do what: anonymous, data user, submitter, local data steward and interoperability service.',
    section: 'account',
    order: 1,
    paragraphs: [
      'Anonymous visitors can search, download, subscribe by e-mail and submit a showcase.',
      'Registered data users can additionally comment and keep favourites.',
      'Submitters record and publish entries of their own area. Local data stewards coordinate the portfolio of an organisation and manage its harvesters.',
      'The interoperability service (FSO) operates the platform: it manages organisations, roles and the CMS.',
      'In the prototype you switch between these roles in the menu at the top right instead of signing in.'
    ],
    links: [
      { label: 'Roles and permissions', to: '/about' }
    ]
  },
  {
    id: 'hb-test-session',
    title: 'Run a usability test',
    summary: 'For moderators: set a session code, run the tasks and evaluate the results.',
    section: 'account',
    order: 2,
    paragraphs: [
      'Before each test, open "Test session" and set a short code such as T3. The code is stored in a cookie and attached to all feedback, questions and task events.',
      'Run the tasks from the scenario list. Do not explain terms; ask "What do you think it means?" instead.',
      'Afterwards open "Test evaluation", filter by the session code and export the CSV for the analysis.',
      'No third-party analytics and no personal data are recorded: only page paths, entry ids and the search query.'
    ],
    links: [
      { label: 'Test session', to: '/test-session' },
      { label: 'Test evaluation', to: '/admin/feedback' }
    ]
  }
]
