// Catalogue entries for the metadata.swiss prototypes.
// FICTIONAL DEMO DATA: titles are inspired by real Swiss datasets, but descriptions, figures,
// dates, link states, quality scores and preview rows are invented. Do not cite as facts.
// Data model: app/types/catalog.d.ts · Labels: app/data/vocabularies.ts · Terms: context/DOMAIN.md
//
// Relations are stored in one direction only (usesConcept, servedBy, related, replaces).
// Reverse relations ("used by", "replaced by", "provides data for") are derived in useCatalog().
import type { CatalogItem } from '~/types/catalog'

const checked = '2026-10-19'

export const catalog: CatalogItem[] = [
  // ---------------------------------------------------------------------------------------------
  // Datasets (open, federal)
  // ---------------------------------------------------------------------------------------------
  {
    id: 'ds-localities-postcodes',
    type: 'dataset',
    title: 'Official directory of towns and cities with postcodes and perimeters',
    description: 'Directory of all localities in Switzerland with postcode, municipality and canton, including the locality boundaries. Basis for address validation and for assigning postcodes to municipalities.',
    publisherId: 'swisstopo',
    themeIds: ['geography', 'administration'],
    keywords: ['postcode', 'ZIP code', 'locality', 'municipality', 'address'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_by',
    spatial: 'Switzerland',
    periodicity: 'monthly',
    issued: '2015-03-01',
    modified: '2026-10-01',
    contactPoint: { name: 'swisstopo, Official Cadastral Surveying', email: 'info@swisstopo.example.ch' },
    publicationStatus: 'published',
    distributions: [
      { id: 'd1', title: 'Directory of localities (table)', format: 'CSV', url: 'https://data.example.ch/swisstopo/ortschaftenverzeichnis.csv', size: '0.6 MB', linkStatus: 'ok', lastChecked: checked, encoding: 'UTF-8' },
      { id: 'd2', title: 'Locality boundaries (shapefile)', format: 'SHP', url: 'https://data.example.ch/swisstopo/ortschaften-shp.zip', size: '48 MB', linkStatus: 'ok', lastChecked: checked },
      { id: 'd3', title: 'Locality boundaries (GeoPackage)', format: 'GeoPackage', url: 'https://data.example.ch/swisstopo/ortschaften.gpkg', size: '52 MB', linkStatus: 'ok', lastChecked: checked }
    ],
    preview: {
      columns: [
        { key: 'locality', label: 'Locality' },
        { key: 'postcode', label: 'Postcode', description: 'Four-digit postcode' },
        { key: 'additionalDigit', label: 'Additional digit', description: 'Distinguishes localities sharing the same postcode' },
        { key: 'municipality', label: 'Municipality' },
        { key: 'fsoNumber', label: 'FSO no.', description: 'Municipality number according to the official list of municipalities' },
        { key: 'canton', label: 'Canton' }
      ],
      rows: [
        { locality: 'Zürich', postcode: 8001, additionalDigit: 0, municipality: 'Zürich', fsoNumber: 261, canton: 'ZH' },
        { locality: 'Bern', postcode: 3011, additionalDigit: 0, municipality: 'Bern', fsoNumber: 351, canton: 'BE' },
        { locality: 'Biel/Bienne', postcode: 2502, additionalDigit: 0, municipality: 'Biel/Bienne', fsoNumber: 371, canton: 'BE' },
        { locality: 'Thun', postcode: 3600, additionalDigit: 0, municipality: 'Thun', fsoNumber: 942, canton: 'BE' },
        { locality: 'Lausanne', postcode: 1003, additionalDigit: 0, municipality: 'Lausanne', fsoNumber: 5586, canton: 'VD' },
        { locality: 'Lugano', postcode: 6900, additionalDigit: 0, municipality: 'Lugano', fsoNumber: 5192, canton: 'TI' }
      ],
      totalRows: 4097,
      delimiter: ';'
    },
    // File preview "Map": the official layer of the federal geoportal (decision: preview before download, FR-07)
    geoAdminLayer: { id: 'ch.swisstopo-vd.ortschaftenverzeichnis_plz', label: 'Localities and postcodes' },
    mapPreview: {
      label: 'Localities',
      points: [
        { lat: 47.376, lon: 8.541, label: 'Zürich (8001)' },
        { lat: 46.948, lon: 7.447, label: 'Bern (3011)' },
        { lat: 47.137, lon: 7.247, label: 'Biel/Bienne (2502)' },
        { lat: 46.003, lon: 8.951, label: 'Lugano (6900)' },
        { lat: 46.519, lon: 6.632, label: 'Lausanne (1003)' },
        { lat: 47.424, lon: 9.377, label: 'St. Gallen (9000)' }
      ]
    },
    relations: [
      { type: 'usesConcept', targetId: 'cl-municipality-numbers' },
      { type: 'usesConcept', targetId: 'cl-cantons' },
      { type: 'servedBy', targetId: 'api-geoadmin' }
    ],
    qualityScore: 362,
    source: 'harvested',
    harvestSourceId: 'hs-geocat',
    views: 48210,
    downloads: 21950
  },
  {
    id: 'ds-popular-votes-real-time',
    type: 'dataset',
    title: 'Federal popular votes: results in real time',
    description: 'Results of federal popular votes at municipal, cantonal and national level. Updated continuously on voting Sundays, plus an archive of all proposals since 1981.',
    publisherId: 'fso',
    themeIds: ['politics'],
    keywords: ['popular vote', 'voting Sunday', 'results', 'turnout', 'real time'],
    languages: ['de', 'fr', 'it'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_by',
    spatial: 'Switzerland',
    temporal: { start: '1981-01-01' },
    periodicity: 'realtime',
    issued: '2019-02-10',
    modified: '2026-09-27',
    contactPoint: { name: 'FSO, Politics Section', email: 'politik@bfs.example.ch' },
    publicationStatus: 'published',
    distributions: [
      { id: 'd1', title: 'Results of the current voting Sunday', format: 'JSON', url: 'https://data.example.ch/bfs/abstimmungen/aktuell.json', size: '3.1 MB', linkStatus: 'ok', lastChecked: checked },
      { id: 'd2', title: 'Archive of all proposals since 1981', format: 'CSV', url: 'https://data.example.ch/bfs/abstimmungen/archiv.csv', size: '86 MB', linkStatus: 'ok', lastChecked: checked, preview: { columns: [{ key: 'number', label: 'No.' }, { key: 'date', label: 'Voting day' }, { key: 'title', label: 'Proposal' }, { key: 'yes', label: 'Yes (%)' }, { key: 'accepted', label: 'Accepted' }], rows: [{ number: 690, date: '2026-09-27', title: 'Example popular initiative on rail freight', yes: 47.2, accepted: 'no' }, { number: 689, date: '2026-09-27', title: 'Example federal act on data portability', yes: 58.9, accepted: 'yes' }, { number: 688, date: '2026-06-14', title: 'Example amendment on cantonal budgets', yes: 51.3, accepted: 'yes' }], totalRows: 690, delimiter: ';' } }
    ],
    preview: {
      columns: [
        { key: 'municipality', label: 'Municipality' },
        { key: 'canton', label: 'Canton' },
        { key: 'turnout', label: 'Turnout (%)', description: 'Share of eligible voters who voted' },
        { key: 'yes', label: 'Yes (%)', description: 'Share of valid votes in favour of the proposal' },
        { key: 'no', label: 'No (%)', description: 'Share of valid votes against the proposal' }
      ],
      rows: [
        { municipality: 'Zürich', canton: 'ZH', turnout: 48.2, yes: 56.1, no: 43.9 },
        { municipality: 'Bern', canton: 'BE', turnout: 51.7, yes: 58.4, no: 41.6 },
        { municipality: 'Biel/Bienne', canton: 'BE', turnout: 41.9, yes: 60.3, no: 39.7 },
        { municipality: 'Lausanne', canton: 'VD', turnout: 43.5, yes: 61.0, no: 39.0 },
        { municipality: 'Lugano', canton: 'TI', turnout: 40.8, yes: 47.2, no: 52.8 }
      ]
    },
    relations: [
      { type: 'usesConcept', targetId: 'cl-municipality-numbers' },
      { type: 'usesConcept', targetId: 'cl-cantons' }
    ],
    qualityScore: 371,
    source: 'manual',
    views: 61230,
    downloads: 38400
  },
  {
    id: 'ds-health-insurance-premiums',
    type: 'dataset',
    title: 'Health insurance premiums 2027 by region, age group and insurer',
    description: 'Approved premiums of compulsory health insurance for 2027, broken down by canton, premium region, age group, deductible, insurance model and insurer.',
    publisherId: 'foph',
    themeIds: ['health', 'social-security'],
    keywords: ['premiums', 'health insurance', 'deductible', 'basic insurance', 'KVG'],
    languages: ['de', 'fr', 'it'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    spatial: 'Switzerland',
    temporal: { start: '2027-01-01', end: '2027-12-31' },
    periodicity: 'yearly',
    issued: '2016-09-26',
    modified: '2026-09-23',
    contactPoint: { name: 'FOPH, Health Insurance Division', email: 'praemien@bag.example.ch' },
    publicationStatus: 'published',
    distributions: [
      { id: 'd1', title: 'Premiums 2027 (Excel)', format: 'XLSX', url: 'https://data.example.ch/bag/praemien-2027.xlsx', size: '24 MB', linkStatus: 'ok', lastChecked: checked },
      { id: 'd2', title: 'Premiums 2027 (CSV)', format: 'CSV', url: 'https://data.example.ch/bag/praemien-2027.csv', size: '31 MB', linkStatus: 'redirect', lastChecked: checked }
    ],
    preview: {
      columns: [
        { key: 'canton', label: 'Canton', description: 'Canton abbreviation (code list "Cantons of Switzerland")' },
        { key: 'region', label: 'Premium region', description: 'Premium region within the canton; 0 = the canton has only one region' },
        { key: 'ageGroup', label: 'Age group', description: 'Children (0–18 years), young adults (19–25), adults (26 and older)' },
        { key: 'deductible', label: 'Deductible (CHF)', description: 'Annual deductible chosen by the insured person' },
        { key: 'insurer', label: 'Insurer', description: 'Name of the health insurer' },
        { key: 'monthlyPremium', label: 'Monthly premium (CHF)', description: 'Approved monthly premium of the standard insurance model' }
      ],
      rows: [
        { canton: 'FR', region: 0, ageGroup: 'Adults', deductible: 300, insurer: 'Example Insurer A', monthlyPremium: 612.4 },
        { canton: 'FR', region: 0, ageGroup: 'Adults', deductible: 2500, insurer: 'Example Insurer A', monthlyPremium: 438.9 },
        { canton: 'ZH', region: 1, ageGroup: 'Adults', deductible: 300, insurer: 'Example Insurer B', monthlyPremium: 548.2 },
        { canton: 'ZH', region: 1, ageGroup: 'Young adults', deductible: 300, insurer: 'Example Insurer B', monthlyPremium: 401.7 },
        { canton: 'BE', region: 2, ageGroup: 'Children', deductible: 0, insurer: 'Example Insurer C', monthlyPremium: 129.3 }
      ]
    },
    relations: [
      { type: 'usesConcept', targetId: 'cl-cantons' }
    ],
    qualityScore: 298,
    source: 'manual',
    views: 55120,
    downloads: 30210
  },
  {
    id: 'ds-charging-stations',
    type: 'dataset',
    title: 'Charging stations for electric vehicles: locations and availability',
    description: 'Locations of all publicly accessible charging stations in Switzerland with plug type, power and current availability. Availability is supplied continuously by the operators.',
    publisherId: 'sfoe',
    themeIds: ['energy', 'mobility'],
    keywords: ['electric mobility', 'charging point', 'electric car', 'real time', 'e-mobility'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    spatial: 'Switzerland',
    periodicity: 'realtime',
    temporalResolution: 'Minute',
    landingPage: 'https://www.example.ch/bfe/charging-stations',
    conformsTo: ['dstruct-charging-station'],
    issued: '2020-05-14',
    modified: '2026-10-20',
    contactPoint: { name: 'SFOE, Electric Mobility Unit', email: 'emobilitaet@bfe.example.ch' },
    publicationStatus: 'published',
    registrationStatus: 'recorded',
    governance: {
      dataOwner: 'SFOE, Electric Mobility Unit',
      responsiblePerson: 'Thomas Keller',
      deputy: 'Nina Bachmann',
      confidentiality: 'none',
      retentionPeriod: 'Permanent'
    },
    distributions: [
      { id: 'd1', title: 'Charging station locations', format: 'GeoJSON', url: 'https://data.example.ch/bfe/ladestationen.geojson', size: '14 MB', linkStatus: 'ok', lastChecked: checked, description: 'All public charging stations with coordinates, operator, plug types and maximum power. Updated daily.', issued: '2020-05-14', encoding: 'UTF-8' },
      { id: 'd2', title: 'Availability (real time)', format: 'JSON', url: 'https://data.example.ch/bfe/ladestationen-status.json', size: '2.2 MB', linkStatus: 'ok', lastChecked: checked, description: 'Current status of every charging point (available, occupied, out of service), supplied by the operators every minute.', issued: '2021-03-01', encoding: 'UTF-8', contentPreview: { kind: 'text', syntax: 'json', totalLines: 48210, content: '{\n  "updated": "2026-10-19T08:14:00Z",\n  "points": [\n    { "id": "CH-EX-000123", "status": "available", "plug": "CCS", "powerKw": 150 },\n    { "id": "CH-EX-000124", "status": "occupied", "plug": "CCS", "powerKw": 150 },\n    { "id": "CH-EX-004410", "status": "out of service", "plug": "Type 2", "powerKw": 11 },\n    …\n  ]\n}' } }
    ],
    preview: {
      columns: [
        { key: 'location', label: 'Location' },
        { key: 'municipality', label: 'Municipality' },
        { key: 'operator', label: 'Operator', description: 'Company that operates the charging station' },
        { key: 'plugType', label: 'Plug type', description: 'Type of connector, e.g. CCS (fast charging) or Type 2' },
        { key: 'powerKw', label: 'Power (kW)', description: 'Maximum charging power in kilowatts' },
        { key: 'status', label: 'Status', description: 'Current availability: available, occupied or out of service' }
      ],
      rows: [
        { location: 'Station car park', municipality: 'Bern', operator: 'Example Charging Network Ltd', plugType: 'CCS', powerKw: 150, status: 'available' },
        { location: 'Motorway services North', municipality: 'Kölliken', operator: 'Power on the Road Ltd', plugType: 'CCS', powerKw: 300, status: 'occupied' },
        { location: 'Shopping centre', municipality: 'Lugano', operator: 'Example Charging Network Ltd', plugType: 'Type 2', powerKw: 22, status: 'available' },
        { location: 'Town hall', municipality: 'Riehen', operator: 'Example Utility', plugType: 'Type 2', powerKw: 11, status: 'out of service' }
      ]
    },
    geoAdminLayer: { id: 'ch.bfe.ladestellen-elektromobilitaet', label: 'Charging stations for electric vehicles' },
    mapPreview: {
      label: 'Charging stations',
      points: [
        { lat: 46.948, lon: 7.447, label: 'Bern, Station car park', value: '150 kW' },
        { lat: 47.376, lon: 8.541, label: 'Zürich, Shopping centre', value: '22 kW' },
        { lat: 47.137, lon: 7.247, label: 'Biel/Bienne, Town hall', value: '11 kW' },
        { lat: 46.003, lon: 8.951, label: 'Lugano, Motorway services', value: '300 kW' },
        { lat: 46.519, lon: 6.632, label: 'Lausanne, Station car park', value: '150 kW' },
        { lat: 47.424, lon: 9.377, label: 'St. Gallen, Shopping centre', value: '50 kW' }
      ]
    },
    relations: [
      { type: 'servedBy', targetId: 'api-charging-stations' },
      { type: 'usesConcept', targetId: 'dstruct-charging-station' },
      { type: 'usesConcept', targetId: 'cl-municipality-numbers' }
    ],
    qualityScore: 340,
    source: 'manual',
    views: 40230,
    downloads: 15890
  },
  {
    id: 'ds-electricity-prices',
    type: 'dataset',
    title: 'Electricity prices of Swiss grid operators by municipality',
    description: 'Electricity tariffs for households and businesses per grid operator and municipality, split into grid usage, energy, levies and grid surcharge.',
    publisherId: 'elcom',
    themeIds: ['energy'],
    keywords: ['electricity tariff', 'electricity price', 'grid operator', 'electricity', 'household'],
    languages: ['de', 'fr', 'it'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_by',
    spatial: 'Switzerland',
    temporal: { start: '2011-01-01' },
    periodicity: 'yearly',
    issued: '2018-09-04',
    modified: '2026-09-02',
    contactPoint: { name: 'ElCom, Technical Secretariat', email: 'info@elcom.example.ch' },
    publicationStatus: 'published',
    seriesId: 'series-energy-prices',
    distributions: [
      { id: 'd1', title: 'Tariffs 2027', format: 'CSV', url: 'https://data.example.ch/elcom/tarife-2027.csv', size: '9 MB', linkStatus: 'ok', lastChecked: checked },
      { id: 'd2', title: 'Tariffs 2027', format: 'JSON', url: 'https://data.example.ch/elcom/tarife-2027.json', size: '12 MB', linkStatus: 'ok', lastChecked: checked }
    ],
    // Fictional sample rows for the file preview (FR-07)
    preview: {
      columns: [
        { key: 'operator', label: 'Grid operator' },
        { key: 'municipality', label: 'Municipality' },
        { key: 'category', label: 'Consumption profile', description: 'Typical household or business profile, e.g. H4 = 5-room flat with electric cooker' },
        { key: 'energy', label: 'Energy (ct/kWh)' },
        { key: 'grid', label: 'Grid usage (ct/kWh)' },
        { key: 'total', label: 'Total (ct/kWh)', description: 'Including levies and taxes' }
      ],
      rows: [
        { operator: 'Example Utility Bern', municipality: 'Bern', category: 'H4', energy: 14.2, grid: 10.1, total: 29.8 },
        { operator: 'Example Utility Seeland', municipality: 'Biel/Bienne', category: 'H4', energy: 13.6, grid: 9.4, total: 28.1 },
        { operator: 'Example Utility Ticino', municipality: 'Lugano', category: 'H4', energy: 15.0, grid: 11.2, total: 31.6 },
        { operator: 'Example Utility Bern', municipality: 'Bern', category: 'C2', energy: 12.8, grid: 7.9, total: 24.3 },
        { operator: 'Example Utility Seeland', municipality: 'Biel/Bienne', category: 'C2', energy: 12.1, grid: 7.5, total: 23.0 }
      ],
      totalRows: 12480,
      delimiter: ';'
    },
    relations: [
      { type: 'usesConcept', targetId: 'cl-municipality-numbers' }
    ],
    qualityScore: 315,
    source: 'manual',
    views: 22340,
    downloads: 9120
  },
  {
    id: 'ds-energy-wholesale-prices',
    type: 'dataset',
    title: 'Energy dashboard: wholesale prices for electricity and gas',
    description: 'Weekly wholesale prices for electricity and gas on the trading venues relevant to Switzerland, as shown in the energy dashboard.',
    publisherId: 'sfoe',
    themeIds: ['energy', 'national-economy'],
    keywords: ['energy prices', 'electricity', 'gas', 'wholesale', 'energy dashboard'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    spatial: 'Switzerland',
    temporal: { start: '2021-01-01' },
    periodicity: 'weekly',
    issued: '2022-10-12',
    modified: '2026-10-16',
    contactPoint: { name: 'SFOE, Energy Supply Section', email: 'energiedashboard@bfe.example.ch' },
    publicationStatus: 'published',
    seriesId: 'series-energy-prices',
    distributions: [
      { id: 'd1', title: 'Electricity and gas prices (weekly values)', format: 'CSV', url: 'https://data.example.ch/bfe/energiepreise.csv', size: '0.4 MB', linkStatus: 'ok', lastChecked: checked }
    ],
    // Fictional sample rows for the file preview (FR-07)
    preview: {
      columns: [
        { key: 'week', label: 'Week' },
        { key: 'electricityBase', label: 'Electricity base (EUR/MWh)', description: 'Average day-ahead price over all hours' },
        { key: 'electricityPeak', label: 'Electricity peak (EUR/MWh)', description: 'Average over weekdays 08:00–20:00' },
        { key: 'gas', label: 'Gas (EUR/MWh)' }
      ],
      rows: [
        { week: '2026-W40', electricityBase: 78.4, electricityPeak: 92.1, gas: 34.2 },
        { week: '2026-W41', electricityBase: 81.0, electricityPeak: 96.5, gas: 35.0 },
        { week: '2026-W42', electricityBase: 76.9, electricityPeak: 88.7, gas: 33.8 },
        { week: '2026-W43', electricityBase: 84.3, electricityPeak: 101.2, gas: 36.1 },
        { week: '2026-W44', electricityBase: 88.6, electricityPeak: 105.9, gas: 37.4 }
      ],
      totalRows: 468,
      delimiter: ','
    },
    relations: [
      { type: 'related', targetId: 'ds-electricity-prices' }
    ],
    qualityScore: 280,
    source: 'manual',
    views: 31870,
    downloads: 12040
  },
  {
    id: 'ds-zefix',
    type: 'dataset',
    title: 'Commercial register: company master data (Zefix)',
    description: 'Master data of all legal entities entered in the commercial register: company name, UID, legal form, registered office, purpose and status. Full data set, updated daily.',
    publisherId: 'foj',
    themeIds: ['national-economy', 'legislation'],
    keywords: ['company', 'business', 'UID', 'commercial register', 'legal form'],
    languages: ['de', 'fr', 'it'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    spatial: 'Switzerland',
    periodicity: 'daily',
    issued: '2021-06-01',
    modified: '2026-10-20',
    contactPoint: { name: 'Federal Commercial Registry Office', email: 'zefix@bj.example.ch' },
    publicationStatus: 'published',
    distributions: [
      { id: 'd1', title: 'Full data set (daily)', format: 'CSV', url: 'https://data.example.ch/bj/zefix-gesamtbestand.csv', size: '410 MB', linkStatus: 'ok', lastChecked: checked }
    ],
    // Fictional sample rows for the file preview (FR-07)
    preview: {
      columns: [
        { key: 'uid', label: 'UID', description: 'Enterprise identification number' },
        { key: 'name', label: 'Company name' },
        { key: 'legalForm', label: 'Legal form' },
        { key: 'seat', label: 'Registered office' },
        { key: 'canton', label: 'Canton' },
        { key: 'status', label: 'Status' }
      ],
      rows: [
        { uid: 'CHE-000.000.001', name: 'Example Bakery Ltd', legalForm: 'Limited company (AG)', seat: 'Bern', canton: 'BE', status: 'active' },
        { uid: 'CHE-000.000.002', name: 'Example Software LLC', legalForm: 'Limited liability company (GmbH)', seat: 'Zürich', canton: 'ZH', status: 'active' },
        { uid: 'CHE-000.000.003', name: 'Example Cooperative', legalForm: 'Cooperative', seat: 'Lausanne', canton: 'VD', status: 'active' },
        { uid: 'CHE-000.000.004', name: 'Example Trading Ltd', legalForm: 'Limited company (AG)', seat: 'Lugano', canton: 'TI', status: 'in liquidation' }
      ],
      totalRows: 721340,
      delimiter: ','
    },
    relations: [
      { type: 'servedBy', targetId: 'api-zefix' },
      { type: 'related', targetId: 'api-uid' }
    ],
    qualityScore: 305,
    source: 'manual',
    views: 37650,
    downloads: 8870
  },
  {
    id: 'ds-statpop',
    type: 'dataset',
    title: 'Permanent resident population by municipality, age and sex (STATPOP)',
    description: 'Permanent resident population at the end of the year by municipality, year of age and sex. Basis for many other statistics and planning activities.',
    publisherId: 'fso',
    themeIds: ['population', 'statistical-basis'],
    keywords: ['population', 'residents', 'municipality', 'age', 'sex', 'STATPOP'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_by',
    spatial: 'Switzerland',
    temporal: { start: '2010-12-31', end: '2025-12-31' },
    periodicity: 'yearly',
    issued: '2012-08-30',
    modified: '2026-08-28',
    contactPoint: { name: 'FSO, Demography and Migration Section', email: 'statpop@bfs.example.ch' },
    publicationStatus: 'published',
    seriesId: 'series-population',
    distributions: [
      { id: 'd1', title: 'Population by municipality 2010–2025', format: 'CSV', url: 'https://data.example.ch/bfs/statpop.csv', size: '18 MB', linkStatus: 'ok', lastChecked: checked },
      { id: 'd2', title: 'Data cube (PC-Axis)', format: 'PX', url: 'https://data.example.ch/bfs/statpop.px', size: '22 MB', linkStatus: 'ok', lastChecked: checked },
      { id: 'd3', title: 'Population by municipality (Excel)', format: 'XLSX', url: 'https://data.example.ch/bfs/statpop-alt.xlsx', size: '15 MB', linkStatus: 'broken', lastChecked: checked }
    ],
    preview: {
      columns: [
        { key: 'fsoNumber', label: 'FSO no.', description: 'Municipality number according to the official list of municipalities' },
        { key: 'municipality', label: 'Municipality' },
        { key: 'year', label: 'Year', description: 'Reference date: 31 December of this year' },
        { key: 'total', label: 'Total', description: 'Permanent resident population' },
        { key: 'men', label: 'Men' },
        { key: 'women', label: 'Women' }
      ],
      rows: [
        { fsoNumber: 261, municipality: 'Zürich', year: 2025, total: 448120, men: 222410, women: 225710 },
        { fsoNumber: 351, municipality: 'Bern', year: 2025, total: 146980, men: 70830, women: 76150 },
        { fsoNumber: 371, municipality: 'Biel/Bienne', year: 2025, total: 56210, men: 27480, women: 28730 },
        { fsoNumber: 942, municipality: 'Thun', year: 2025, total: 44830, men: 21690, women: 23140 },
        { fsoNumber: 5192, municipality: 'Lugano', year: 2025, total: 63450, men: 30210, women: 33240 }
      ]
    },
    relations: [
      { type: 'usesConcept', targetId: 'cl-municipality-numbers' },
      { type: 'usesConcept', targetId: 'map-municipality-changes' },
      { type: 'servedBy', targetId: 'api-lindas' }
    ],
    qualityScore: 330,
    source: 'manual',
    views: 44580,
    downloads: 19730
  },
  {
    id: 'ds-rbd',
    type: 'dataset',
    title: 'Federal Register of Buildings and Dwellings (RBD): public extract',
    description: 'Publicly accessible attributes of all buildings and dwellings in Switzerland, e.g. year of construction, building category, number of dwellings and heating energy source, with coordinates.',
    publisherId: 'fso',
    themeIds: ['construction', 'energy'],
    keywords: ['building', 'dwelling', 'RBD', 'GWR', 'heating', 'year of construction', 'EGID'],
    languages: ['de', 'fr', 'it'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_by',
    spatial: 'Switzerland',
    periodicity: 'daily',
    issued: '2021-04-15',
    modified: '2026-10-20',
    contactPoint: { name: 'FSO, Register of Buildings and Dwellings', email: 'gwr@bfs.example.ch' },
    publicationStatus: 'published',
    distributions: [
      {
        id: 'd1',
        title: 'RBD extract Switzerland',
        format: 'CSV',
        url: 'https://data.example.ch/bfs/gwr-ch.csv',
        size: '1.2 GB',
        linkStatus: 'ok',
        lastChecked: checked,
        encoding: 'UTF-8',
        // Fictional rows: building identifiers and attributes only, no addresses or owners
        preview: {
          columns: [
            { key: 'egid', label: 'EGID', description: 'Federal building identifier' },
            { key: 'municipality', label: 'Municipality' },
            { key: 'fsoNumber', label: 'FSO no.', description: 'Municipality number according to the official list of municipalities' },
            { key: 'canton', label: 'Canton' },
            { key: 'category', label: 'Building category', description: 'Code list of the RBD, e.g. residential building, building with partial residential use' },
            { key: 'yearBuilt', label: 'Year of construction' },
            { key: 'dwellings', label: 'Dwellings' },
            { key: 'heating', label: 'Heating energy', description: 'Main energy source for heating' }
          ],
          rows: [
            { egid: 100000001, municipality: 'Zürich', fsoNumber: 261, canton: 'ZH', category: 'Residential building', yearBuilt: 1962, dwellings: 12, heating: 'Gas' },
            { egid: 100000002, municipality: 'Bern', fsoNumber: 351, canton: 'BE', category: 'Residential building', yearBuilt: 2014, dwellings: 8, heating: 'Heat pump' },
            { egid: 100000003, municipality: 'Biel/Bienne', fsoNumber: 371, canton: 'BE', category: 'Partial residential use', yearBuilt: 1898, dwellings: 5, heating: 'District heating' },
            { egid: 100000004, municipality: 'Lugano', fsoNumber: 5192, canton: 'TI', category: 'Residential building', yearBuilt: 1975, dwellings: 1, heating: 'Heating oil' },
            { egid: 100000005, municipality: 'Lausanne', fsoNumber: 5586, canton: 'VD', category: 'Residential building', yearBuilt: 2021, dwellings: 24, heating: 'Heat pump' },
            { egid: 100000006, municipality: 'Thun', fsoNumber: 942, canton: 'BE', category: 'Residential building', yearBuilt: 1931, dwellings: 2, heating: 'Wood' },
            { egid: 100000007, municipality: 'St. Gallen', fsoNumber: 3203, canton: 'SG', category: 'Partial residential use', yearBuilt: 1956, dwellings: 6, heating: null }
          ],
          totalRows: 3312455,
          delimiter: ';'
        }
      },
      { id: 'd2', title: 'RBD extract Switzerland (geodata)', format: 'GeoPackage', url: 'https://data.example.ch/bfs/gwr-ch.gpkg', size: '1.6 GB', linkStatus: 'ok', lastChecked: checked }
    ],
    geoAdminLayer: { id: 'ch.bfs.gebaeude_wohnungs_register', label: 'Register of Buildings and Dwellings' },
    relations: [
      { type: 'usesConcept', targetId: 'cl-municipality-numbers' },
      { type: 'servedBy', targetId: 'api-geoadmin' }
    ],
    qualityScore: 345,
    source: 'manual',
    views: 29870,
    downloads: 11240
  },
  {
    id: 'ds-air-quality',
    type: 'dataset',
    title: 'Air quality: measurements of the National Air Pollution Monitoring Network (NABEL)',
    description: 'Hourly and daily values for the air pollutants particulate matter, nitrogen dioxide and ozone at the NABEL monitoring stations.',
    publisherId: 'foen',
    themeIds: ['territory', 'health'],
    keywords: ['air', 'particulate matter', 'ozone', 'nitrogen dioxide', 'monitoring station'],
    languages: ['de', 'fr'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_by',
    spatial: 'Switzerland',
    temporal: { start: '1990-01-01' },
    periodicity: 'daily',
    issued: '2017-03-21',
    modified: '2026-10-20',
    contactPoint: { name: 'FOEN, Air Quality Section', email: 'luft@bafu.example.ch' },
    publicationStatus: 'published',
    distributions: [
      { id: 'd1', title: 'Measurements from all stations', format: 'CSV', url: 'https://data.example.ch/bafu/nabel.csv', size: '96 MB', linkStatus: 'ok', lastChecked: checked }
    ],
    // Fictional sample rows for the file preview (FR-07)
    preview: {
      columns: [
        { key: 'station', label: 'Station' },
        { key: 'date', label: 'Date' },
        { key: 'no2', label: 'NO₂ (µg/m³)' },
        { key: 'pm10', label: 'PM10 (µg/m³)' },
        { key: 'o3', label: 'O₃ max (µg/m³)', description: 'Highest hourly mean of the day' }
      ],
      rows: [
        { station: 'Bern-Bollwerk', date: '2026-10-18', no2: 38.2, pm10: 21.4, o3: 64.0 },
        { station: 'Payerne', date: '2026-10-18', no2: 19.5, pm10: 17.8, o3: 71.3 },
        { station: 'Lugano-Università', date: '2026-10-18', no2: 31.0, pm10: 26.1, o3: 88.6 },
        { station: 'Zürich-Kaserne', date: '2026-10-18', no2: 29.7, pm10: 19.9, o3: 69.2 },
        { station: 'Payerne', date: '2026-10-18', no2: 8.4, pm10: 12.0, o3: 74.5 }
      ],
      totalRows: 196220,
      delimiter: ';'
    },
    relations: [
      { type: 'related', targetId: 'ds-weather-stations' }
    ],
    qualityScore: 260,
    source: 'manual',
    views: 12450,
    downloads: 4310
  },
  {
    id: 'ds-weather-stations',
    type: 'dataset',
    title: 'Measurements from automatic weather stations (SwissMetNet)',
    description: 'Ten-minute values for temperature, precipitation, wind, sunshine duration and air pressure from all automatic MeteoSwiss monitoring stations.',
    publisherId: 'meteoswiss',
    themeIds: ['territory'],
    keywords: ['weather', 'temperature', 'precipitation', 'climate', 'monitoring network'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: true,
    license: 'cc-by-4.0',
    spatial: 'Switzerland',
    temporal: { start: '1981-01-01' },
    periodicity: 'realtime',
    issued: '2025-05-22',
    modified: '2026-10-20',
    contactPoint: { name: 'MeteoSwiss, Customer Service', email: 'opendata@meteoschweiz.example.ch' },
    publicationStatus: 'published',
    distributions: [
      { id: 'd1', title: 'Current measurements (10 minutes)', format: 'CSV', url: 'https://data.example.ch/meteo/smn-now.csv', size: '0.3 MB', linkStatus: 'ok', lastChecked: checked },
      {
        id: 'd2',
        title: 'Historical time series',
        format: 'CSV',
        url: 'https://data.example.ch/meteo/smn-historisch.zip',
        size: '3.4 GB',
        linkStatus: 'ok',
        lastChecked: checked,
        // Daily values since 1864 – different rows than the 10-minute values of d1 (fictional sample)
        preview: {
          columns: [
            { key: 'station', label: 'Station' },
            { key: 'date', label: 'Date' },
            { key: 'tempMean', label: 'Mean temperature (°C)' },
            { key: 'precipitation', label: 'Precipitation (mm)', description: 'Daily sum' },
            { key: 'sunshine', label: 'Sunshine (h)' }
          ],
          rows: [
            { station: 'Bern / Zollikofen', date: '1864-01-01', tempMean: -6.1, precipitation: 0.0, sunshine: null },
            { station: 'Bern / Zollikofen', date: '1864-01-02', tempMean: -8.4, precipitation: 0.2, sunshine: null },
            { station: 'Genève / Cointrin', date: '1864-01-01', tempMean: -4.9, precipitation: 0.0, sunshine: null },
            { station: 'Lugano', date: '1864-01-01', tempMean: 1.2, precipitation: 3.1, sunshine: null },
            { station: 'Bern / Zollikofen', date: '2026-10-18', tempMean: 9.8, precipitation: 1.4, sunshine: 3.2 }
          ],
          totalRows: 6524110,
          delimiter: ';'
        }
      }
    ],
    // Fictional sample rows for the file preview (FR-07)
    preview: {
      columns: [
        { key: 'station', label: 'Station' },
        { key: 'time', label: 'Time (UTC)' },
        { key: 'temperature', label: 'Temperature (°C)' },
        { key: 'precipitation', label: 'Precipitation (mm)', description: 'Sum over 10 minutes' },
        { key: 'wind', label: 'Wind (km/h)' }
      ],
      rows: [
        { station: 'Bern / Zollikofen', time: '2026-10-19 08:10', temperature: 9.4, precipitation: 0.0, wind: 7.2 },
        { station: 'Thun', time: '2026-10-19 08:10', temperature: 10.1, precipitation: 0.1, wind: 5.4 },
        { station: 'Lugano', time: '2026-10-19 08:10', temperature: 13.8, precipitation: 0.0, wind: 3.6 },
        { station: 'Säntis', time: '2026-10-19 08:10', temperature: -1.2, precipitation: 0.3, wind: 41.0 },
        { station: 'Genève / Cointrin', time: '2026-10-19 08:10', temperature: 11.5, precipitation: 0.0, wind: 9.0 }
      ],
      totalRows: 158,
      delimiter: ';'
    },
    relations: [],
    qualityScore: 355,
    source: 'manual',
    views: 35210,
    downloads: 16780
  },
  {
    id: 'ds-traffic-counts',
    type: 'dataset',
    title: 'Road traffic counts: values from automatic counting stations',
    description: 'Traffic volumes at the automatic counting stations on national roads, as hourly and monthly values by vehicle category.',
    publisherId: 'fedro',
    themeIds: ['mobility'],
    keywords: ['traffic', 'counting station', 'motorway', 'national road', 'vehicles'],
    languages: ['de', 'fr'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_by',
    spatial: 'Switzerland',
    temporal: { start: '2000-01-01' },
    periodicity: 'monthly',
    issued: '2016-11-08',
    modified: '2025-12-15',
    contactPoint: { name: 'FEDRO, Traffic Management', email: 'verkehrsdaten@astra.example.ch' },
    publicationStatus: 'published',
    seriesId: 'series-traffic-counts',
    distributions: [
      { id: 'd1', title: 'Monthly values of all counting stations', format: 'CSV', url: 'https://data.example.ch/astra/zaehlstellen-monat.csv', linkStatus: 'broken', lastChecked: checked },
      { id: 'd2', title: 'Annual report on traffic development', format: 'PDF', url: 'https://data.example.ch/astra/jahresbericht-2025.pdf', size: '6.8 MB', linkStatus: 'ok', lastChecked: checked, contentPreview: { kind: 'document', title: 'Traffic development on national roads – annual report 2025', pages: 36, outline: ['Summary', 'Traffic volume on national roads', 'Heavy goods traffic', 'Congestion hours', 'Counting stations and method', 'Tables by counting station'], excerpt: ['Summary', 'Traffic on the national roads grew again in 2025. Fictional sample text: the counting stations recorded on average 1.4 % more vehicles than in the previous year; heavy goods traffic remained stable.', 'The monthly values of all counting stations are published as a separate file. This report explains the method and the most important changes.'] } }
    ],
    relations: [],
    qualityScore: 190,
    source: 'manual',
    views: 9840,
    downloads: 2210
  },
  {
    id: 'ds-public-transport-timetable',
    type: 'dataset',
    title: 'Public transport timetable data Switzerland (GTFS)',
    description: 'Planned timetable of all public transport lines in Switzerland in GTFS format, including stops and routes.',
    publisherId: 'fot',
    themeIds: ['mobility'],
    keywords: ['timetable', 'public transport', 'GTFS', 'stop', 'train', 'bus'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_by',
    spatial: 'Switzerland',
    periodicity: 'weekly',
    issued: '2018-12-09',
    modified: '2026-10-17',
    contactPoint: { name: 'opentransportdata.swiss office', email: 'opendata@bav.example.ch' },
    publicationStatus: 'published',
    distributions: [
      { id: 'd1', title: 'Timetable 2026 (GTFS)', format: 'GTFS', url: 'https://data.example.ch/bav/gtfs-2026.zip', size: '210 MB', linkStatus: 'ok', lastChecked: checked, contentPreview: { kind: 'archive', files: [{ name: 'agency.txt', size: '4 KB', description: 'Transport companies' }, { name: 'stops.txt', size: '3.1 MB', description: 'Stops and platforms with coordinates' }, { name: 'routes.txt', size: '410 KB', description: 'Lines' }, { name: 'trips.txt', size: '96 MB', description: 'Journeys' }, { name: 'stop_times.txt', size: '1.4 GB', description: 'Arrival and departure times' }, { name: 'calendar.txt', size: '2.2 MB', description: 'Days of operation' }, { name: 'transfers.txt', size: '12 MB', description: 'Transfer times' }], sample: { file: 'stops.txt', preview: { columns: [{ key: 'stop_id', label: 'stop_id' }, { key: 'stop_name', label: 'stop_name' }, { key: 'stop_lat', label: 'stop_lat' }, { key: 'stop_lon', label: 'stop_lon' }], rows: [{ stop_id: '8507000', stop_name: 'Bern', stop_lat: 46.9488, stop_lon: 7.4391 }, { stop_id: '8503000', stop_name: 'Zürich HB', stop_lat: 47.3782, stop_lon: 8.5402 }, { stop_id: '8504300', stop_name: 'Biel/Bienne', stop_lat: 47.1325, stop_lon: 7.2427 }] } } } }
    ],
    relations: [
      { type: 'servedBy', targetId: 'api-ojp' }
    ],
    qualityScore: 310,
    source: 'harvested',
    harvestSourceId: 'hs-opentransportdata',
    views: 27650,
    downloads: 10980
  },
  {
    id: 'ds-unemployment',
    type: 'dataset',
    title: 'Registered unemployed and unemployment rate by canton and occupation',
    description: 'Monthly number of unemployed persons and jobseekers registered with the regional employment centres, by canton and occupational group.',
    publisherId: 'seco',
    themeIds: ['work', 'national-economy'],
    keywords: ['unemployment', 'labour market', 'jobseekers', 'RAV', 'occupation'],
    languages: ['de', 'fr', 'it'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_by',
    spatial: 'Switzerland',
    temporal: { start: '2004-01-01' },
    periodicity: 'monthly',
    issued: '2019-01-08',
    modified: '2026-10-07',
    contactPoint: { name: 'SECO, Labour Market Statistics', email: 'amstat@seco.example.ch' },
    publicationStatus: 'published',
    distributions: [
      { id: 'd1', title: 'Monthly values by canton', format: 'CSV', url: 'https://data.example.ch/seco/arbeitslose-kanton.csv', size: '2.4 MB', linkStatus: 'ok', lastChecked: checked },
      { id: 'd2', title: 'Monthly values by occupation', format: 'XLSX', url: 'https://data.example.ch/seco/arbeitslose-beruf.xlsx', size: '7.9 MB', linkStatus: 'ok', lastChecked: checked, preview: { columns: [{ key: 'month', label: 'Month' }, { key: 'occupation', label: 'Occupation (CH-ISCO-19)' }, { key: 'unemployed', label: 'Registered unemployed' }], rows: [{ month: '2026-09', occupation: 'Software developers', unemployed: 2140 }, { month: '2026-09', occupation: 'Cooks', unemployed: 3880 }, { month: '2026-09', occupation: 'Retail sales workers', unemployed: 6125 }, { month: '2026-09', occupation: 'Nursing professionals', unemployed: 410 }], totalRows: 5520, sheet: 'By occupation' } }
    ],
    // Fictional sample rows for the file preview (FR-07)
    preview: {
      columns: [
        { key: 'month', label: 'Month' },
        { key: 'canton', label: 'Canton' },
        { key: 'unemployed', label: 'Registered unemployed' },
        { key: 'rate', label: 'Unemployment rate (%)', description: 'Registered unemployed in % of the labour force' }
      ],
      rows: [
        { month: '2026-09', canton: 'ZH', unemployed: 18342, rate: 2.1 },
        { month: '2026-09', canton: 'BE', unemployed: 8915, rate: 1.5 },
        { month: '2026-09', canton: 'GE', unemployed: 12780, rate: 4.1 },
        { month: '2026-09', canton: 'TI', unemployed: 4210, rate: 2.4 },
        { month: '2026-09', canton: 'FR', unemployed: 4128, rate: 2.5 }
      ],
      totalRows: 9802,
      delimiter: ';'
    },
    relations: [
      { type: 'usesConcept', targetId: 'cl-cantons' },
      { type: 'usesConcept', targetId: 'nom-ch-isco-19' }
    ],
    qualityScore: 285,
    source: 'manual',
    views: 18930,
    downloads: 7650
  },
  {
    id: 'ds-tax-burden',
    type: 'dataset',
    title: 'Tax burden in the municipalities: income and wealth tax',
    description: 'Tax burden on individuals from cantonal, municipal and church taxes in all municipalities, for typical income and wealth levels.',
    publisherId: 'fta',
    themeIds: ['finances'],
    keywords: ['taxes', 'tax burden', 'municipality', 'income', 'wealth'],
    languages: ['de', 'fr', 'it'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    spatial: 'Switzerland',
    periodicity: 'yearly',
    issued: '2018-05-02',
    modified: '2026-04-30',
    contactPoint: { name: 'FTA, Economics and Tax Statistics Division', email: 'steuerstatistik@estv.example.ch' },
    publicationStatus: 'published',
    distributions: [
      { id: 'd1', title: 'Tax burden 2025 (Excel)', format: 'XLSX', url: 'https://data.example.ch/estv/steuerbelastung-2025.xlsx', size: '11 MB', linkStatus: 'redirect', lastChecked: checked },
      { id: 'd2', title: 'Tax burden 2025 (CSV)', format: 'CSV', url: 'https://data.example.ch/estv/steuerbelastung-2025.csv', size: '8 MB', linkStatus: 'ok', lastChecked: checked }
    ],
    // Fictional sample rows for the file preview (FR-07)
    preview: {
      columns: [
        { key: 'municipality', label: 'Municipality' },
        { key: 'canton', label: 'Canton' },
        { key: 'income', label: 'Gross income (CHF)' },
        { key: 'household', label: 'Household' },
        { key: 'burden', label: 'Tax burden (%)', description: 'Income tax of canton, municipality and church in % of gross income' }
      ],
      rows: [
        { municipality: 'Zürich', canton: 'ZH', income: 100000, household: 'Married, 2 children', burden: 6.2 },
        { municipality: 'Bern', canton: 'BE', income: 100000, household: 'Married, 2 children', burden: 9.1 },
        { municipality: 'Zug', canton: 'ZG', income: 100000, household: 'Married, 2 children', burden: 2.4 },
        { municipality: 'Lausanne', canton: 'VD', income: 100000, household: 'Married, 2 children', burden: 10.3 },
        { municipality: 'Lugano', canton: 'TI', income: 100000, household: 'Married, 2 children', burden: 5.8 }
      ],
      totalRows: 17640,
      delimiter: ';'
    },
    relations: [
      { type: 'usesConcept', targetId: 'cl-municipality-numbers' }
    ],
    qualityScore: 240,
    source: 'manual',
    views: 21450,
    downloads: 6540
  },
  {
    id: 'ds-crime-statistics',
    type: 'dataset',
    title: 'Police crime statistics by municipality and offence',
    description: 'Offences registered by the police by municipality, offence and year, under the Criminal Code, the Narcotics Act and the Foreign Nationals and Integration Act.',
    publisherId: 'fso-poku',
    themeIds: ['crime'],
    keywords: ['crime', 'offences', 'police', 'PCS', 'municipality'],
    languages: ['de', 'fr', 'it'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_by',
    spatial: 'Switzerland',
    temporal: { start: '2009-01-01', end: '2025-12-31' },
    periodicity: 'yearly',
    issued: '2014-03-24',
    modified: '2026-03-23',
    contactPoint: { name: 'FSO, Crime and Criminal Justice Section', email: 'kriminalitaet@bfs.example.ch' },
    publicationStatus: 'published',
    registrationStatus: 'recorded',
    seriesId: 'series-crime',
    governance: {
      dataOwner: 'FSO, Crime and Criminal Justice Section',
      responsiblePerson: 'Martina Gerber',
      confidentiality: 'none',
      retentionPeriod: 'Until 2034'
    },
    distributions: [
      { id: 'd1', title: 'Offences by municipality', format: 'XLSX', url: 'https://data.example.ch/bfs/pks-gemeinden.xlsx', size: '5.6 MB', linkStatus: 'ok', lastChecked: checked },
      { id: 'd2', title: 'Data cube (PC-Axis)', format: 'PX', url: 'https://data.example.ch/bfs/pks.px', size: '9.2 MB', linkStatus: 'ok', lastChecked: checked }
    ],
    // Fictional sample rows for the file preview (FR-07)
    preview: {
      columns: [
        { key: 'municipality', label: 'Municipality' },
        { key: 'canton', label: 'Canton' },
        { key: 'offence', label: 'Offence' },
        { key: 'cases', label: 'Cases 2025' },
        { key: 'change', label: 'Change (%)', description: 'Compared with the previous year' }
      ],
      rows: [
        { municipality: 'Zürich', canton: 'ZH', offence: 'Theft (without vehicles)', cases: 14522, change: -3.1 },
        { municipality: 'Bern', canton: 'BE', offence: 'Theft (without vehicles)', cases: 5210, change: 1.8 },
        { municipality: 'Biel/Bienne', canton: 'BE', offence: 'Damage to property', cases: 3104, change: -0.6 },
        { municipality: 'Lausanne', canton: 'VD', offence: 'Burglary', cases: 1288, change: 4.2 },
        { municipality: 'Lugano', canton: 'TI', offence: 'Fraud', cases: 742, change: 9.5 }
      ],
      totalRows: 36580,
      sheet: 'Offences 2025'
    },
    relations: [
      { type: 'usesConcept', targetId: 'cl-municipality-numbers' }
    ],
    qualityScore: 260,
    source: 'manual',
    views: 14320,
    downloads: 3980
  },
  {
    id: 'ds-convictions-narcotics',
    type: 'dataset',
    title: 'Adults: convictions under the Narcotics Act (BetmG)',
    description: 'Convictions of adults for a misdemeanour or crime under the Narcotics Act, by canton, offence category and type and duration of the principal sentence. Historical series 1984–2006; the continuation from 2007 is published separately.',
    publisherId: 'fso',
    themeIds: ['crime'],
    keywords: ['narcotics', 'convictions', 'BetmG', 'criminal justice', 'sentence', 'cantons'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_by_ask',
    spatial: 'Switzerland',
    temporal: { start: '1984-01-01', end: '2006-12-31' },
    periodicity: 'irregular',
    issued: '2025-05-20',
    modified: '2026-06-19',
    contactPoint: { name: 'FSO, Crime and Criminal Justice Section', email: 'kriminalitaet@bfs.example.ch' },
    publicationStatus: 'published',
    registrationStatus: 'recorded',
    seriesId: 'series-crime',
    governance: {
      dataOwner: 'FSO, Crime and Criminal Justice Section',
      responsiblePerson: 'Martina Gerber',
      confidentiality: 'none',
      retentionPeriod: 'Until 2034'
    },
    distributions: [
      { id: 'd1', title: 'Convictions by canton and sentence', format: 'CSV', url: 'https://data.example.ch/bfs/betmg-1984-2006.csv', size: '95 KB', linkStatus: 'ok', lastChecked: checked },
      { id: 'd2', title: 'Machine-readable dataset', format: 'JSON', url: 'https://data.example.ch/bfs/betmg-1984-2006.json', size: '340 KB', linkStatus: 'ok', lastChecked: checked },
      { id: 'd3', title: 'Methodological notes', format: 'PDF', url: 'https://data.example.ch/bfs/betmg-methodik.pdf', size: '1.2 MB', linkStatus: 'ok', lastChecked: checked, contentPreview: { kind: 'document', title: 'Criminal convictions statistics – methodological notes', pages: 12, outline: ['Purpose of the statistics', 'Sources: the criminal record register', 'What counts as a conviction', 'Changes in the law since 2011', 'Quality and limits'], excerpt: ['Methodological notes', 'Fictional sample text: the statistics count convictions entered in the criminal record register. A person convicted of several offences in one judgement counts once, under the most serious offence.', 'Figures for the latest year are provisional and may change slightly.'] } }
    ],
    // Fictional sample rows for the file preview (FR-07)
    preview: {
      columns: [
        { key: 'year', label: 'Year' },
        { key: 'canton', label: 'Canton' },
        { key: 'sentence', label: 'Sentence' },
        { key: 'convictions', label: 'Convictions' }
      ],
      rows: [
        { year: 2025, canton: 'ZH', sentence: 'Fine', convictions: 1820 },
        { year: 2025, canton: 'ZH', sentence: 'Monetary penalty', convictions: 964 },
        { year: 2025, canton: 'VD', sentence: 'Fine', convictions: 1305 },
        { year: 2025, canton: 'BE', sentence: 'Custodial sentence', convictions: 211 },
        { year: 2025, canton: 'TI', sentence: 'Monetary penalty', convictions: 388 }
      ],
      totalRows: 1404,
      delimiter: ';'
    },
    relations: [
      { type: 'usesConcept', targetId: 'cl-cantons' }
    ],
    qualityScore: 300,
    source: 'manual',
    views: 3120,
    downloads: 940
  },
  {
    id: 'ds-hesta',
    type: 'dataset',
    title: 'Tourist accommodation statistics (HESTA): overnight stays by municipality and country of origin',
    description: 'Arrivals and overnight stays in hotels and health establishments by municipality, tourism region and the guests’ country of origin.',
    publisherId: 'fso',
    themeIds: ['tourism', 'national-economy'],
    keywords: ['tourism', 'hotel', 'overnight stays', 'guests', 'accommodation'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_by',
    spatial: 'Switzerland',
    temporal: { start: '2005-01-01' },
    periodicity: 'monthly',
    issued: '2015-06-15',
    modified: '2026-10-09',
    contactPoint: { name: 'FSO, Tourism Section', email: 'tourismus@bfs.example.ch' },
    publicationStatus: 'published',
    distributions: [
      { id: 'd1', title: 'Overnight stays by municipality', format: 'CSV', url: 'https://data.example.ch/bfs/hesta-gemeinden.csv', size: '14 MB', linkStatus: 'ok', lastChecked: checked },
      { id: 'd2', title: 'Data cube (PC-Axis)', format: 'PX', url: 'https://data.example.ch/bfs/hesta.px', size: '19 MB', linkStatus: 'ok', lastChecked: checked }
    ],
    // Fictional sample rows for the file preview (FR-07)
    preview: {
      columns: [
        { key: 'month', label: 'Month' },
        { key: 'municipality', label: 'Municipality' },
        { key: 'arrivals', label: 'Arrivals' },
        { key: 'overnightStays', label: 'Overnight stays' },
        { key: 'occupancy', label: 'Bed occupancy (%)' }
      ],
      rows: [
        { month: '2026-08', municipality: 'Zermatt', arrivals: 98210, overnightStays: 412530, occupancy: 71.4 },
        { month: '2026-08', municipality: 'Luzern', arrivals: 152330, overnightStays: 298410, occupancy: 78.2 },
        { month: '2026-08', municipality: 'Interlaken', arrivals: 88140, overnightStays: 190220, occupancy: 74.9 },
        { month: '2026-08', municipality: 'Lugano', arrivals: 61025, overnightStays: 148770, occupancy: 62.1 },
        { month: '2026-08', municipality: 'Zürich', arrivals: 248760, overnightStays: 452110, occupancy: 82.6 }
      ],
      totalRows: 63210,
      delimiter: ';'
    },
    relations: [
      { type: 'usesConcept', targetId: 'cl-municipality-numbers' },
      { type: 'servedBy', targetId: 'api-lindas' }
    ],
    qualityScore: 300,
    source: 'manual',
    views: 11870,
    downloads: 3450
  },

  // ---------------------------------------------------------------------------------------------
  // Datasets (cantonal / communal)
  // ---------------------------------------------------------------------------------------------
  {
    id: 'ds-bicycle-counts-zurich',
    type: 'dataset',
    title: 'Bicycle and pedestrian counts in the city of Zurich',
    description: 'Quarter-hourly values from the automatic bicycle and pedestrian counting stations in the city of Zurich.',
    publisherId: 'city-zurich-statistics',
    themeIds: ['mobility'],
    keywords: ['bicycle', 'pedestrians', 'counting station', 'active mobility'],
    languages: ['de'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    spatial: 'City of Zurich',
    temporal: { start: '2009-01-01' },
    periodicity: 'daily',
    issued: '2016-04-01',
    modified: '2026-10-20',
    contactPoint: { name: 'City of Zurich, Civil Engineering Office', email: 'opendata@stadt-zuerich.example.ch' },
    publicationStatus: 'published',
    distributions: [
      { id: 'd1', title: 'Counts 2026', format: 'CSV', url: 'https://data.example.ch/stzh/velo-fuss-2026.csv', size: '38 MB', linkStatus: 'ok', lastChecked: checked }
    ],
    // Fictional sample rows for the file preview (FR-07)
    preview: {
      columns: [
        { key: 'counter', label: 'Counting station' },
        { key: 'date', label: 'Date' },
        { key: 'direction', label: 'Direction' },
        { key: 'bicycles', label: 'Bicycles' }
      ],
      rows: [
        { counter: 'Mythenquai', date: '2026-10-18', direction: 'into town', bicycles: 3128 },
        { counter: 'Mythenquai', date: '2026-10-18', direction: 'out of town', bicycles: 2954 },
        { counter: 'Langstrasse', date: '2026-10-18', direction: 'into town', bicycles: 4410 },
        { counter: 'Bucheggplatz', date: '2026-10-18', direction: 'into town', bicycles: 1765 }
      ],
      totalRows: 211904,
      delimiter: ','
    },
    relations: [
      { type: 'related', targetId: 'ds-traffic-counts' }
    ],
    qualityScore: 300,
    source: 'harvested',
    harvestSourceId: 'hs-city-zurich',
    views: 8760,
    downloads: 2890
  },
  {
    id: 'ds-aare-temperature',
    type: 'dataset',
    title: 'Water temperature and level of the Aare in Bern',
    description: 'Current water temperature, water level and discharge of the Aare at the Bern monitoring station, updated every ten minutes.',
    publisherId: 'canton-be',
    themeIds: ['territory', 'tourism'],
    keywords: ['Aare', 'water temperature', 'water level', 'Aare swimming', 'hydrology'],
    languages: ['de', 'fr'],
    // Fictional translations of the publisher (bilingual canton, FR-29)
    translations: {
      de: { title: 'Wassertemperatur und Pegel der Aare in Bern', description: 'Aktuelle Wassertemperatur, Pegelstand und Abfluss der Aare an der Messstation Bern, alle zehn Minuten aktualisiert.' },
      fr: { title: 'Température et niveau de l’Aar à Berne', description: 'Température actuelle de l’eau, niveau et débit de l’Aar à la station de mesure de Berne, actualisés toutes les dix minutes.' }
    },
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_by',
    spatial: 'Canton of Bern',
    temporal: { start: '2019-01-01' },
    periodicity: 'realtime',
    issued: '2019-06-12',
    modified: '2026-10-20',
    contactPoint: { name: 'Canton of Bern, Office of Water and Waste', email: 'opendata@be.example.ch' },
    publicationStatus: 'published',
    registrationStatus: 'initial',
    distributions: [
      { id: 'd1', title: 'Measurements (current)', format: 'JSON', url: 'https://data.example.ch/be/aare-aktuell.json', size: '0.1 MB', linkStatus: 'ok', lastChecked: checked },
      { id: 'd2', title: 'Measurements since 2019', format: 'CSV', url: 'https://data.example.ch/be/aare-historisch.csv', size: '21 MB', linkStatus: 'ok', lastChecked: checked }
    ],
    preview: {
      columns: [
        { key: 'time', label: 'Time' },
        { key: 'waterTemperature', label: 'Water temperature (°C)' },
        { key: 'waterLevel', label: 'Water level (m a.s.l.)', description: 'Water level in metres above sea level' },
        { key: 'discharge', label: 'Discharge (m³/s)', description: 'Amount of water flowing past the station per second' }
      ],
      rows: [
        { time: '20.10.2026 10:00', waterTemperature: 12.4, waterLevel: 502.12, discharge: 112 },
        { time: '20.10.2026 09:50', waterTemperature: 12.4, waterLevel: 502.11, discharge: 109 },
        { time: '20.10.2026 09:40', waterTemperature: 12.3, waterLevel: 502.11, discharge: 107 },
        { time: '20.10.2026 09:30', waterTemperature: 12.3, waterLevel: 502.10, discharge: 105 }
      ]
    },
    relations: [],
    qualityScore: 325,
    source: 'harvested',
    harvestSourceId: 'hs-canton-be',
    views: 15640,
    downloads: 5120
  },
  {
    id: 'ds-be-tree-register',
    type: 'dataset',
    title: 'Tree register Bern',
    description: 'Locations and attributes of trees on public land in the city of Bern: species, year of planting, trunk circumference and crown diameter.',
    publisherId: 'canton-be',
    themeIds: ['territory'],
    keywords: ['trees', 'urban green', 'tree species', 'register'],
    languages: ['de', 'fr'],
    // Fictional translations of the publisher (bilingual canton, FR-29)
    translations: {
      de: { title: 'Baumkataster Bern', description: 'Standorte und Merkmale der Bäume auf öffentlichem Grund der Stadt Bern: Art, Pflanzjahr, Stammumfang und Kronendurchmesser.' },
      fr: { title: 'Cadastre des arbres de Berne', description: 'Emplacements et caractéristiques des arbres sur le domaine public de la ville de Berne : espèce, année de plantation, circonférence du tronc et diamètre de la couronne.' }
    },
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_by',
    spatial: 'Canton of Bern',
    periodicity: 'monthly',
    issued: '2018-03-05',
    modified: '2026-10-01',
    contactPoint: { name: 'Bern City Green Spaces', email: 'stadtgruen@be.example.ch' },
    publicationStatus: 'published',
    registrationStatus: 'candidate',
    distributions: [
      {
        id: 'd1',
        title: 'Tree locations',
        format: 'GeoJSON',
        url: 'https://data.example.ch/be/baumkataster.geojson',
        size: '11 MB',
        linkStatus: 'ok',
        lastChecked: checked,
        // Cantonal data without a layer on map.geo.admin.ch: the preview shows the first features
        contentPreview: {
          kind: 'text',
          syntax: 'json',
          totalLines: 605264,
          content: '{\n  "type": "FeatureCollection",\n  "features": [\n    {\n      "type": "Feature",\n      "geometry": { "type": "Point", "coordinates": [7.4474, 46.9480] },\n      "properties": { "treeNo": 10231, "species": "Tilia cordata", "planted": 1978 }\n    },\n    {\n      "type": "Feature",\n      "geometry": { "type": "Point", "coordinates": [7.4390, 46.9554] },\n      "properties": { "treeNo": 10232, "species": "Platanus × hispanica", "planted": 1965 }\n    },\n    …\n  ]\n}'
        }
      },
      {
        id: 'd2',
        title: 'Tree locations (table)',
        format: 'CSV',
        url: 'https://data.example.ch/be/baumkataster.csv',
        size: '4 MB',
        linkStatus: 'ok',
        lastChecked: checked,
        encoding: 'UTF-8',
        preview: {
          columns: [
            { key: 'treeNo', label: 'Tree no.' },
            { key: 'species', label: 'Species (botanical)' },
            { key: 'commonName', label: 'Species (common name)' },
            { key: 'district', label: 'Residential district' },
            { key: 'planted', label: 'Year planted' },
            { key: 'height', label: 'Height class', description: 'Height in metres, in classes of 5 m' }
          ],
          rows: [
            { treeNo: 10231, species: 'Tilia cordata', commonName: 'Small-leaved lime', district: 'Innere Stadt', planted: 1978, height: '15–20' },
            { treeNo: 10232, species: 'Platanus × hispanica', commonName: 'London plane', district: 'Länggasse', planted: 1965, height: '20–25' },
            { treeNo: 10544, species: 'Acer platanoides', commonName: 'Norway maple', district: 'Mattenhof', planted: 2003, height: '10–15' },
            { treeNo: 11902, species: 'Aesculus hippocastanum', commonName: 'Horse chestnut', district: 'Breitenrain', planted: 1952, height: '20–25' },
            { treeNo: 12077, species: 'Quercus robur', commonName: 'English oak', district: 'Kirchenfeld', planted: 2018, height: '0–5' },
            { treeNo: 12510, species: 'Ginkgo biloba', commonName: 'Ginkgo', district: 'Bümpliz', planted: 1999, height: null }
          ],
          totalRows: 24318,
          delimiter: ','
        }
      }
    ],
    relations: [],
    qualityScore: 290,
    source: 'harvested',
    harvestSourceId: 'hs-canton-be',
    views: 4320,
    downloads: 1270
  },
  {
    id: 'ds-be-car-parks',
    type: 'dataset',
    title: 'Public car parks and occupancy',
    description: 'Car parks in Bern.',
    publisherId: 'canton-be',
    themeIds: ['mobility'],
    keywords: ['car park'],
    languages: ['de', 'fr'],
    // Fictional translations of the publisher (bilingual canton, FR-29)
    translations: {
      de: { title: 'Öffentliche Parkhäuser und Belegung', description: 'Parkhäuser in Bern.' },
      fr: { title: 'Parkings publics et occupation', description: 'Parkings à Berne.' }
    },
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_by',
    spatial: 'Canton of Bern',
    periodicity: 'realtime',
    issued: '2026-10-15',
    modified: '2026-10-18',
    contactPoint: { name: 'Denise', email: 'denise@example.ch' },
    publicationStatus: 'draft',
    registrationStatus: 'initial',
    publicationLevel: 'internal',
    governance: {
      dataOwner: 'Head of the Civil Engineering Office',
      responsiblePerson: 'Denise',
      deputy: 'Luna',
      confidentiality: 'none',
      retentionPeriod: 'Until 2036'
    },
    distributions: [
      { id: 'd1', title: 'Occupancy', format: 'CSV', url: 'https://data.example.ch/be/parkhaeuser-belegung.csv', linkStatus: 'unchecked' }
    ],
    // Fictional sample rows for the file preview (FR-07)
    preview: {
      columns: [
        { key: 'carPark', label: 'Car park' },
        { key: 'capacity', label: 'Spaces' },
        { key: 'free', label: 'Free spaces' },
        { key: 'updated', label: 'Updated' }
      ],
      rows: [
        { carPark: 'Bahnhof', capacity: '560', free: '212', updated: '2026-10-19 08:15' },
        { carPark: 'Metro', capacity: '450', free: '498', updated: '2026-10-19 08:15' },
        { carPark: 'Rathaus', capacity: '330', free: '9', updated: '2026-10-19 08:15' },
        { carPark: 'Casino', capacity: '320', free: '61', updated: '2026-10-19 08:15' }
      ],
      totalRows: 9,
      delimiter: ';'
    },
    relations: [],
    qualityScore: 140,
    source: 'manual',
    views: 0,
    downloads: 0
  },
  {
    id: 'ds-be-school-locations',
    type: 'dataset',
    title: 'School locations Canton of Bern',
    description: 'Locations of the public schools in the canton of Bern with school level, address and number of classes.',
    publisherId: 'canton-be-education',
    themeIds: ['education'],
    keywords: ['school', 'primary school', 'secondary school', 'education'],
    languages: ['de', 'fr'],
    // Fictional translations of the publisher (bilingual canton, FR-29)
    translations: {
      de: { title: 'Schulstandorte Kanton Bern', description: 'Standorte der öffentlichen Schulen im Kanton Bern mit Schulstufe, Adresse und Anzahl Klassen.' },
      fr: { title: 'Sites scolaires du canton de Berne', description: 'Emplacements des écoles publiques du canton de Berne avec degré scolaire, adresse et nombre de classes.' }
    },
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_by',
    spatial: 'Canton of Bern',
    periodicity: 'yearly',
    issued: '2026-10-10',
    modified: '2026-10-14',
    contactPoint: { name: 'Canton of Bern, Education and Culture Directorate', email: 'schulen@be.example.ch' },
    publicationStatus: 'review',
    registrationStatus: 'candidate',
    publicationLevel: 'internal',
    distributions: [
      { id: 'd1', title: 'School locations', format: 'CSV', url: 'https://data.example.ch/be/schulstandorte.csv', size: '0.1 MB', linkStatus: 'ok', lastChecked: checked }
    ],
    // Fictional sample rows for the file preview (FR-07)
    preview: {
      columns: [
        { key: 'school', label: 'School' },
        { key: 'level', label: 'Level' },
        { key: 'district', label: 'Residential district' },
        { key: 'pupils', label: 'Pupils' }
      ],
      rows: [
        { school: 'Schule Breitenrain', level: 'Primary', district: 'Bern', pupils: 312 },
        { school: 'Oberstufenschule Biel-Mett', level: 'Secondary I', district: 'Biel/Bienne', pupils: 498 },
        { school: 'Gymnase français de Bienne', level: 'Upper secondary', district: 'Biel/Bienne', pupils: 742 },
        { school: 'École primaire de Moutier', level: 'Primary', district: 'Moutier', pupils: 287 }
      ],
      totalRows: 1046,
      delimiter: ';'
    },
    conformsTo: ['dmodel-school-location'],
    relations: [],
    qualityScore: 230,
    source: 'manual',
    views: 0,
    downloads: 0
  },
  {
    id: 'ds-be-energy-consumption',
    type: 'dataset',
    title: 'Energy consumption of cantonal buildings',
    description: 'Annual electricity, heat and water consumption of the buildings owned by the canton of Bern. Currently used within the administration only; publication as OGD is being considered.',
    publisherId: 'canton-be',
    themeIds: ['energy', 'construction'],
    keywords: ['energy consumption', 'buildings', 'electricity', 'heat', 'real estate'],
    languages: ['de', 'fr'],
    // Fictional translations of the publisher (bilingual canton, FR-29)
    translations: {
      de: { title: 'Energieverbrauch der kantonalen Gebäude', description: 'Jährlicher Strom-, Wärme- und Wasserverbrauch der Gebäude im Eigentum des Kantons Bern. Derzeit nur verwaltungsintern genutzt; eine Veröffentlichung als OGD wird geprüft.' },
      fr: { title: 'Consommation d’énergie des bâtiments cantonaux', description: 'Consommation annuelle d’électricité, de chaleur et d’eau des bâtiments appartenant au canton de Berne. Utilisée actuellement au sein de l’administration uniquement ; une publication en OGD est à l’étude.' }
    },
    accessRights: 'non-public',
    isOpenData: false,
    license: 'none',
    spatial: 'Canton of Bern',
    temporal: { start: '2015-01-01', end: '2025-12-31' },
    periodicity: 'yearly',
    issued: '2023-02-01',
    modified: '2026-03-15',
    contactPoint: { name: 'Canton of Bern, Office of Real Estate', email: 'energie@be.example.ch' },
    publicationStatus: 'published',
    registrationStatus: 'initial',
    distributions: [],
    relations: [
      { type: 'related', targetId: 'ds-rbd' }
    ],
    qualityScore: 205,
    source: 'manual',
    views: 310,
    downloads: 0
  },
  {
    id: 'ds-zh-schools',
    type: 'dataset',
    title: 'Schools in the canton of Zurich: locations and pupil numbers',
    description: 'Public compulsory schools in the canton of Zurich with location, school municipality and number of pupils by level.',
    publisherId: 'canton-zh',
    themeIds: ['education'],
    keywords: ['school', 'compulsory school', 'pupil numbers', 'education'],
    languages: ['de'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_by',
    spatial: 'Canton of Zurich',
    periodicity: 'yearly',
    issued: '2020-09-01',
    modified: '2026-09-15',
    contactPoint: { name: 'Canton of Zurich Education Directorate, Education Statistics', email: 'bildungsstatistik@zh.example.ch' },
    publicationStatus: 'published',
    distributions: [
      { id: 'd1', title: 'Schools and pupil numbers 2026', format: 'CSV', url: 'https://data.example.ch/zh/schulen-2026.csv', size: '0.8 MB', linkStatus: 'ok', lastChecked: checked }
    ],
    // Fictional sample rows for the file preview (FR-07)
    preview: {
      columns: [
        { key: 'school', label: 'School' },
        { key: 'municipality', label: 'Municipality' },
        { key: 'level', label: 'Level' },
        { key: 'pupils', label: 'Pupils 2026' },
        { key: 'classes', label: 'Classes' }
      ],
      rows: [
        { school: 'Schule Hirschengraben', municipality: 'Zürich', level: 'Primary', pupils: 418, classes: 19 },
        { school: 'Schule Gutenberg', municipality: 'Winterthur', level: 'Secondary I', pupils: 366, classes: 16 },
        { school: 'Schule Dorf', municipality: 'Uster', level: 'Primary', pupils: 255, classes: 12 },
        { school: 'Kantonsschule Example', municipality: 'Zürich', level: 'Upper secondary', pupils: 902, classes: 38 }
      ],
      totalRows: 1022,
      delimiter: ';'
    },
    relations: [
      { type: 'usesConcept', targetId: 'cl-municipality-numbers' },
      { type: 'related', targetId: 'ds-be-school-locations' }
    ],
    qualityScore: 275,
    source: 'harvested',
    harvestSourceId: 'hs-canton-zh',
    views: 6230,
    downloads: 1980
  },

  // ---------------------------------------------------------------------------------------------
  // Datasets (restricted / non-public, from I14Y)
  // ---------------------------------------------------------------------------------------------
  {
    id: 'ds-social-assistance-microdata',
    type: 'dataset',
    title: 'Social assistance recipient statistics (SHS): microdata',
    description: 'Anonymised individual data on persons and households receiving social assistance. Accessible to research and administration on request.',
    publisherId: 'fso',
    themeIds: ['social-security'],
    keywords: ['social assistance', 'microdata', 'poverty', 'households'],
    languages: ['de', 'fr'],
    accessRights: 'restricted',
    isOpenData: false,
    license: 'none',
    accessNote: 'Access only under a data use agreement for research and administration.',
    spatial: 'Switzerland',
    temporal: { start: '2005-01-01', end: '2025-12-31' },
    periodicity: 'yearly',
    issued: '2021-11-30',
    modified: '2026-06-30',
    contactPoint: { name: 'FSO, Social Assistance Section', email: 'shs@bfs.example.ch' },
    publicationStatus: 'published',
    governance: {
      dataOwner: 'FSO, Social Assistance Section',
      responsiblePerson: 'Martina Gerber',
      confidentiality: 'sensitive',
      retentionPeriod: 'Until 2040'
    },
    distributions: [],
    relations: [
      { type: 'usesConcept', targetId: 'cl-civil-status' },
      { type: 'related', targetId: 'ds-statpop' }
    ],
    qualityScore: 210,
    source: 'manual',
    views: 1830,
    downloads: 0
  },
  {
    id: 'ds-ber',
    type: 'dataset',
    title: 'Business and Enterprise Register (BER)',
    description: 'Register of all enterprises and workplaces in Switzerland with economic activity, size and location. Basis for samples and economic statistics.',
    publisherId: 'fso',
    themeIds: ['national-economy', 'statistical-basis'],
    keywords: ['enterprises', 'workplace', 'register', 'NOGA', 'employees'],
    languages: ['de', 'fr'],
    accessRights: 'restricted',
    isOpenData: false,
    license: 'none',
    accessNote: 'For statistical purposes of the administration only; available on request.',
    spatial: 'Switzerland',
    periodicity: 'quarterly',
    issued: '2020-02-17',
    modified: '2026-09-30',
    contactPoint: { name: 'FSO, Business Structure Section', email: 'bur@bfs.example.ch' },
    publicationStatus: 'published',
    registrationStatus: 'recorded',
    governance: {
      dataOwner: 'FSO, Business Structure Section',
      responsiblePerson: 'Martina Gerber',
      confidentiality: 'personal-data',
      retentionPeriod: 'Until 2035'
    },
    distributions: [],
    relations: [
      { type: 'usesConcept', targetId: 'nom-noga-2008' },
      { type: 'usesConcept', targetId: 'cl-municipality-numbers' },
      { type: 'related', targetId: 'ds-zefix' }
    ],
    qualityScore: 250,
    source: 'manual',
    views: 2410,
    downloads: 0
  },
  {
    id: 'ds-infostar',
    type: 'dataset',
    title: 'Civil status register (Infostar): personal status data',
    description: 'Description of the personal status data kept in the civil status register (birth, marriage, partnership, death). The data itself is accessible to authorised authorities only.',
    publisherId: 'foj',
    themeIds: ['population', 'administration'],
    keywords: ['civil status', 'personal status', 'register', 'Infostar'],
    languages: ['de', 'fr', 'it'],
    accessRights: 'non-public',
    isOpenData: false,
    license: 'none',
    accessNote: 'Internal to the administration only; access based on a legal basis.',
    spatial: 'Switzerland',
    periodicity: 'daily',
    issued: '2022-05-10',
    modified: '2026-01-12',
    contactPoint: { name: 'Federal Office of Civil Status', email: 'infostar@bj.example.ch' },
    publicationStatus: 'published',
    distributions: [],
    relations: [
      { type: 'usesConcept', targetId: 'cl-civil-status' },
      { type: 'usesConcept', targetId: 'cl-municipality-numbers' }
    ],
    qualityScore: 180,
    source: 'manual',
    views: 960,
    downloads: 0
  },
  {
    id: 'ds-residents-register-notifications',
    type: 'dataset',
    title: 'Residents’ registers: notifications according to eCH-0020',
    description: 'Event notifications from residents’ registers (moving in, moving out, moving within, change of civil status) between municipalities and the canton of Bern in eCH-0020 format.',
    publisherId: 'canton-be',
    themeIds: ['population', 'administration'],
    keywords: ['residents’ register', 'registration', 'eCH-0020', 'moving', 'sedex'],
    languages: ['de', 'fr'],
    // Fictional translations of the publisher (bilingual canton, FR-29)
    translations: {
      de: { title: 'Einwohnerregister: Meldungen nach eCH-0020', description: 'Ereignismeldungen der Einwohnerregister (Zuzug, Wegzug, Umzug, Zivilstandsänderung) zwischen den Gemeinden und dem Kanton Bern im Format eCH-0020.' },
      fr: { title: 'Registres des habitants : annonces selon eCH-0020', description: 'Annonces d’événements des registres des habitants (arrivée, départ, déménagement, changement d’état civil) entre les communes et le canton de Berne au format eCH-0020.' }
    },
    accessRights: 'non-public',
    isOpenData: false,
    license: 'none',
    accessNote: 'For authorised administrative units only, via sedex.',
    spatial: 'Canton of Bern',
    periodicity: 'realtime',
    issued: '2023-08-21',
    modified: '2026-07-04',
    contactPoint: { name: 'Canton of Bern, Office for Population Services', email: 'register@be.example.ch' },
    publicationStatus: 'published',
    distributions: [],
    relations: [
      { type: 'usesConcept', targetId: 'cl-civil-status' },
      { type: 'usesConcept', targetId: 'cl-municipality-numbers' }
    ],
    qualityScore: 200,
    source: 'manual',
    views: 540,
    downloads: 0
  },

  // ---------------------------------------------------------------------------------------------
  // Data services (APIs)
  // ---------------------------------------------------------------------------------------------
  {
    id: 'api-geoadmin',
    type: 'dataservice',
    title: 'GeoAdmin API: query federal geodata',
    description: 'Interface for searching, querying and displaying federal geodata, with REST services and map services (WMS, WMTS).',
    publisherId: 'swisstopo',
    themeIds: ['geography'],
    keywords: ['geodata', 'map', 'WMS', 'WMTS', 'REST', 'geocoding'],
    languages: ['de', 'fr', 'it', 'en', 'rm'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_by',
    spatial: 'Switzerland',
    periodicity: 'irregular',
    issued: '2014-01-01',
    modified: '2026-09-10',
    contactPoint: { name: 'swisstopo, Geoinformation', email: 'geodata@swisstopo.example.ch' },
    publicationStatus: 'published',
    endpointUrl: 'https://api.example.ch/geoadmin/rest/services',
    apiType: 'REST',
    documentationUrl: 'https://docs.example.ch/geoadmin',
    distributions: [
      { id: 'd1', title: 'API endpoint', format: 'API', url: 'https://api.example.ch/geoadmin/rest/services', linkStatus: 'ok', lastChecked: checked }
    ],
    relations: [],
    qualityScore: 340,
    source: 'harvested',
    harvestSourceId: 'hs-geocat',
    views: 26540,
    downloads: 0
  },
  {
    id: 'api-zefix',
    type: 'dataservice',
    title: 'Zefix Public REST API: search companies in the commercial register',
    description: 'Programmatic search for companies in the commercial register by name, UID or registered office, returning company master data and publications in the Swiss Official Gazette of Commerce.',
    publisherId: 'foj',
    themeIds: ['national-economy'],
    keywords: ['company', 'UID', 'commercial register', 'REST', 'company master data'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    accessNote: 'Registration required (free of charge).',
    spatial: 'Switzerland',
    periodicity: 'irregular',
    issued: '2019-03-01',
    modified: '2026-06-18',
    contactPoint: { name: 'Federal Commercial Registry Office', email: 'zefix@bj.example.ch' },
    publicationStatus: 'published',
    registrationStatus: 'recorded',
    endpointUrl: 'https://api.example.ch/zefix/v1',
    apiType: 'REST',
    documentationUrl: 'https://docs.example.ch/zefix',
    distributions: [
      { id: 'd1', title: 'API endpoint', format: 'API', url: 'https://api.example.ch/zefix/v1', linkStatus: 'ok', lastChecked: checked }
    ],
    relations: [
      { type: 'related', targetId: 'api-uid' }
    ],
    qualityScore: 280,
    source: 'manual',
    views: 19870,
    downloads: 0
  },
  {
    id: 'api-uid',
    type: 'dataservice',
    title: 'UID web service: verify business identification numbers',
    description: 'Verifies UID numbers and returns the public information from the UID register, e.g. for validating customer and supplier data.',
    publisherId: 'fso',
    themeIds: ['national-economy', 'administration'],
    keywords: ['UID', 'enterprises', 'register', 'SOAP', 'validation'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    spatial: 'Switzerland',
    periodicity: 'irregular',
    issued: '2012-01-01',
    modified: '2025-11-20',
    contactPoint: { name: 'FSO, UID register', email: 'uid@bfs.example.ch' },
    publicationStatus: 'published',
    endpointUrl: 'https://api.example.ch/uid/v5',
    apiType: 'SOAP',
    documentationUrl: 'https://docs.example.ch/uid',
    distributions: [
      { id: 'd1', title: 'API endpoint', format: 'API', url: 'https://api.example.ch/uid/v5', linkStatus: 'ok', lastChecked: checked }
    ],
    relations: [],
    qualityScore: 270,
    source: 'manual',
    views: 14320,
    downloads: 0
  },
  {
    id: 'api-charging-stations',
    type: 'dataservice',
    title: 'Charging stations API: locations and real-time availability',
    description: 'Provides the locations and current status of public charging stations for electric vehicles, e.g. for navigation and charging apps.',
    publisherId: 'sfoe',
    themeIds: ['energy', 'mobility'],
    keywords: ['electric mobility', 'charging station', 'REST', 'real time'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    spatial: 'Switzerland',
    periodicity: 'realtime',
    issued: '2021-03-15',
    modified: '2026-08-04',
    contactPoint: { name: 'SFOE, Electric Mobility Unit', email: 'emobilitaet@bfe.example.ch' },
    publicationStatus: 'published',
    endpointUrl: 'https://api.example.ch/sfoe/charging-stations/v2',
    apiType: 'REST',
    documentationUrl: 'https://docs.example.ch/charging-stations',
    distributions: [
      { id: 'd1', title: 'API endpoint', format: 'API', url: 'https://api.example.ch/sfoe/charging-stations/v2', linkStatus: 'ok', lastChecked: checked }
    ],
    relations: [
      { type: 'usesConcept', targetId: 'dstruct-charging-station' }
    ],
    qualityScore: 300,
    source: 'manual',
    views: 9870,
    downloads: 0
  },
  {
    id: 'api-lindas',
    type: 'dataservice',
    title: 'LINDAS: SPARQL endpoint for linked data of the administration',
    description: 'Query the data and metadata published as linked data by the federal administration using SPARQL. Also the basis of the shared metadata.swiss catalogue.',
    publisherId: 'sfa',
    themeIds: ['administration', 'statistical-basis'],
    keywords: ['linked data', 'RDF', 'SPARQL', 'LINDAS', 'knowledge graph'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_by',
    spatial: 'Switzerland',
    periodicity: 'irregular',
    issued: '2017-06-01',
    modified: '2026-09-01',
    contactPoint: { name: 'LINDAS team, Swiss Federal Archives', email: 'lindas@bar.example.ch' },
    publicationStatus: 'published',
    endpointUrl: 'https://api.example.ch/lindas/query',
    apiType: 'SPARQL',
    documentationUrl: 'https://docs.example.ch/lindas',
    distributions: [
      { id: 'd1', title: 'SPARQL endpoint', format: 'API', url: 'https://api.example.ch/lindas/query', linkStatus: 'ok', lastChecked: checked }
    ],
    relations: [],
    qualityScore: 320,
    source: 'manual',
    views: 7640,
    downloads: 0
  },
  {
    id: 'api-i14y',
    type: 'dataservice',
    title: 'I14Y Public API: retrieve code lists and concepts',
    description: 'Retrieves code lists, nomenclatures and metadata from the interoperability catalogue so that business applications always work with the current version.',
    publisherId: 'fso',
    themeIds: ['administration'],
    keywords: ['code list', 'nomenclature', 'interoperability', 'REST', 'I14Y'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    spatial: 'Switzerland',
    periodicity: 'irregular',
    issued: '2022-04-01',
    modified: '2026-09-25',
    contactPoint: { name: 'FSO, Interoperability Office', email: 'i14y@bfs.example.ch' },
    publicationStatus: 'published',
    endpointUrl: 'https://api.example.ch/i14y/v1',
    apiType: 'REST',
    documentationUrl: 'https://i14y-ch.github.io/handbook/de/metadaten_abrufen/api/',
    distributions: [
      { id: 'd1', title: 'API endpoint', format: 'API', url: 'https://api.example.ch/i14y/v1', linkStatus: 'ok', lastChecked: checked }
    ],
    relations: [],
    qualityScore: 350,
    source: 'manual',
    views: 11230,
    downloads: 0
  },
  {
    id: 'api-ojp',
    type: 'dataservice',
    title: 'Open Journey Planner (OJP): public transport connections',
    description: 'Connection queries, departures and stop search for all public transport in Switzerland.',
    publisherId: 'fot',
    themeIds: ['mobility'],
    keywords: ['timetable', 'connection', 'public transport', 'OJP', 'routing'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_by',
    accessNote: 'API key required (free registration).',
    spatial: 'Switzerland',
    periodicity: 'realtime',
    issued: '2020-12-13',
    modified: '2026-05-06',
    contactPoint: { name: 'opentransportdata.swiss office', email: 'opendata@bav.example.ch' },
    publicationStatus: 'published',
    endpointUrl: 'https://api.example.ch/ojp/v2',
    apiType: 'OJP',
    documentationUrl: 'https://docs.example.ch/ojp',
    distributions: [
      { id: 'd1', title: 'API endpoint', format: 'API', url: 'https://api.example.ch/ojp/v2', linkStatus: 'ok', lastChecked: checked }
    ],
    relations: [],
    qualityScore: 290,
    source: 'harvested',
    harvestSourceId: 'hs-opentransportdata',
    views: 13560,
    downloads: 0
  },
  {
    id: 'api-mcp',
    type: 'dataservice',
    title: 'MCP server for AI systems (beta)',
    description: 'Lets AI assistants search the catalogue and retrieve metadata and code lists.',
    publisherId: 'fso',
    themeIds: ['administration'],
    keywords: ['AI', 'MCP', 'agent', 'metadata'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    spatial: 'Switzerland',
    periodicity: 'irregular',
    issued: '2026-04-14',
    modified: '2026-09-29',
    contactPoint: { name: 'FSO, Interoperability Office', email: 'i14y@bfs.example.ch' },
    publicationStatus: 'published',
    endpointUrl: 'https://api.example.ch/mcp',
    apiType: 'MCP',
    distributions: [
      { id: 'd1', title: 'MCP endpoint', format: 'API', url: 'https://api.example.ch/mcp', linkStatus: 'ok', lastChecked: checked }
    ],
    relations: [
      { type: 'related', targetId: 'api-i14y' }
    ],
    qualityScore: 160,
    source: 'manual',
    views: 2140,
    downloads: 0
  },

  // ---------------------------------------------------------------------------------------------
  // Concepts (code lists, nomenclatures, data structures, mappings)
  // ---------------------------------------------------------------------------------------------
  {
    id: 'cl-municipality-numbers',
    type: 'concept',
    conceptKind: 'codelist',
    title: 'Official list of Swiss municipalities (FSO municipality number)',
    description: 'Binding list of all political municipalities with their FSO municipality number, district and canton. Updated continuously when municipalities merge.',
    publisherId: 'fso',
    themeIds: ['administration', 'statistical-basis', 'geography'],
    keywords: ['municipality', 'municipality number', 'FSO number', 'list of municipalities', 'reference data'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    spatial: 'Switzerland',
    periodicity: 'irregular',
    issued: '2013-01-01',
    modified: '2026-07-01',
    contactPoint: { name: 'FSO, Spatial Divisions', email: 'gemeindeverzeichnis@bfs.example.ch' },
    publicationStatus: 'published',
    registrationStatus: 'preferred-standard',
    version: '2026-07-01',
    versionHistory: [
      { version: '2026-07-01', date: '2026-07-01', change: 'major', note: 'Two municipalities merged; their numbers were removed and one new number added. Applications must update the list.' },
      { version: '2026-01-01', date: '2026-01-01', change: 'minor', note: 'One new municipality after a split. Existing numbers are unchanged.' },
      { version: '2025-07-01', date: '2025-07-01', change: 'patch', note: 'Corrected the Italian name of one municipality.' }
    ],
    codeCount: 2110,
    codeSample: [
      { code: '230', label: 'Winterthur' },
      { code: '261', label: 'Zürich' },
      { code: '351', label: 'Bern' },
      { code: '371', label: 'Biel/Bienne' },
      { code: '5586', label: 'Lausanne' },
      { code: '6621', label: 'Genève' }
    ],
    distributions: [
      { id: 'd1', title: 'List of municipalities', format: 'CSV', url: 'https://data.example.ch/bfs/gemeinden.csv', size: '0.3 MB', linkStatus: 'ok', lastChecked: checked },
      { id: 'd2', title: 'List of municipalities', format: 'XML', url: 'https://data.example.ch/bfs/gemeinden.xml', size: '0.9 MB', linkStatus: 'ok', lastChecked: checked },
      { id: 'd3', title: 'List of municipalities (linked data)', format: 'RDF', url: 'https://data.example.ch/bfs/gemeinden.ttl', size: '1.4 MB', linkStatus: 'ok', lastChecked: checked }
    ],
    relations: [
      { type: 'usesConcept', targetId: 'cl-cantons' },
      { type: 'servedBy', targetId: 'api-i14y' },
      { type: 'servedBy', targetId: 'api-lindas' }
    ],
    qualityScore: 380,
    source: 'manual',
    views: 33450,
    downloads: 17890
  },
  {
    id: 'cl-cantons',
    type: 'concept',
    conceptKind: 'codelist',
    title: 'Cantons of Switzerland (canton abbreviations)',
    description: 'List of the 26 cantons with abbreviation, number and names in the national languages.',
    publisherId: 'fso',
    themeIds: ['administration', 'statistical-basis'],
    keywords: ['canton', 'canton abbreviation', 'reference data'],
    languages: ['de', 'fr', 'it', 'en', 'rm'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    spatial: 'Switzerland',
    periodicity: 'irregular',
    issued: '2013-01-01',
    modified: '2024-01-01',
    contactPoint: { name: 'FSO, Spatial Divisions', email: 'gemeindeverzeichnis@bfs.example.ch' },
    publicationStatus: 'published',
    registrationStatus: 'standard',
    version: '1.0',
    codeCount: 26,
    codeSample: [
      { code: 'ZH', label: 'Zürich' },
      { code: 'BE', label: 'Bern' },
      { code: 'LU', label: 'Luzern' },
      { code: 'FR', label: 'Fribourg / Freiburg' },
      { code: 'TI', label: 'Ticino' },
      { code: 'GE', label: 'Genève' }
    ],
    distributions: [
      { id: 'd1', title: 'Cantons', format: 'CSV', url: 'https://data.example.ch/bfs/kantone.csv', size: '2 KB', linkStatus: 'ok', lastChecked: checked }
    ],
    relations: [
      { type: 'servedBy', targetId: 'api-i14y' }
    ],
    qualityScore: 360,
    source: 'manual',
    views: 12870,
    downloads: 6540
  },
  {
    id: 'map-municipality-changes',
    type: 'concept',
    conceptKind: 'mapping',
    title: 'Municipality changes: old to new municipality numbers',
    description: 'Maps previous municipality numbers to the new ones after mergers, splits and name changes. Needed to compare older data with the current set of municipalities.',
    publisherId: 'fso',
    themeIds: ['administration', 'statistical-basis'],
    keywords: ['municipal merger', 'change', 'municipality number', 'time series', 'mapping'],
    languages: ['de', 'fr', 'it'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    spatial: 'Switzerland',
    temporal: { start: '1960-01-01' },
    periodicity: 'irregular',
    issued: '2015-01-01',
    modified: '2026-07-01',
    contactPoint: { name: 'FSO, Spatial Divisions', email: 'gemeindeverzeichnis@bfs.example.ch' },
    publicationStatus: 'published',
    registrationStatus: 'standard',
    version: '2026-07-01',
    codeCount: 3480,
    mappingSample: [
      { from: { code: '9001', label: 'Altwil (example)' }, to: { code: '9010', label: 'Seetal-Neuwil (example)' }, validFrom: '2026-07-01', reason: 'Merger' },
      { from: { code: '9002', label: 'Neuwil (example)' }, to: { code: '9010', label: 'Seetal-Neuwil (example)' }, validFrom: '2026-07-01', reason: 'Merger' },
      { from: { code: '9005', label: 'Oberbach (example)' }, to: { code: '9005', label: 'Oberbach am See (example)' }, validFrom: '2026-01-01', reason: 'Rename' },
      { from: { code: '9007', label: 'Grossmatt (example)' }, to: { code: '9008', label: 'Grossmatt-Ost (example)' }, validFrom: '2026-01-01', reason: 'Split' },
      { from: { code: '9007', label: 'Grossmatt (example)' }, to: { code: '9009', label: 'Grossmatt-West (example)' }, validFrom: '2026-01-01', reason: 'Split' }
    ],
    distributions: [
      { id: 'd1', title: 'Changes since 1960', format: 'CSV', url: 'https://data.example.ch/bfs/gemeindemutationen.csv', size: '0.5 MB', linkStatus: 'ok', lastChecked: checked }
    ],
    relations: [
      { type: 'usesConcept', targetId: 'cl-municipality-numbers' },
      { type: 'servedBy', targetId: 'api-i14y' }
    ],
    qualityScore: 300,
    source: 'manual',
    views: 5410,
    downloads: 2980
  },
  {
    id: 'nom-noga-2008',
    type: 'concept',
    conceptKind: 'nomenclature',
    title: 'NOGA 2008: General Classification of Economic Activities',
    description: 'Classifies enterprises and workplaces by economic activity in five levels, from sections down to types.',
    publisherId: 'fso',
    themeIds: ['national-economy', 'statistical-basis'],
    keywords: ['NOGA', 'economic activity', 'industry', 'classification', 'nomenclature'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    spatial: 'Switzerland',
    periodicity: 'irregular',
    issued: '2008-01-01',
    modified: '2023-05-01',
    contactPoint: { name: 'FSO, Classifications', email: 'klassifikationen@bfs.example.ch' },
    publicationStatus: 'published',
    registrationStatus: 'standard',
    version: '2008',
    codeCount: 794,
    codeSample: [
      { code: 'A', label: 'Agriculture, forestry and fishing' },
      { code: 'C', label: 'Manufacturing' },
      { code: 'F', label: 'Construction' },
      { code: 'J', label: 'Information and communication' },
      { code: 'Q', label: 'Human health and social work activities' }
    ],
    distributions: [
      { id: 'd1', title: 'NOGA 2008 (all levels)', format: 'XLSX', url: 'https://data.example.ch/bfs/noga-2008.xlsx', size: '0.7 MB', linkStatus: 'ok', lastChecked: checked },
      { id: 'd2', title: 'NOGA 2008', format: 'CSV', url: 'https://data.example.ch/bfs/noga-2008.csv', size: '0.4 MB', linkStatus: 'ok', lastChecked: checked }
    ],
    relations: [
      { type: 'servedBy', targetId: 'api-i14y' }
    ],
    qualityScore: 335,
    source: 'manual',
    views: 9870,
    downloads: 5430
  },
  {
    id: 'nom-ch-isco-19',
    type: 'concept',
    conceptKind: 'nomenclature',
    title: 'CH-ISCO-19: Swiss Classification of Occupations',
    description: 'Uniform classification of occupations in Switzerland, aligned with the international classification ISCO-08. Replaces the Swiss Standard Classification of Occupations SBN 2000.',
    publisherId: 'fso',
    themeIds: ['work', 'statistical-basis'],
    keywords: ['occupation', 'classification of occupations', 'ISCO', 'classification'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    spatial: 'Switzerland',
    periodicity: 'irregular',
    issued: '2020-01-01',
    modified: '2025-06-01',
    contactPoint: { name: 'FSO, Classifications', email: 'klassifikationen@bfs.example.ch' },
    publicationStatus: 'published',
    registrationStatus: 'preferred-standard',
    version: '2019',
    versionHistory: [
      { version: '2019', date: '2020-01-01', change: 'major', note: 'New nomenclature based on ISCO-08. Replaces SBN 2000; use the mapping to convert older data.' }
    ],
    codeCount: 1950,
    codeSample: [
      { code: '2211', label: 'Generalist medical practitioners' },
      { code: '2221', label: 'Nursing professionals' },
      { code: '2512', label: 'Software developers' },
      { code: '7411', label: 'Building and related electricians' }
    ],
    distributions: [
      { id: 'd1', title: 'CH-ISCO-19', format: 'XLSX', url: 'https://data.example.ch/bfs/ch-isco-19.xlsx', size: '1.1 MB', linkStatus: 'ok', lastChecked: checked }
    ],
    relations: [
      { type: 'replaces', targetId: 'nom-sbn-2000' },
      { type: 'servedBy', targetId: 'api-i14y' }
    ],
    qualityScore: 320,
    source: 'manual',
    views: 7650,
    downloads: 3210
  },
  {
    id: 'nom-sbn-2000',
    type: 'concept',
    conceptKind: 'nomenclature',
    title: 'SBN 2000: Swiss Standard Classification of Occupations (superseded)',
    description: 'Former classification of occupations in Switzerland. Use only for older time series.',
    publisherId: 'fso',
    themeIds: ['work', 'statistical-basis'],
    keywords: ['occupation', 'classification of occupations', 'SBN'],
    languages: ['de', 'fr', 'it'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    spatial: 'Switzerland',
    periodicity: 'irregular',
    issued: '2000-01-01',
    modified: '2020-01-01',
    contactPoint: { name: 'FSO, Classifications', email: 'klassifikationen@bfs.example.ch' },
    publicationStatus: 'published',
    registrationStatus: 'superseded',
    version: '2000',
    codeCount: 1620,
    distributions: [
      { id: 'd1', title: 'SBN 2000', format: 'XLSX', url: 'https://data.example.ch/bfs/sbn-2000.xlsx', size: '0.9 MB', linkStatus: 'broken', lastChecked: checked }
    ],
    relations: [],
    qualityScore: 150,
    source: 'manual',
    views: 1230,
    downloads: 310
  },
  {
    id: 'cl-civil-status',
    type: 'concept',
    conceptKind: 'codelist',
    title: 'Civil status (according to eCH-0011)',
    description: 'Codes for a person’s civil status as used in population registers and registration procedures.',
    publisherId: 'fso',
    themeIds: ['population', 'administration'],
    keywords: ['civil status', 'eCH-0011', 'personal data', 'code list'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    spatial: 'Switzerland',
    periodicity: 'irregular',
    issued: '2016-01-01',
    modified: '2022-07-01',
    contactPoint: { name: 'FSO, Interoperability Office', email: 'i14y@bfs.example.ch' },
    publicationStatus: 'published',
    registrationStatus: 'standard',
    version: '8.1',
    codeCount: 8,
    codeSample: [
      { code: '1', label: 'single' },
      { code: '2', label: 'married' },
      { code: '3', label: 'widowed' },
      { code: '4', label: 'divorced' },
      { code: '5', label: 'unmarried' },
      { code: '6', label: 'in a registered partnership' },
      { code: '7', label: 'dissolved partnership' },
      { code: '9', label: 'unknown' }
    ],
    distributions: [
      { id: 'd1', title: 'Civil status', format: 'CSV', url: 'https://data.example.ch/bfs/zivilstand.csv', size: '1 KB', linkStatus: 'ok', lastChecked: checked }
    ],
    relations: [
      { type: 'servedBy', targetId: 'api-i14y' }
    ],
    qualityScore: 310,
    source: 'manual',
    views: 4320,
    downloads: 1870
  },
  {
    id: 'dstruct-charging-station',
    type: 'concept',
    conceptKind: 'datastructure',
    title: 'Charging station data structure: minimum content for location and availability',
    description: 'Defines which information operators of charging stations must supply and in which format, so that the data of all operators can be used in the same way.',
    publisherId: 'sfoe',
    themeIds: ['energy', 'mobility'],
    keywords: ['data structure', 'charging station', 'data model', 'electric mobility'],
    languages: ['de', 'fr'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    spatial: 'Switzerland',
    periodicity: 'irregular',
    issued: '2021-01-15',
    modified: '2025-02-10',
    contactPoint: { name: 'SFOE, Electric Mobility Unit', email: 'emobilitaet@bfe.example.ch' },
    publicationStatus: 'published',
    registrationStatus: 'qualified',
    version: '1.2.0',
    versionHistory: [
      { version: '1.2.0', date: '2025-02-10', change: 'minor', note: 'New optional field "payment_methods". Existing data stays valid.' },
      { version: '1.1.1', date: '2023-09-04', change: 'patch', note: 'Corrected the description of "power_kw".' },
      { version: '1.1.0', date: '2022-05-02', change: 'minor', note: 'New field "municipality_number" linked to the official list of municipalities.' },
      { version: '1.0.0', date: '2021-01-15', change: 'major', note: 'First version.' }
    ],
    structure: [
      { name: 'station_id', label: 'Station identifier', dataType: 'Identifier', required: true, description: 'Unique identifier of the charging station, assigned by the operator.' },
      { name: 'operator', label: 'Operator', dataType: 'Text', required: true, description: 'Company that operates the charging station.' },
      { name: 'municipality_number', label: 'Municipality', dataType: 'Code', required: true, description: 'FSO municipality number of the location.', conceptId: 'cl-municipality-numbers' },
      { name: 'location', label: 'Location', dataType: 'Geometry', required: true, description: 'Point coordinates (WGS 84).' },
      { name: 'plug_type', label: 'Plug type', dataType: 'Code', required: true, description: 'Type of connector, e.g. CCS or Type 2.' },
      { name: 'power_kw', label: 'Maximum power', dataType: 'Decimal', required: true, description: 'Maximum charging power in kilowatts.' },
      { name: 'availability', label: 'Availability', dataType: 'Code', required: false, description: 'Current status: available, occupied or out of service.' },
      { name: 'last_update', label: 'Last update', dataType: 'Date and time', required: false, description: 'Time of the last status report of the operator.' },
      { name: 'payment_methods', label: 'Payment methods', dataType: 'Text', required: false, description: 'Accepted ways of paying (since version 1.2.0).' }
    ],
    codeSample: [
      { code: 'station_id', label: 'Unique identifier of the charging station' },
      { code: 'operator', label: 'Operator' },
      { code: 'plug_type', label: 'Plug type' },
      { code: 'power_kw', label: 'Maximum power in kW' },
      { code: 'availability', label: 'Current status (available, occupied, out of service)' }
    ],
    distributions: [
      { id: 'd1', title: 'Schema (JSON Schema)', format: 'JSON', url: 'https://data.example.ch/bfe/ladestation-schema.json', size: '8 KB', linkStatus: 'ok', lastChecked: checked },
      { id: 'd2', title: 'Description', format: 'PDF', url: 'https://data.example.ch/bfe/ladestation-schema.pdf', size: '0.4 MB', linkStatus: 'ok', lastChecked: checked, contentPreview: { kind: 'document', title: 'Charging station data structure – description', pages: 8, outline: ['Purpose', 'Attributes and data types', 'Code lists used', 'Examples', 'Versions'], excerpt: ['Charging station data structure', 'Fictional sample text: this structure defines the minimum content operators publish about every public charging station, so that apps and maps can combine data from all operators.', 'Every attribute refers to a common data element on I14Y.'] } }
    ],
    relations: [
      { type: 'usesConcept', targetId: 'cl-municipality-numbers' }
    ],
    qualityScore: 275,
    source: 'manual',
    views: 2870,
    downloads: 940
  },

  // Data models and mapping tables (team review, 9 December 2026: "add mapping tables and models to see how it looks
  // when all resources are documented"). Fictional entries; the eCH standards they refer to are real.
  {
    id: 'dmodel-postal-address',
    type: 'concept',
    conceptKind: 'datastructure',
    title: 'Postal address (based on eCH-0010)',
    description: 'Reusable data model for Swiss postal addresses of persons and organisations: street, house number, postcode, locality and country. Datasets and interfaces that contain addresses can follow it instead of defining their own fields.',
    publisherId: 'fso',
    themeIds: ['administration', 'statistical-basis'],
    keywords: ['data model', 'address', 'eCH-0010', 'postcode', 'interoperability'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    spatial: 'Switzerland',
    periodicity: 'irregular',
    issued: '2019-03-01',
    modified: '2026-05-12',
    contactPoint: { name: 'FSO, Interoperability Service (I14Y)', email: 'i14y@bfs.example.ch' },
    publicationStatus: 'published',
    registrationStatus: 'standard',
    version: '8.0.0',
    versionHistory: [
      { version: '8.0.0', date: '2026-05-12', change: 'major', note: 'Follows version 8 of eCH-0010. The address line "c/o" is now a field of its own.' },
      { version: '7.1.0', date: '2023-02-20', change: 'minor', note: 'New optional field "dwelling_number".' },
      { version: '7.0.0', date: '2019-03-01', change: 'major', note: 'First version on the platform.' }
    ],
    structure: [
      { name: 'care_of', label: 'Care of (c/o)', dataType: 'Text', required: false, description: 'Name of the person or organisation at whose address the addressee lives.' },
      { name: 'street', label: 'Street', dataType: 'Text', required: true, description: 'Name of the street or square.' },
      { name: 'house_number', label: 'House number', dataType: 'Text', required: false, description: 'Number of the building, with an addition such as "a" if there is one.' },
      { name: 'dwelling_number', label: 'Dwelling number', dataType: 'Text', required: false, description: 'Number of the dwelling within the building.' },
      { name: 'postcode', label: 'Postcode', dataType: 'Code', required: true, description: 'Four-digit Swiss postcode, or the postcode of the foreign country.' },
      { name: 'locality', label: 'Locality', dataType: 'Text', required: true, description: 'Postal name of the locality.' },
      { name: 'municipality_number', label: 'Municipality', dataType: 'Code', required: false, description: 'FSO municipality number, if the address is in Switzerland.', conceptId: 'cl-municipality-numbers' },
      { name: 'country', label: 'Country', dataType: 'Code', required: true, description: 'Country as a two-letter ISO code.' }
    ],
    distributions: [
      { id: 'd1', title: 'Data model (SHACL)', format: 'RDF', url: 'https://data.example.ch/i14y/postal-address.ttl', size: '12 KB', linkStatus: 'ok', lastChecked: checked },
      { id: 'd2', title: 'Data model (JSON Schema)', format: 'JSON', url: 'https://data.example.ch/i14y/postal-address.json', size: '6 KB', linkStatus: 'ok', lastChecked: checked }
    ],
    relations: [
      { type: 'usesConcept', targetId: 'cl-municipality-numbers' }
    ],
    qualityScore: 320,
    source: 'manual',
    views: 3910,
    downloads: 1520
  },
  {
    id: 'dmodel-enterprise-identification',
    type: 'concept',
    conceptKind: 'datastructure',
    title: 'Enterprise identification (based on eCH-0108)',
    description: 'Reusable data model that identifies an enterprise in the same way everywhere: enterprise identification number (UID), name, legal form, economic activity and seat. Used by registers and statistics that exchange data about enterprises.',
    publisherId: 'fso',
    themeIds: ['national-economy', 'statistical-basis'],
    keywords: ['data model', 'enterprise', 'UID', 'eCH-0108', 'legal form', 'once-only'],
    languages: ['de', 'fr', 'it'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    spatial: 'Switzerland',
    periodicity: 'irregular',
    issued: '2018-06-01',
    modified: '2025-11-03',
    contactPoint: { name: 'FSO, Business Register', email: 'uid@bfs.example.ch' },
    publicationStatus: 'published',
    registrationStatus: 'qualified',
    version: '3.2.0',
    versionHistory: [
      { version: '3.2.0', date: '2025-11-03', change: 'minor', note: 'The economic activity refers to NOGA 2008 as a common data element.' },
      { version: '3.0.0', date: '2018-06-01', change: 'major', note: 'First version on the platform.' }
    ],
    structure: [
      { name: 'uid', label: 'Enterprise identification number (UID)', dataType: 'Identifier', required: true, description: 'UID in the form CHE-123.456.789.' },
      { name: 'name', label: 'Name', dataType: 'Text', required: true, description: 'Name of the enterprise as entered in the UID register.' },
      { name: 'legal_form', label: 'Legal form', dataType: 'Code', required: true, description: 'Legal form, e.g. 0106 = limited company (AG).' },
      { name: 'noga_code', label: 'Economic activity', dataType: 'Code', required: false, description: 'Main economic activity according to NOGA 2008.', conceptId: 'nom-noga-2008' },
      { name: 'seat_municipality', label: 'Seat', dataType: 'Code', required: true, description: 'FSO municipality number of the seat.', conceptId: 'cl-municipality-numbers' },
      { name: 'status', label: 'Status', dataType: 'Code', required: true, description: 'Active, being deleted or deleted.' },
      { name: 'valid_from', label: 'Valid from', dataType: 'Date', required: false, description: 'Date from which the information applies.' }
    ],
    distributions: [
      { id: 'd1', title: 'Data model (SHACL)', format: 'RDF', url: 'https://data.example.ch/i14y/enterprise-identification.ttl', size: '10 KB', linkStatus: 'ok', lastChecked: checked }
    ],
    relations: [
      { type: 'usesConcept', targetId: 'nom-noga-2008' },
      { type: 'usesConcept', targetId: 'cl-municipality-numbers' }
    ],
    qualityScore: 290,
    source: 'manual',
    views: 2240,
    downloads: 610
  },
  {
    id: 'dmodel-school-location',
    type: 'concept',
    conceptKind: 'datastructure',
    title: 'School location (cantonal data model)',
    description: 'Data model for the locations of public schools in the Canton of Bern: school, level, languages of instruction and position. The cantonal school datasets follow it, so that maps and statistics can combine them.',
    publisherId: 'canton-be-education',
    themeIds: ['education'],
    keywords: ['data model', 'school', 'location', 'Canton of Bern'],
    languages: ['de', 'fr'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_by',
    spatial: 'Canton of Bern',
    periodicity: 'irregular',
    issued: '2024-08-01',
    modified: '2026-03-18',
    contactPoint: { name: 'Canton of Bern, Education and Culture', email: 'geodaten.bkd@be.example.ch' },
    publicationStatus: 'published',
    registrationStatus: 'recorded',
    version: '1.1.0',
    versionHistory: [
      { version: '1.1.0', date: '2026-03-18', change: 'minor', note: 'New optional field "language_of_instruction" for bilingual schools.' },
      { version: '1.0.0', date: '2024-08-01', change: 'major', note: 'First version.' }
    ],
    structure: [
      { name: 'school_id', label: 'School identifier', dataType: 'Identifier', required: true, description: 'Identifier of the school in the cantonal school register.' },
      { name: 'name', label: 'Name of the school', dataType: 'Text', required: true },
      { name: 'level', label: 'School level', dataType: 'Code', required: true, description: 'Kindergarten, primary school, lower secondary school or upper secondary school.' },
      { name: 'language_of_instruction', label: 'Language of instruction', dataType: 'Code', required: false, description: 'German, French or both.' },
      { name: 'municipality_number', label: 'Municipality', dataType: 'Code', required: true, description: 'FSO municipality number.', conceptId: 'cl-municipality-numbers' },
      { name: 'location', label: 'Location', dataType: 'Geometry', required: true, description: 'Point coordinates (LV95).' }
    ],
    distributions: [
      { id: 'd1', title: 'Data model (INTERLIS)', format: 'XML', url: 'https://data.example.ch/be/schulstandorte.ili', size: '4 KB', linkStatus: 'ok', lastChecked: checked }
    ],
    relations: [
      { type: 'usesConcept', targetId: 'cl-municipality-numbers' }
    ],
    qualityScore: 230,
    source: 'manual',
    views: 640,
    downloads: 120
  },
  {
    id: 'map-occupations-sbn-isco',
    type: 'concept',
    conceptKind: 'mapping',
    title: 'Occupations: SBN 2000 to CH-ISCO-19',
    description: 'Maps every occupation of the superseded Swiss Standard Classification of Occupations (SBN 2000) to the matching group of CH-ISCO-19, so that older surveys can be compared with current ones.',
    publisherId: 'fso',
    themeIds: ['work', 'statistical-basis'],
    keywords: ['occupation', 'SBN 2000', 'CH-ISCO-19', 'classification', 'mapping'],
    languages: ['de', 'fr', 'it'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    spatial: 'Switzerland',
    periodicity: 'irregular',
    issued: '2020-01-01',
    modified: '2024-06-14',
    contactPoint: { name: 'FSO, Classifications', email: 'klassifikationen@bfs.example.ch' },
    publicationStatus: 'published',
    registrationStatus: 'standard',
    version: '2.0',
    codeCount: 2120,
    mappingSample: [
      { from: { code: '41101', label: 'Primary school teachers (example)' }, to: { code: '2341', label: 'Primary school teachers' }, reason: 'One to one' },
      { from: { code: '86101', label: 'Nurses (example)' }, to: { code: '2221', label: 'Nursing professionals' }, reason: 'One to one' },
      { from: { code: '86101', label: 'Nurses (example)' }, to: { code: '3221', label: 'Nursing associate professionals' }, reason: 'Split' },
      { from: { code: '33201', label: 'Carpenters (example)' }, to: { code: '7115', label: 'Carpenters and joiners' }, reason: 'Merger' }
    ],
    distributions: [
      { id: 'd1', title: 'Mapping SBN 2000 – CH-ISCO-19', format: 'CSV', url: 'https://data.example.ch/bfs/sbn2000-chisco19.csv', size: '0.2 MB', linkStatus: 'ok', lastChecked: checked }
    ],
    relations: [
      { type: 'usesConcept', targetId: 'nom-sbn-2000' },
      { type: 'usesConcept', targetId: 'nom-ch-isco-19' }
    ],
    qualityScore: 285,
    source: 'manual',
    views: 1830,
    downloads: 970
  },
  {
    id: 'map-canton-abbreviation-number',
    type: 'concept',
    conceptKind: 'mapping',
    title: 'Cantons: abbreviation to FSO canton number',
    description: 'Maps the two-letter canton abbreviations (ZH, BE …) to the FSO canton numbers (1–26). Needed when one dataset uses abbreviations and another one numbers.',
    publisherId: 'fso',
    themeIds: ['administration', 'statistical-basis'],
    keywords: ['canton', 'abbreviation', 'canton number', 'mapping'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_open',
    spatial: 'Switzerland',
    periodicity: 'irregular',
    issued: '2017-01-01',
    modified: '2025-01-08',
    contactPoint: { name: 'FSO, Spatial Divisions', email: 'gemeindeverzeichnis@bfs.example.ch' },
    publicationStatus: 'published',
    registrationStatus: 'standard',
    version: '1.0',
    codeCount: 26,
    mappingSample: [
      { from: { code: 'ZH', label: 'Zürich' }, to: { code: '1', label: 'Zürich' } },
      { from: { code: 'BE', label: 'Bern' }, to: { code: '2', label: 'Bern' } },
      { from: { code: 'LU', label: 'Luzern' }, to: { code: '3', label: 'Luzern' } },
      { from: { code: 'UR', label: 'Uri' }, to: { code: '4', label: 'Uri' } },
      { from: { code: 'JU', label: 'Jura' }, to: { code: '26', label: 'Jura' } }
    ],
    distributions: [
      { id: 'd1', title: 'Canton abbreviations and numbers', format: 'CSV', url: 'https://data.example.ch/bfs/kantone-kuerzel-nummer.csv', size: '1 KB', linkStatus: 'ok', lastChecked: checked }
    ],
    relations: [
      { type: 'usesConcept', targetId: 'cl-cantons' }
    ],
    qualityScore: 310,
    source: 'manual',
    views: 2650,
    downloads: 1410
  },
  {
    id: 'map-noga-nace',
    type: 'concept',
    conceptKind: 'mapping',
    title: 'Economic activities: NOGA 2008 to NACE Rev. 2',
    description: 'Maps the Swiss NOGA 2008 classes to the European classification NACE Rev. 2, for comparisons with the statistics of the European Union.',
    publisherId: 'fso',
    themeIds: ['national-economy', 'statistical-basis'],
    keywords: ['NOGA', 'NACE', 'economic activity', 'Europe', 'mapping'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: true,
    license: 'terms_by',
    spatial: 'Switzerland',
    periodicity: 'irregular',
    issued: '2008-01-01',
    modified: '2024-02-27',
    contactPoint: { name: 'FSO, Classifications', email: 'klassifikationen@bfs.example.ch' },
    publicationStatus: 'published',
    registrationStatus: 'qualified',
    version: '2008.2',
    codeCount: 794,
    mappingSample: [
      { from: { code: '011100', label: 'Growing of cereals (example)' }, to: { code: '01.11', label: 'Growing of cereals' } },
      { from: { code: '620100', label: 'Computer programming (example)' }, to: { code: '62.01', label: 'Computer programming activities' } },
      { from: { code: '841100', label: 'General public administration (example)' }, to: { code: '84.11', label: 'General public administration activities' } }
    ],
    distributions: [
      { id: 'd1', title: 'Mapping NOGA 2008 – NACE Rev. 2', format: 'XLSX', url: 'https://data.example.ch/bfs/noga2008-nace2.xlsx', size: '0.1 MB', linkStatus: 'ok', lastChecked: checked }
    ],
    relations: [
      { type: 'usesConcept', targetId: 'nom-noga-2008' }
    ],
    qualityScore: 260,
    source: 'manual',
    views: 1290,
    downloads: 540
  },

  // ---------------------------------------------------------------------------------------------
  // Public services
  // ---------------------------------------------------------------------------------------------
  {
    id: 'ps-report-a-move',
    type: 'publicservice',
    title: 'Report a move online (eUmzugCH)',
    description: 'Report moving out, moving in or moving within the municipality online, without going to the residents’ office.',
    publisherId: 'city-zurich',
    themeIds: ['administration', 'population'],
    keywords: ['moving', 'residents’ office', 'registration', 'online counter'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: false,
    license: 'none',
    spatial: 'City of Zurich',
    periodicity: 'irregular',
    issued: '2019-01-01',
    modified: '2026-02-01',
    contactPoint: { name: 'City of Zurich, Registration Office', email: 'personenmeldeamt@stadt-zuerich.example.ch' },
    publicationStatus: 'published',
    serviceUrl: 'https://service.example.ch/eumzug',
    // Channels of the service (fictional, team workshop November 2026: each channel has a sub-page)
    channels: [
      { id: 'online', kind: 'online', title: 'eUmzugCH', description: 'Report the move online with your new address and the date. You need your AHV number and a rental agreement.', url: 'https://service.example.ch/eumzug', fee: 'Free', processingTime: 'Immediately', languages: ['de', 'fr', 'it', 'en'] },
      { id: 'counter', kind: 'counter', title: 'Residents’ office of the City of Zurich', description: 'Report the move in person. Bring an identity document and the rental agreement.', location: 'Residents’ office, district offices of the City of Zurich', openingHours: 'Monday to Friday, 8:00–16:30', fee: 'Free', processingTime: 'Immediately', languages: ['de', 'en'] }
    ],
    distributions: [],
    relations: [
      { type: 'usesConcept', targetId: 'cl-municipality-numbers' },
      { type: 'related', targetId: 'ds-residents-register-notifications' }
    ],
    qualityScore: 220,
    source: 'manual',
    views: 3210,
    downloads: 0
  },
  {
    id: 'ps-start-a-company',
    type: 'publicservice',
    title: 'Start a company and register it in the commercial register (EasyGov)',
    description: 'Start a business online and register at the same time with the commercial register, OASI, VAT and accident insurance.',
    publisherId: 'seco',
    themeIds: ['national-economy', 'administration'],
    keywords: ['company formation', 'commercial register', 'SME', 'online counter'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: false,
    license: 'none',
    spatial: 'Switzerland',
    periodicity: 'irregular',
    issued: '2017-11-01',
    modified: '2026-05-12',
    contactPoint: { name: 'SECO, EasyGov', email: 'easygov@seco.example.ch' },
    publicationStatus: 'published',
    serviceUrl: 'https://service.example.ch/easygov',
    channels: [
      { id: 'online', kind: 'online', title: 'EasyGov.swiss', description: 'Found the company and register it with the commercial register, OASI, VAT and accident insurance in one go.', url: 'https://service.example.ch/easygov', fee: 'Fees of the commercial register apply', processingTime: 'A few working days', languages: ['de', 'fr', 'it', 'en'] },
      { id: 'post', kind: 'post', title: 'Cantonal commercial register office', description: 'Send the signed registration form and the documents by post to the commercial register office of your canton.', location: 'Commercial register office of the canton of the registered office', fee: 'Fees of the commercial register apply', processingTime: 'About two weeks', languages: ['de', 'fr', 'it'] }
    ],
    distributions: [],
    relations: [
      { type: 'related', targetId: 'ds-zefix' },
      { type: 'usesConcept', targetId: 'nom-noga-2008' }
    ],
    qualityScore: 240,
    source: 'manual',
    views: 4870,
    downloads: 0
  },
  {
    id: 'ps-building-application',
    type: 'publicservice',
    title: 'Submit a building application electronically (eBau)',
    description: 'Submit building applications in the canton of Bern electronically, upload documents and track the status of the procedure.',
    publisherId: 'canton-be',
    themeIds: ['construction', 'administration'],
    keywords: ['building application', 'building permit', 'eBau', 'online counter'],
    languages: ['de', 'fr'],
    // Fictional translations of the publisher (bilingual canton, FR-29)
    translations: {
      de: { title: 'Baugesuch elektronisch einreichen (eBau)', description: 'Baugesuche im Kanton Bern elektronisch einreichen, Unterlagen hochladen und den Stand des Verfahrens verfolgen.' },
      fr: { title: 'Déposer une demande de permis de construire en ligne (eBau)', description: 'Déposer les demandes de permis de construire du canton de Berne en ligne, téléverser les documents et suivre l’état de la procédure.' }
    },
    accessRights: 'public',
    isOpenData: false,
    license: 'none',
    spatial: 'Canton of Bern',
    periodicity: 'irregular',
    issued: '2020-01-01',
    modified: '2026-03-30',
    contactPoint: { name: 'Canton of Bern, Office for Municipalities and Spatial Planning', email: 'ebau@be.example.ch' },
    publicationStatus: 'published',
    serviceUrl: 'https://service.example.ch/ebau',
    channels: [
      { id: 'online', kind: 'online', title: 'eBau Canton of Bern', description: 'Submit the building application, upload plans and documents and follow the procedure online.', url: 'https://service.example.ch/ebau', fee: 'Fees depend on the project', processingTime: 'Depends on the procedure', languages: ['de', 'fr'] },
      { id: 'phone', kind: 'phone', title: 'eBau support', description: 'Questions about using eBau are answered by the support of the Directorate for Public Works.', location: 'Directorate for Public Works and Transport of the Canton of Bern', openingHours: 'Monday to Friday, 8:00–12:00 and 13:30–16:30', fee: 'Free', languages: ['de', 'fr'] }
    ],
    distributions: [],
    relations: [
      { type: 'related', targetId: 'ds-rbd' }
    ],
    qualityScore: 210,
    source: 'manual',
    views: 2980,
    downloads: 0
  },
  {
    id: 'ps-criminal-record-extract',
    type: 'publicservice',
    title: 'Order an extract from the criminal record online',
    description: 'Order a private extract from the criminal record online, e.g. for a job application or renting a flat.',
    publisherId: 'foj',
    themeIds: ['crime', 'administration'],
    keywords: ['criminal record', 'extract', 'order', 'online counter'],
    languages: ['de', 'fr', 'it', 'en'],
    accessRights: 'public',
    isOpenData: false,
    license: 'none',
    spatial: 'Switzerland',
    periodicity: 'irregular',
    issued: '2016-01-01',
    modified: '2026-01-20',
    contactPoint: { name: 'Federal Office of Justice, Criminal Records', email: 'strafregister@bj.example.ch' },
    publicationStatus: 'published',
    serviceUrl: 'https://service.example.ch/strafregister',
    channels: [
      { id: 'online', kind: 'online', title: 'Order online', description: 'Order the extract online and pay by card. The extract is sent by post to your address.', url: 'https://service.example.ch/strafregister', fee: 'Fee per extract', processingTime: 'About 3 working days', languages: ['de', 'fr', 'it'] },
      { id: 'counter', kind: 'counter', title: 'Post office counter', description: 'Order the extract at a post office counter with an identity document.', location: 'Post offices in Switzerland', openingHours: 'Opening hours of the post office', fee: 'Fee per extract', processingTime: 'About 5 working days', languages: ['de', 'fr', 'it'] }
    ],
    distributions: [],
    relations: [],
    qualityScore: 230,
    source: 'manual',
    views: 6120,
    downloads: 0
  }
]
