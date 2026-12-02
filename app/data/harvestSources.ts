// Harvesting sources (catalogues that are imported automatically). Fictional states and figures.
import type { HarvestSource } from '~/types/catalog'

export const harvestSources: HarvestSource[] = [
  { id: 'hs-canton-be', organizationId: 'canton-be', name: 'Canton of Bern data catalogue', type: 'DCAT-AP CH (RDF)', url: 'https://data.example.ch/be/catalog.rdf', schedule: 'Daily, 02:00', lastRun: '2026-10-20T02:00:00', status: 'ok', itemCount: 412 },
  { id: 'hs-city-zurich', organizationId: 'city-zurich-statistics', name: 'City of Zurich open data', type: 'CKAN', url: 'https://data.stadt-zuerich.ch', schedule: 'Daily, 03:00', lastRun: '2026-10-20T03:00:00', status: 'warning', itemCount: 870, message: '3 datasets without terms of use were skipped.' },
  { id: 'hs-canton-zh', organizationId: 'canton-zh', name: 'Canton of Zurich data catalogue', type: 'DCAT-AP CH (RDF)', url: 'https://www.zh.ch/de/politik-staat/statistik-daten/datenkatalog.html', schedule: 'Daily, 04:00', lastRun: '2026-10-20T04:00:00', status: 'ok', itemCount: 610 },
  { id: 'hs-geocat', organizationId: 'swisstopo', name: 'geocat.ch', type: 'CSW (geocat.ch)', url: 'https://www.geocat.ch', schedule: 'Weekly, Sunday', lastRun: '2026-10-18T22:00:00', status: 'ok', itemCount: 1240 },
  { id: 'hs-opentransportdata', organizationId: 'fot', name: 'opentransportdata.swiss', type: 'DCAT-AP CH (RDF)', url: 'https://opentransportdata.swiss', schedule: 'Daily, 05:00', lastRun: '2026-10-20T05:00:00', status: 'error', itemCount: 54, message: 'Source is not responding (timeout after 60 s). Last successful import on 17.10.2026.' }
]
