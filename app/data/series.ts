// Dataset series (dcat:inSeries): datasets published over time under a common title.
// Fictional demo data, see context/DOMAIN.md.
import type { DatasetSeries } from '~/types/catalog'

export const series: DatasetSeries[] = [
  {
    id: 'series-crime',
    title: 'Crime and criminal justice',
    description: 'Police crime statistics, convictions and prison figures. New editions are published every year; the oldest datasets of the series go back to 1984.',
    publisherId: 'fso',
    themeIds: ['crime'],
    periodicity: 'yearly',
    since: '1984'
  },
  {
    id: 'series-population',
    title: 'Population statistics',
    description: 'Resident population, migration and households, published yearly.',
    publisherId: 'fso',
    themeIds: ['population'],
    periodicity: 'yearly',
    since: '2010'
  },
  {
    id: 'series-energy-prices',
    title: 'Energy prices',
    description: 'Wholesale and end-consumer prices for electricity, gas and heating oil.',
    publisherId: 'sfoe',
    themeIds: ['energy'],
    periodicity: 'monthly',
    since: '2018'
  },
  {
    id: 'series-traffic-counts',
    title: 'Automatic traffic counts',
    description: 'Hourly counts of the automatic counting stations on motorways and main roads.',
    publisherId: 'fedro',
    themeIds: ['mobility'],
    periodicity: 'monthly',
    since: '2003'
  }
]
