// Simple synonym groups for the prototype search (FR-13). Single words, lower case, singular form.
// German/Swiss terms are included on purpose because Swiss users often type them (e.g. "PLZ", "Velo").
// A search word matches every word of its group.
export const synonymGroups: string[][] = [
  ['postcode', 'zip', 'plz', 'postal'],
  ['municipality', 'commune', 'gemeinde'],
  ['canton', 'kanton'],
  ['company', 'business', 'enterprise', 'firm'],
  ['population', 'resident', 'inhabitant'],
  ['car', 'vehicle'],
  ['charging', 'charge', 'ladestation'],
  ['api', 'interface', 'webservice'],
  ['occupation', 'job', 'profession', 'beruf'],
  ['timetable', 'schedule', 'fahrplan'],
  ['weather', 'meteo', 'climate'],
  ['vote', 'voting', 'abstimmung'],
  ['bicycle', 'bike', 'velo', 'cycling', 'cyclist'],
  ['unemployment', 'jobless']
]

/** Words that are ignored in search queries because they appear everywhere or carry no meaning */
export const stopWords = ['a', 'an', 'and', 'by', 'data', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'with']
