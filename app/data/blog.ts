// Blog posts: news, background and announcements from the platform team.
// Fictional demo data, see context/DOMAIN.md. The blog is part of the platform in the gap analysis
// ("Zusätzlich werden Features hinzugebaut, wie Showcases, Blog, Kommentare, Handbuch").
import type { BlogPost } from '~/types/catalog'

export const blogPosts: BlogPost[] = [
  {
    id: 'blog-metadata-swiss-2028',
    title: 'One catalogue for opendata.swiss and I14Y',
    summary: 'Why the two platforms are being merged, what changes for data providers and what stays the same for data users.',
    paragraphs: [
      'The Federal Statistical Office is merging opendata.swiss and I14Y into metadata.swiss. The goal is one catalogue in which open data, internal holdings, APIs, code lists and public services are described together.',
      'For data users little changes at first: the familiar datasets stay available, and opendata.swiss remains the entry point for open data. It becomes a filtered view of the same catalogue.',
      'For data providers the change is bigger. Metadata is recorded once and can be published as open data with a single switch. Harvesting from your own catalogue stays the standard way.',
      'The migration runs in stages until 2028. Permalinks and the existing APIs remain valid during a transition period; changes are announced early on this blog.'
    ],
    authorName: 'Jim',
    published: '2026-11-04',
    themeIds: ['administration'],
    itemIds: [],
    status: 'published',
    readingMinutes: 4
  },
  {
    id: 'blog-link-check',
    title: 'Why half of the download links did not work',
    summary: 'The metadata quality assessment showed a weak point: broken links. What we changed and how you can help.',
    paragraphs: [
      'In the 2025 metadata quality assessment, accessibility was the weakest dimension. Less than half of the download addresses in the catalogue worked when they were checked.',
      'metadata.swiss now checks every download link automatically every day. The result is shown on the detail page with the date of the last check, and the responsible office is informed when a link breaks.',
      'If you maintain data, please check the link status of your entries regularly. A broken link is visible to everyone and is one of the most common reasons why users give up.',
      'The quality dashboard shows broken links per organisation, so that support can be targeted where it is needed most.'
    ],
    authorName: 'Jim',
    published: '2026-10-21',
    themeIds: ['administration', 'statistical-basis'],
    itemIds: ['ds-traffic-counts', 'ds-statpop'],
    status: 'published',
    readingMinutes: 3
  },
  {
    id: 'blog-code-lists',
    title: 'Code lists as a shared foundation',
    summary: 'How the municipality numbers and the occupation classifications make data from different offices comparable.',
    paragraphs: [
      'Many datasets can only be combined because they use the same code lists. The official list of Swiss municipalities is used by 15 entries in the catalogue, from population statistics to crime statistics.',
      'When municipalities merge, the numbers change. The mapping table "Municipality changes" keeps older time series comparable: it maps every former municipality number to the current one.',
      'For classifications such as NOGA or CH-ISCO-19 the registration status shows how established a list is. "Preferred standard" means that public administration should use this list in preference to others.',
      'If you build an application, retrieve code lists through the API instead of copying them. That way you always work with the current version.'
    ],
    authorName: 'Denise',
    published: '2026-09-30',
    themeIds: ['statistical-basis', 'administration'],
    itemIds: ['cl-municipality-numbers', 'map-municipality-changes', 'nom-ch-isco-19'],
    status: 'published',
    readingMinutes: 5
  },
  {
    id: 'blog-showcases',
    title: 'Showcases: what others built with the data',
    summary: 'A charging map, a voting dashboard and a data story about rents – three examples from the community.',
    paragraphs: [
      'Showcases show what the data can be used for. They are applications, visualisations, blog posts or studies that use catalogue entries.',
      'The charging map shows the current availability of charging stations for electric cars. The voting dashboard follows the results of federal votes at municipal level during the evening.',
      'Anyone can submit a showcase. The editorial team reviews it before publication and helps with the description.',
      'On every detail page you can see which showcases use the data – a good starting point if you are looking for inspiration.'
    ],
    authorName: 'Christina',
    published: '2026-09-12',
    themeIds: ['mobility', 'politics'],
    itemIds: ['ds-charging-stations', 'ds-popular-votes-real-time'],
    status: 'published',
    readingMinutes: 3
  },
  {
    id: 'blog-harvesting',
    title: 'Harvesting instead of double entry',
    summary: 'How cantonal portals deliver their metadata automatically, and what to do when an import fails.',
    paragraphs: [
      'Double entry is the biggest pain point for data providers. Anyone who maintains metadata in their own catalogue does not want to enter it again.',
      'Harvesting solves this: metadata.swiss imports the records from your catalogue on a schedule. Changes are made in your system and appear here after the next import.',
      'The harvester page shows the schedule, the last run and an understandable error message. If an import fails, the entries that were imported earlier stay visible.',
      'Harvesting is set up together with the platform team. It supports DCAT-AP CH (RDF), CKAN, OpenDataSoft and CSW (geocat.ch).'
    ],
    authorName: 'Denise',
    published: '2026-08-26',
    themeIds: ['administration'],
    itemIds: [],
    status: 'published',
    readingMinutes: 4
  },
  {
    id: 'blog-draft-accessibility',
    title: 'Accessibility: what we still have to do',
    summary: 'Draft. An honest look at keyboard operation, focus states and screen-reader labels.',
    paragraphs: [
      'This post is still being written. It will describe the accessibility gaps found in the first test round and what we changed.'
    ],
    authorName: 'Jim',
    published: '2026-11-12',
    themeIds: ['administration'],
    itemIds: [],
    status: 'draft',
    readingMinutes: 2
  }
]
