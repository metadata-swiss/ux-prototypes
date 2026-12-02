// Scenarios for moderated usability tests, as data so that the prototype can run them.
// Source of truth for the wording: context/SCENARIOS.md – keep both in sync.
// The "solution" is only for the moderator and is never shown to participants.

export interface TestScenario {
  /** Number from context/SCENARIOS.md */
  id: string
  title: string
  /** Persona ids, e.g. ['P4'] */
  personas: string[]
  /** Read aloud to the participant */
  task: string
  /** Where the task can be solved – for the moderator only */
  solution: string
  /** Requirement ids from context/REQUIREMENTS.md */
  requirements: string[]
  /** Group used to build a test set per role */
  group: 'users' | 'administration' | 'feedback' | 'providers' | 'governance' | 'cross-cutting' | 'test-operation'
}

export const scenarioGroups = {
  'users': { label: 'Data users and developers', icon: 'i-lucide-user-round-search' },
  'administration': { label: 'Users in the administration and developers', icon: 'i-lucide-landmark' },
  'feedback': { label: 'Feedback channel', icon: 'i-lucide-message-square-text' },
  'providers': { label: 'Data providers', icon: 'i-lucide-upload' },
  'governance': { label: 'Content types and governance', icon: 'i-lucide-shield-check' },
  'cross-cutting': { label: 'Cross-cutting', icon: 'i-lucide-accessibility' },
  'test-operation': { label: 'Test operation', icon: 'i-lucide-clipboard-list' }
} as const

export const scenarios: TestScenario[] = [
  {
    id: '1',
    title: 'Find a dataset and clarify its use',
    personas: ['P4'],
    task: 'You are writing an article about electric mobility and need current data on public charging stations in Switzerland. Find suitable data and find out whether you may use it in your article and what you need to bear in mind.',
    solution: 'ds-charging-stations (open use); additionally api-charging-stations',
    requirements: ['FR-01', 'FR-02', 'FR-05'],
    group: 'users'
  },
  {
    id: '2',
    title: 'Check the content before downloading',
    personas: ['P4'],
    task: 'The new health insurance premiums have been published. You only want data that is broken down by canton and age group. Check whether the dataset contains this information without downloading a file.',
    solution: 'ds-health-insurance-premiums, preview with the columns "Canton" and "Age group"',
    requirements: ['FR-07'],
    group: 'users'
  },
  {
    id: '3',
    title: 'The download does not work',
    personas: ['P4'],
    task: 'You need the monthly values of the automatic traffic counting stations on motorways. Get the data. If something does not work, find out what you can do.',
    solution: 'ds-traffic-counts, CSV link broken (checked on 19.10.2026); question Q01 already exists',
    requirements: ['FR-06', 'FR-14'],
    group: 'users'
  },
  {
    id: '4',
    title: 'Find an API for company data',
    personas: ['P6'],
    task: 'Your software should check whether a company exists when customers are entered. Find out whether there is an API for this and which conditions apply to using it.',
    solution: 'api-zefix (registration required), alternative api-uid; dataset ds-zefix',
    requirements: ['FR-01', 'FR-09'],
    group: 'users'
  },
  {
    id: '5',
    title: 'A time series despite municipal mergers',
    personas: ['P5'],
    task: 'You are comparing the population per municipality from 2010 until today. Some municipalities no longer exist. Find the population data and a way of making old and new municipalities comparable.',
    solution: 'ds-statpop → cl-municipality-numbers and map-municipality-changes; question Q05',
    requirements: ['FR-08'],
    group: 'users'
  },
  {
    id: '6',
    title: 'Reuse an existing standard',
    personas: ['P6'],
    task: 'Your new specialist application records people\'s occupations. Find out whether a binding list for this already exists and which version you should use.',
    solution: 'nom-ch-isco-19 (preferred standard) replaces nom-sbn-2000 (superseded)',
    requirements: ['FR-08', 'FR-10'],
    group: 'administration'
  },
  {
    id: '7',
    title: 'Openly usable or internal only?',
    personas: ['P5', 'P6'],
    task: 'For an analysis you need data on companies and their economic sector. Find suitable data and tell apart which data you can use immediately and which is only available on request or internally.',
    solution: 'ds-zefix (public, OGD) vs. ds-ber (restricted, on request); nom-noga-2008',
    requirements: ['FR-03'],
    group: 'administration'
  },
  {
    id: '8',
    title: 'Ask the data providers a question',
    personas: ['P6'],
    task: 'You notice delays in the data on the availability of charging stations. Find out how often the data is updated. If you cannot find an answer, ask the data providers.',
    solution: 'Q02 on ds-charging-stations has already been answered',
    requirements: ['FR-14'],
    group: 'feedback'
  },
  {
    id: '9',
    title: 'Arriving from a search engine, on a smartphone',
    personas: ['P4'],
    task: 'You searched a search engine for "postcodes municipalities Switzerland" and opened the first result. Find out how up to date this data is, and download the table.',
    solution: 'ds-localities-postcodes, CSV (moderator opens /catalogue/ds-localities-postcodes?from=search at 375 px: the hint for visitors from a search engine appears – is it read?)',
    requirements: ['FR-11', 'NFR-01'],
    group: 'feedback'
  },
  {
    id: '11',
    title: 'Finish entering a new dataset',
    personas: ['P2'],
    task: 'You started entering the car park occupancy in Bern but did not finish. The data should be openly usable by everyone. Complete the entry so that it can be published.',
    solution: 'sign in as Luna or Denise → /publish/entries → “Edit” on ds-be-car-parks (quality 140, short description, one keyword, link not checked) → complete the steps → submit for review',
    requirements: ['FR-17', 'FR-18'],
    group: 'providers'
  },
  {
    id: '12',
    title: 'What needs doing in your own entries',
    personas: ['P3'],
    task: 'Monday morning. You want to know where something needs doing in your entries. Find all entries of your organisation that need your attention, and deal with one of them.',
    solution: 'sign in as Denise → /publish: draft ds-be-car-parks, ds-be-school-locations in review, open question Q07 on ds-aare-temperature, status proposals',
    requirements: ['FR-19'],
    group: 'providers'
  },
  {
    id: '13',
    title: 'Also publish an internal dataset as OGD',
    personas: ['P2', 'P3'],
    task: 'The energy consumption of the cantonal buildings has so far only been described internally. The head of office has decided to publish the data openly. Make sure that the data also appears as open data without entering the entry again.',
    solution: 'sign in as Luna or Denise → /publish/entries → “Edit” on ds-be-energy-consumption → access level “Public”, switch “Also publish as open data”, terms of use and download → submit for review',
    requirements: ['FR-16'],
    group: 'providers'
  },
  {
    id: '14',
    title: 'Get an overview of quality and harvesting',
    personas: ['P1'],
    task: 'You are preparing the quarterly report on catalogue quality. Find out where the biggest problems currently are (links, quality, imports).',
    solution: 'sign in as Jim → /quality: broken links in ds-traffic-counts, ds-statpop, nom-sbn-2000; harvesting error hs-opentransportdata, warning hs-city-zurich',
    requirements: ['FR-20', 'FR-21'],
    group: 'providers'
  },
  {
    id: '16',
    title: 'Find the other datasets of a series',
    personas: ['P5'],
    task: 'You are comparing convictions over time and have found the historical series 1984–2006. Find out whether there is a newer dataset in the same series.',
    solution: 'ds-convictions-narcotics → "Part of a series" → ds-crime-statistics',
    requirements: ['FR-24'],
    group: 'governance'
  },
  {
    id: '17',
    title: 'Who is responsible for this data?',
    personas: ['P3'],
    task: 'You coordinate the data portfolio of your office and want to know who owns a dataset and how long it is kept. Find the responsible person and the retention period for a dataset of another office.',
    solution: 'sign in as Denise → ds-charging-stations → "Governance"',
    requirements: ['FR-26', 'FR-27', 'FR-28'],
    group: 'governance'
  },
  {
    id: '18',
    title: 'See what others built with the data',
    personas: ['P4'],
    task: 'You are looking for inspiration for a presentation and want to see how others used the data. Find examples of applications or visualisations that use the charging station data.',
    solution: 'ds-charging-stations → "Showcases"; or /showcases with the type filter',
    requirements: ['FR-25'],
    group: 'governance'
  },
  {
    id: '19',
    title: 'From open data to the whole catalogue',
    personas: ['P4'],
    task: 'You found a dataset on opendata.swiss and want to know whether the same platform also describes internal data and code lists. Find out what else the platform contains besides open data.',
    solution: 'below the search field (home page or /search) choose "Whole catalogue" instead of "Open data only"',
    requirements: ['FR-33'],
    group: 'governance'
  },
  {
    id: '20',
    title: 'An entry that is not open data',
    personas: ['P4'],
    task: 'You searched with “Open data only” and open a link to an entry that is not open data. Find out why this entry does not appear in your search results and how you can search the whole catalogue again.',
    solution: '/catalogue/ds-ber with "Open data only" → notice "This entry is not open data" with "Show the whole catalogue"',
    requirements: ['FR-33', 'FR-03'],
    group: 'governance'
  },
  {
    id: '21',
    title: 'Find the entries of an organisation',
    personas: ['P4'],
    task: 'You read an article about a dataset and want to know what else the same office publishes. Find all entries of the Federal Statistical Office.',
    solution: '/organisations → Federal Statistical Office → the organisation page lists the entries of the office and its sub-unit FSO POKU; the list shows FSO POKU separately',
    requirements: ['FR-31'],
    group: 'governance'
  },
  {
    id: '22',
    title: 'Submit a showcase',
    personas: ['P4'],
    task: 'You built a small visualisation with open data and want to show it on the platform. Submit your showcase.',
    solution: '/showcases → "Submit a showcase" → two steps, draft can be saved',
    requirements: ['FR-32'],
    group: 'governance'
  },
  {
    id: '23',
    title: 'What needs doing in my organisation',
    personas: ['P3'],
    task: 'Monday morning. You coordinate the data portfolio of your office. Find out where something needs doing and open one of the entries.',
    solution: 'sign in as Denise → /publish → "Needs my attention" (draft, entry in review, low quality, open question, status proposals) → /publish/entries or /publish/proposals',
    requirements: ['FR-19', 'FR-30'],
    group: 'governance'
  },
  {
    id: '24',
    title: 'Check the languages of a federal entry',
    personas: ['P6'],
    task: 'You want to reuse a federal dataset in an application for all of Switzerland. Check in which languages the metadata is available.',
    solution: 'ds-charging-stations → languages in the hero, and "Details" → Languages (with the two-official-language rule)',
    requirements: ['FR-29'],
    group: 'governance'
  },
  {
    id: '25',
    title: 'Narrow down by area',
    personas: ['P5'],
    task: 'You need datasets for the canton of Bern. Narrow the results down to datasets that cover this area.',
    solution: '/search → tab "Datasets" → "Filter" → "Area covered: Canton of Bern"; active filters appear as chips (time period removed, decision E19)',
    requirements: ['FR-02'],
    group: 'governance'
  },
  {
    id: '26',
    title: 'Ask a question in the platform',
    personas: ['P4'],
    task: 'You do not understand how often a dataset is updated. Ask the data provider – without leaving the platform.',
    solution: 'ds-charging-stations → "Sign in to ask a question" → sign in as Christina (data user account; she is signed in at the start, decision E10) → form → the question appears with the status "Not answered yet" and under /account/feedback. Observe: does the sign-in stop the person?',
    requirements: ['FR-14'],
    group: 'feedback'
  },
  {
    id: '28',
    title: 'Record a new entry and publish it as OGD',
    personas: ['P2'],
    task: 'You have to publish the occupancy of the car parks in Bern. Record the entry and make sure it also appears as open data.',
    solution: 'sign in as Luna → /publish/new → four steps, quality sidebar, OGD switch',
    requirements: ['FR-16', 'FR-17', 'FR-18'],
    group: 'providers'
  },
  {
    id: '29',
    title: 'Where is the catalogue quality worst?',
    personas: ['P1'],
    task: 'You prepare the quarterly report on catalogue quality. Find the organisations and entries with the biggest problems.',
    solution: 'sign in as Jim → /quality',
    requirements: ['FR-21'],
    group: 'providers'
  },
  {
    id: '31',
    title: 'Save an entry and get notified',
    personas: ['P4'],
    task: 'You want to keep an eye on a dataset and learn when something changes. Save the dataset and make sure you are informed about new questions.',
    solution: 'ds-charging-stations → "Add to favourites" (signed in as Christina; as Public it asks to sign in) and "Subscribe to changes" → /account/favourites and /account/subscriptions; a new question about the entry appears under /account/notifications. Without an account, subscribing asks for an e-mail address',
    requirements: ['FR-22', 'FR-36'],
    group: 'feedback'
  },
  {
    id: '32',
    title: 'Export the metadata of an entry',
    personas: ['P6'],
    task: 'You want to import the description of a dataset into your own catalogue. Download the metadata in a machine-readable format.',
    solution: 'ds-charging-stations → "Export metadata" → JSON, JSON-LD, Turtle or RDF/XML',
    requirements: ['FR-37'],
    group: 'administration'
  },
  {
    id: '33',
    title: 'Change several entries at once',
    personas: ['P3'],
    task: 'Three entries of your office are still marked as "Initial". Set the registration status for all of them at once.',
    solution: 'sign in as Denise → /publish/entries → select ds-aare-temperature, ds-be-energy-consumption, ds-be-car-parks → "Set registration…"; the new status also appears on the detail pages',
    requirements: ['FR-19'],
    group: 'providers'
  },
  {
    id: '34',
    title: 'Find help for a task',
    personas: ['P2'],
    task: 'You have to publish a dataset for the first time and do not know where to start. Find out how to record an entry and what the OGD switch does.',
    solution: '"User manual" in the main navigation → "Record your first entry"',
    requirements: ['FR-40'],
    group: 'cross-cutting'
  },
  {
    id: '35',
    title: 'Read the background of a change',
    personas: ['P3'],
    task: 'You heard that opendata.swiss and I14Y are being merged and want to know what changes. Find an explanation of the merger.',
    solution: '"Resources" → "Blog" → "One catalogue for opendata.swiss and I14Y"',
    requirements: ['FR-39'],
    group: 'cross-cutting'
  },
  {
    id: '36',
    title: 'Check a download link before publishing',
    personas: ['P2'],
    task: 'You are about to publish an entry and want to be sure the links work. Find a way to check the links.',
    solution: 'sign in as Luna → "Quality of my entries" → "Check all download links now"; or "Resources" → "Toolbox" → "Check download links" (asks to sign in)',
    requirements: ['FR-41'],
    group: 'cross-cutting'
  },
  {
    id: '37',
    title: 'Keep a search for later',
    personas: ['P4', 'P5'],
    task: 'You regularly look for new datasets on a topic and do not want to set the filters again every time. Save your current search so that you can return to it later.',
    solution: '/search?q=charging&type=dataset → bookmark button next to the result count → name → bookmark menu; with an account (Christina) also under /account/favourites and as a subscription',
    requirements: ['FR-42'],
    group: 'users'
  },
  {
    id: '38',
    title: 'Two datasets side by side',
    personas: ['P5', 'P6'],
    task: 'Two datasets look similar and you want to know which one fits your question. Compare the two entries and find out how they differ.',
    solution: '"Compare" on both result cards → /compare; the rows that differ are highlighted',
    requirements: ['FR-43'],
    group: 'users'
  },
  {
    id: '39',
    title: 'Look into a file before downloading it',
    personas: ['P4', 'P5'],
    task: 'You need the boundaries of all localities for a map and do not want to download 50 MB just to check the content. Find out what the shapefile shows and which columns the table of localities has – without downloading.',
    solution: 'ds-localities-postcodes → "Data access" → "Preview" next to the shapefile (tab "Map", swisstopo map on request) and next to the CSV table (tabs "Table" and "Profile")',
    requirements: ['FR-07', 'FR-47'],
    group: 'users'
  },
  {
    id: '41',
    title: 'Go straight to the questions about an entry',
    personas: ['P4'],
    task: 'You are on the long page about charging stations and want to know what other people asked about it. Get to the questions and answers without scrolling through the whole page.',
    solution: 'ds-charging-stations → anchor bar "On this page" → "Questions"',
    requirements: ['FR-45'],
    group: 'users'
  },
  {
    id: '43',
    title: 'An old bookmark',
    personas: ['P6'],
    task: 'Years ago you saved the link opendata.swiss/de/dataset/ladestationen-elektromobilitaet. Open it (in the prototype: /de/dataset/ladestationen-elektromobilitaet) and make sure you will find the data again in future.',
    solution: 'redirect to ds-charging-stations with the notice "This entry has moved …" and "Copy the new address"; developers: /api/3/action/package_show?id=ladestationen-elektromobilitaet',
    requirements: ['FR-23'],
    group: 'users'
  },
  {
    id: '46',
    title: 'Load a file into your analysis',
    personas: ['P6'],
    task: 'You want to analyse the charging station locations in Python without downloading the file by hand. Find code that loads the file directly.',
    solution: 'ds-charging-stations → title of the file under "Data access" → "Use it in your code" (Python, R, curl)',
    requirements: ['FR-46', 'FR-09'],
    group: 'users'
  },
  {
    id: '42',
    title: 'Propose a status change',
    personas: ['P2', 'P3'],
    task: 'As Luna you have completed the tree register of Bern. Propose that the entry becomes "Recorded". Then switch to Denise and decide on the proposal.',
    solution: 'Luna → "My entries" → "Tree register Bern" → card "Registration status" → "Propose status change"; Denise → /publish/proposals → approve',
    requirements: ['FR-49'],
    group: 'providers'
  },
  {
    id: '45',
    title: 'Check a table before describing it',
    personas: ['P2'],
    task: 'Before you describe a new table, you want to know which columns have empty values. Find a way to check the columns of a CSV file.',
    solution: '"Resources" → "Toolbox" → "Profile a CSV file" → own file or "Try it with an example". Is it clear that nothing is uploaded?',
    requirements: ['FR-41', 'FR-47'],
    group: 'providers'
  },
  {
    id: '40',
    title: 'Jump directly to an entry',
    personas: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'],
    task: 'Without using the search page, jump directly to the code list of the Swiss cantons.',
    solution: '"Resources" → "Search and navigate (Ctrl+K)" → "cantons"; or Ctrl/⌘ + K. Is the quick search found in "Resources"?',
    requirements: ['FR-38'],
    group: 'cross-cutting'
  },
  {
    id: '44',
    title: 'What would you call it?',
    personas: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'],
    task: 'The moderator opens three detail pages one after the other (ds-statpop, api-geoadmin, cl-cantons): "In your own words: what is this, and what would you call it?"',
    solution: 'No right answer – write the words the participant uses into the notes (research question on terms, USER-RESEARCH.md §4)',
    requirements: ['FR-12', 'NFR-03'],
    group: 'cross-cutting'
  },
  {
    id: '15',
    title: 'Keyboard-only operation',
    personas: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'],
    task: 'Search for "municipality", narrow the results down to code lists and open a result, using only the keyboard.',
    solution: 'Tab order, visible focus, Escape closes overlays; Ctrl/⌘ + K opens the command palette',
    requirements: ['NFR-02'],
    group: 'cross-cutting'
  },
  {
    id: '30',
    title: 'Set up a test session',
    personas: [],
    task: 'Before the test, open /test-session, set the code T3 and check that the page says "Feedback is stored in the test database". After the test, open /admin/feedback, filter by T3 and export the CSV.',
    solution: '/test-session → code T3 → /admin/feedback → filter T3 → CSV export. Observe: does the participant notice the session code at all? (They should not have to.)',
    requirements: ['FR-35'],
    group: 'test-operation'
  }
]

export function getScenario(id: string) {
  return scenarios.find(scenario => scenario.id === id)
}
