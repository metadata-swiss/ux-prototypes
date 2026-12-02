// GET /api/3/action/<action> – the old CKAN API of opendata.swiss during its transition period (FR-23, OA-9).
// Only package_show is answered, with the minimum a script needs to find the entry again. Every answer carries the
// standard headers Deprecation and Sunset (RFC 8594) and a link to the new entry, so that developers notice the
// change without breaking their scripts. Other actions answer with an explanation instead of a bare 404.
// Works with the database only (not in the static build).
import { apiTransition, legacyDatasetNames, opendataIdFor } from '../../../../app/data/legacyAddresses'
import { openDatabase } from '../../../utils/database'
import { getItem } from '../../../utils/search'

export default defineEventHandler((event) => {
  const action = getRouterParam(event, 'action')
  const origin = getRequestURL(event).origin
  setResponseHeaders(event, {
    Deprecation: 'true',
    Sunset: new Date(`${apiTransition.ckan.until}T23:59:59Z`).toUTCString(),
    Link: `<${origin}/handbook/hb-migration>; rel="deprecation"`
  })

  if (action !== 'package_show') {
    setResponseStatus(event, 410)
    return {
      success: false,
      error: {
        message: `The action “${action}” of the old opendata.swiss API is no longer available. Use the search API of metadata.swiss. See ${origin}/handbook/hb-migration.`
      }
    }
  }

  const name = String(getQuery(event).id ?? '').toLowerCase()
  const db = openDatabase()
  if (!db) {
    setResponseStatus(event, 503)
    return { success: false, error: { message: 'The catalogue database is not built.' } }
  }
  try {
    const candidates = [legacyDatasetNames[name], opendataIdFor(name)].filter((id): id is string => Boolean(id))
    const item = candidates.map(id => getItem(db, id)).find(Boolean)
    if (!item) {
      setResponseStatus(event, 404)
      return { success: false, error: { message: `Not found: no entry for the old name “${name}”.` } }
    }
    const url = `${origin}/catalogue/${item.id}`
    setResponseHeader(event, 'Link', `<${url}>; rel="successor-version", <${origin}/handbook/hb-migration>; rel="deprecation"`)
    return {
      help: `${origin}/handbook/hb-migration`,
      success: true,
      result: {
        name,
        title: item.title,
        notes: item.description,
        url,
        metadata_swiss_id: item.id,
        deprecation_notice: `This API is available until ${apiTransition.ckan.until}. The entry now lives at ${url}.`
      }
    }
  } finally {
    db.close()
  }
})
