// Questions and comments on catalogue entries (feedback channel). Fictional demo data.
import type { Question } from '~/types/catalog'

export const questions: Question[] = [
  {
    id: 'Q01',
    itemId: 'ds-traffic-counts',
    authorName: 'Hannes',
    date: '2026-10-14',
    text: 'The link for the monthly values leads to an error page. Is there a new address?',
    status: 'open'
  },
  {
    id: 'Q02',
    itemId: 'ds-charging-stations',
    authorName: 'Jason',
    date: '2026-09-02',
    text: 'How often is the availability updated? I sometimes see delays of several minutes.',
    answer: { authorId: 'U07', date: '2026-09-04', text: 'We take over the data every minute. Delays occur when an operator supplies its data late. You can find the time of the last report in the field “last_update”.' },
    status: 'answered'
  },
  {
    id: 'Q03',
    itemId: 'ds-health-insurance-premiums',
    authorName: 'S. Rüegg',
    date: '2026-09-25',
    text: 'Are the premiums stated with or without accident cover?',
    answer: { authorId: 'U09', date: '2026-09-26', text: 'Both variants are included. The column “Accident cover” shows which premium is meant.' },
    status: 'answered'
  },
  {
    id: 'Q04',
    itemId: 'ds-statpop',
    authorName: 'Christina',
    date: '2026-10-11',
    text: 'The Excel file cannot be downloaded. Does the CSV file have the same content?',
    status: 'open'
  },
  {
    id: 'Q05',
    itemId: 'cl-municipality-numbers',
    authorName: 'Christina',
    date: '2026-08-19',
    text: 'How do I deal with municipal mergers if my data still contains old municipality numbers?',
    answer: { authorId: 'U10', date: '2026-08-20', text: 'Use the mapping table “Municipality changes”. It maps every old municipality number to the current one.' },
    status: 'answered'
  },
  {
    id: 'Q06',
    itemId: 'ds-localities-postcodes',
    authorName: 'P. Ackermann',
    date: '2026-07-30',
    text: 'Is the directory also available with the coordinates of the locality centre?',
    answer: { authorId: 'U08', date: '2026-08-03', text: 'Yes, the GeoPackage also contains a centre point for each locality.' },
    status: 'answered'
  },
  {
    id: 'Q07',
    itemId: 'ds-aare-temperature',
    authorName: 'D. Müller',
    date: '2026-10-02',
    text: 'Could you also publish the water quality? That would be very useful for people swimming in the Aare.',
    status: 'open'
  },
  {
    id: 'Q08',
    itemId: 'api-zefix',
    authorName: 'Jason',
    date: '2026-06-21',
    text: 'Do I need to register for the API, and is there a limit on requests?',
    answer: { authorId: 'U11', date: '2026-06-24', text: 'Yes, free registration is required. The limits are described in the API documentation.' },
    status: 'answered'
  },
  // Q09 and Q10 belong to Christina (P5, account U05; decision E10) and appear under /account/feedback
  {
    id: 'Q09',
    itemId: 'ds-crime-statistics',
    authorName: 'Christina',
    date: '2026-10-21',
    text: 'Are the figures for 2025 already final, or can they still change?',
    answer: { authorId: 'U10', date: '2026-10-23', text: 'The figures for 2025 are final. Corrections are only made in the following edition and are marked in the notes.' },
    status: 'answered'
  },
  {
    id: 'Q10',
    itemId: 'ds-air-quality',
    authorName: 'Christina',
    date: '2026-11-10',
    text: 'Is there a version with hourly values instead of daily averages?',
    status: 'open'
  }
]
