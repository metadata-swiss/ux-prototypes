// Showcases: applications, visualisations and stories built with catalogue data (opendata.swiss).
// Fictional demo data, see context/DOMAIN.md – except "Weg der Vielfalt", a real showcase of opendata.swiss
// (record weg-der-vielfalt-stadt-sg, texts translated from the record; views, favourites and comments are fictional).
// Its picture is the one of the record; the demo video is a screen recording of the real StoryMap (team review E21).
import type { Showcase } from '~/types/catalog'

export const showcases: Showcase[] = [
  {
    id: 'sc-weg-der-vielfalt',
    title: 'Weg der Vielfalt',
    subtitle: 'A digital city walk to 86 places in St. Gallen that tell of diversity, discrimination and commitment.',
    url: 'https://wegdervielfalt.ch',
    contentType: 'visualisation',
    itemIds: ['odsn-weg-der-vielfalt-stadt-st-gallen'],
    themeIds: ['population', 'culture', 'education'],
    keywords: ['history', 'society', 'City of St. Gallen', 'city walk', 'map'],
    authorName: 'City of St. Gallen',
    authorType: 'organisation',
    organizationId: 'city-st-gallen',
    published: '2025-07-10',
    status: 'published',
    views: 847,
    favourites: 63,
    featured: true,
    image: {
      src: '/showcases/weg-der-vielfalt.jpg',
      alt: 'Title picture of the showcase “Weg der Vielfalt” of the City of St. Gallen'
    },
    gallery: [
      {
        src: '/showcases/weg-der-vielfalt-map.jpg',
        alt: 'Interactive map of St. Gallen with numbered places and a list of the places next to it',
        caption: 'The interactive map with the 86 places and their stories.'
      }
    ],
    video: {
      src: '/showcases/weg-der-vielfalt-demo.webm',
      type: 'video/webm',
      poster: '/showcases/weg-der-vielfalt-video-poster.jpg',
      caption: 'Screen recording of the StoryMap: title page, map and the story of one place (no sound).'
    },
    description: [
      'The “Weg der Vielfalt” (path of diversity) leads to 86 places in St. Gallen that bear witness to justice and commitment, but also to discrimination and colonialism. It makes little-known places of remembrance visible and explains their history.',
      'The path is a participatory project: the city developed it over two years together with the population, associations and experts.'
    ],
    useCases: [
      {
        group: 'Education and culture',
        items: [
          { title: 'Educational visits', text: 'Schools and teachers use the path for lessons on history, democracy and human rights on site.' },
          { title: 'Cultural tourism', text: 'Visitors and residents explore the city on their own and discover places they did not know.' }
        ]
      },
      {
        group: 'Urban and sociological research',
        items: [
          { title: 'Analysis of urban memory', text: 'Researchers study how a city remembers – and which stories were missing so far.' },
          { title: 'Participatory studies', text: 'The project shows how a city can write its history together with the population.' }
        ]
      }
    ],
    technology: [
      'Interactive map (StoryMap) that works in a mobile browser and on a computer; on a smartphone it uses geolocation to show the nearest places.',
      'The data of the places (without pictures) is open data on the open data platform of the City of St. Gallen and on opendata.swiss.'
    ],
    topics: [
      'Migration and asylum',
      'Racism and anti-Semitism',
      'Colonialism',
      'Women’s history',
      'Queer history',
      'Memory of engagement',
      'Discrimination and social justice',
      'Solidarity and coexistence'
    ],
    access: [
      'Free and open access, no registration. The content is updated continuously.',
      'The texts were checked by external experts. The data may be reused under the licence CC BY 4.0 (name the source).'
    ],
    tips: [
      'Use a smartphone with geolocation switched on: the map then shows the places near you.',
      'Suggestions for new places can be sent to the city; an expert committee reviews them.'
    ],
    source: {
      label: 'Showcase on opendata.swiss',
      url: 'https://opendata.swiss/en/showcase/weg-der-vielfalt-stadt-sg'
    },
    comments: [
      { authorName: 'Christina', date: '2025-08-21', text: 'We walked part of the path with my daughter’s school class. The map worked well on the phones.', reply: 'Thank you! We are glad that schools use the path.' },
      { authorName: 'Hannes', date: '2025-09-30', text: 'Is the list of places also available as GeoJSON? I would like to combine it with other maps.' }
    ]
  },
  {
    id: 'sc-charging-map',
    title: 'Charging map for electric cars',
    subtitle: 'Where the next charging station is free – live on a map.',
    url: 'https://example.ch/showcases/charging-map',
    contentType: 'visualisation',
    itemIds: ['ds-charging-stations', 'api-charging-stations'],
    themeIds: ['mobility', 'energy'],
    keywords: ['charging station', 'electric mobility', 'map'],
    authorName: 'Example Charging Network Ltd',
    authorType: 'organisation',
    published: '2026-08-14',
    status: 'published',
    views: 4820,
    favourites: 312,
    featured: true,
    githubAccount: 'example-charging',
    description: [
      'The map shows every public charging station in Switzerland and whether it is free right now. Filters for plug type and power help drivers of electric cars find a suitable station along their route.',
      'Data and technology: the locations come from the dataset of the Swiss Federal Office of Energy, the live status from its API. The map refreshes every minute and runs in any browser.',
      'Terms of use: the data is open use; the map names the source in its footer.'
    ],
    comments: [
      { authorName: 'Jason', date: '2026-09-02', text: 'Very useful. Could you add a filter for stations that accept payment by card?', reply: 'Thanks! Payment methods are part of the next version of the data structure; we will add the filter then.' },
      { authorName: 'Christina', date: '2026-10-11', text: 'I use this every week on my way to Ticino.' }
    ]
  },
  {
    id: 'sc-vote-dashboard',
    title: 'Voting Sunday dashboard',
    subtitle: 'Results of federal votes at municipal level, updated during the evening.',
    url: 'https://example.ch/showcases/vote-dashboard',
    contentType: 'application',
    itemIds: ['ds-popular-votes-real-time'],
    themeIds: ['politics'],
    keywords: ['vote', 'results', 'municipality'],
    authorName: 'Hannes',
    authorType: 'private',
    published: '2026-09-27',
    status: 'published',
    views: 12450,
    favourites: 540,
    githubAccount: 'hannes-votes',
    description: [
      'On voting Sundays the dashboard shows the results of federal votes for every municipality as soon as they are published, on a map and as a table.',
      'Data and technology: the results are read from the real-time dataset of the Federal Statistical Office every few minutes. The code is open source.'
    ],
    comments: [
      { authorName: 'Christina', date: '2026-09-28', text: 'Is there an archive of earlier votes?', reply: 'Not yet – it is on my list for next year.' }
    ]
  },
  {
    id: 'sc-rent-story',
    title: 'What the rent does to the household budget',
    subtitle: 'A data story on housing costs and income in the cantons.',
    url: 'https://example.ch/showcases/rent-story',
    contentType: 'blog',
    itemIds: ['ds-statpop', 'ds-tax-burden'],
    themeIds: ['construction', 'population'],
    keywords: ['rent', 'housing', 'income'],
    authorName: 'Christina',
    authorType: 'private',
    published: '2026-06-02',
    status: 'published',
    views: 6310,
    favourites: 128,
    featured: true,
    description: [
      'The story compares rents with household incomes in the cantons and shows where housing takes the largest share of the budget.',
      'Data: population statistics and tax burden of the Federal Statistical Office and the Federal Tax Administration. All charts can be downloaded as images.'
    ]
  },
  {
    id: 'sc-aare-temperature',
    title: 'Aare temperature over the year',
    subtitle: 'Water temperature at the Bern measuring station, compared over ten years.',
    url: 'https://example.ch/showcases/aare-temperature',
    contentType: 'visualisation',
    itemIds: ['ds-aare-temperature'],
    themeIds: ['territory'],
    keywords: ['aare', 'water temperature', 'bern'],
    authorName: 'Canton of Bern',
    authorType: 'organisation',
    published: '2026-05-19',
    status: 'published',
    views: 2140,
    organizationId: 'canton-be',
    favourites: 64,
    description: [
      'The visualisation compares the water temperature of the Aare in Bern over ten years and marks the days when swimming in the Aare is popular.',
      'Data: water temperature and level of the Aare, measured by the Canton of Bern.'
    ]
  },
  {
    id: 'sc-bike-counts',
    title: 'Bicycle traffic in Zurich, analysed',
    subtitle: 'A study on how bicycle volumes changed between 2019 and 2025.',
    url: 'https://example.ch/showcases/bike-study',
    contentType: 'study',
    itemIds: ['ds-bicycle-counts-zurich'],
    themeIds: ['mobility'],
    keywords: ['bicycle', 'traffic', 'zurich'],
    authorName: 'City of Zurich',
    authorType: 'organisation',
    published: '2026-10-08',
    status: 'in-review',
    views: 0,
    organizationId: 'city-zurich',
    favourites: 0
  },
  {
    id: 'sc-air-quality-app',
    title: 'Clean air today',
    subtitle: 'A small app that tells you whether the air is good for a run.',
    url: 'https://example.ch/showcases/clean-air',
    contentType: 'application',
    itemIds: ['ds-air-quality', 'ds-weather-stations'],
    themeIds: ['territory', 'health'],
    keywords: ['air quality', 'sport', 'app'],
    authorName: 'Jason',
    authorType: 'private',
    githubAccount: 'jason-builds',
    published: '2026-07-21',
    status: 'published',
    views: 3390,
    favourites: 97,
    description: [
      'The app combines the latest measurements of the National Air Pollution Monitoring Network with the weather forecast and gives a simple recommendation for outdoor sport.',
      'Data and technology: measurement values and weather stations are loaded once per hour. The app is a progressive web app and works offline with the last values.'
    ]
  },
  {
    id: 'sc-postcode-lookup',
    title: 'Postcode and municipality finder',
    subtitle: 'Find the municipality and canton for any Swiss postcode.',
    url: 'https://example.ch/showcases/postcode-finder',
    contentType: 'application',
    itemIds: ['ds-localities-postcodes', 'cl-municipality-numbers'],
    themeIds: ['geography', 'administration'],
    keywords: ['postcode', 'municipality', 'lookup'],
    authorName: 'Federal Statistical Office',
    authorType: 'organisation',
    organizationId: 'fso',
    published: '2026-04-30',
    status: 'published',
    views: 8120,
    favourites: 210,
    description: [
      'A simple lookup that shows the municipality, its FSO number and the canton for a postcode, and links the corresponding entries of the catalogue.',
      'It demonstrates how the official directory of towns and the list of municipalities can be combined.'
    ]
  }
]
