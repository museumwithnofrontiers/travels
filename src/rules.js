// The Travels site's few constants. What legacy travels.museumwnf.org's
// Exhibition Trails decided — which trails it listed, which countries its menu
// named, a project's colours, an itinerary's number, its neighbours, its
// gallery, a trail's main locations and book link — the Travels package now
// says itself (inventory-app pass 1, travels-data-package.md, "the display
// stage"): the pages only show the package's fields.

/** The entities every Travels page reads: the collection tree alone (its texts carry the rest). */
export const TRAVEL_ENTITIES = ['collections']

export const TRAIL_TYPE = 'exhibition trail'
export const ITINERARY_TYPE = 'itinerary'
export const LOCATION_TYPE = 'location'

/** The trail pages' tabs (legacy's `fl`), in the order of its "See Also" menu. */
export const TRAIL_TABS = Object.freeze(['desc', 'its', 'cur'])
/** The itinerary pages' tabs. */
export const ITINERARY_TABS = Object.freeze(['des', 'vl'])

/** The records `ids` names, in its order, as `byId` holds them. */
export function pick(byId, ids) {
  return (ids ?? []).map((id) => byId.get(id)).filter(Boolean)
}

/**
 * The pictures of `rows` a page in `code` shows (M4): those of every language
 * (no `language`, as every picture of a package before M4) and those made for
 * `code`. A record with pictures made for other languages and none for `code`
 * falls back as a whole record: those made for `fallback` instead.
 */
export function inLanguage(rows, code, fallback) {
  const list = rows ?? []
  const shown = list.some((row) => row.language === code) ? code : fallback
  return list.filter((row) => !row.language || row.language === shown)
}
