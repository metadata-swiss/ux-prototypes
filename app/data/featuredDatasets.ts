// "Selected open datasets" on the home page (team workshop, November 2026: "Selected (open) datasets").
// An editorial choice of the platform team, not a ranking: open datasets that show the breadth of the catalogue
// (Confederation and cantons, several themes) and are a good start for the open data community.
// Only published open datasets are shown (checked by `npm run validate:data` and in useCatalog()).
// Phase 2 (admin frontend): the platform administration chooses them; until then this file is the selection.
// The teasers are fictional editorial texts about fictional mock entries.

export interface FeaturedDataset {
  itemId: string
  /** One sentence on why the dataset is worth a look, written for data users */
  teaser: string
}

export const featuredDatasets: FeaturedDataset[] = [
  {
    itemId: 'ds-popular-votes-real-time',
    teaser: 'Results of every federal vote by canton and municipality, updated live on voting Sundays.'
  },
  {
    itemId: 'ds-charging-stations',
    teaser: 'Where electric cars can charge right now – locations and live availability across Switzerland.'
  },
  {
    itemId: 'ds-aare-temperature',
    teaser: 'Is the Aare warm enough for a swim? Water temperature and level in Bern, every ten minutes.'
  },
  {
    itemId: 'ds-public-transport-timetable',
    teaser: 'The complete timetable of Swiss public transport in GTFS, ready for route planners and apps.'
  },
  {
    itemId: 'ds-weather-stations',
    teaser: 'Temperature, rain, wind and sunshine every ten minutes from all automatic MeteoSwiss stations.'
  },
  {
    itemId: 'ds-statpop',
    teaser: 'How many people live in each municipality, by age and sex – the basis of many other statistics.'
  }
]
