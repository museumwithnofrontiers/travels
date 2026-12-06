// Legacy travels.museumwnf.org's Exhibition Trails addresses, from this site's
// own fixed list (src/legacyPaths.js; inventory-app pass 8, N8), not from
// viewer-core's shared table: a country's or a theme's trails
// (travel_et_trail.php?cid=<code> / ?tid=<project>), a trail
// (travel_et_trailDetail.php?id=<project>;<country>;<number>;<language>) and
// an itinerary (travel_et_itenary.php?id=<project>;<country>;<roman
// number>;<language>;<trail>), each with the tab (`fl`) the new page has. The
// rest of the host (the tours, the booking form) has no new page.
import { LEGACY_PATHS } from './legacyPaths.js'

const TRAIL_TABS = ['desc', 'its', 'cur']
const ITINERARY_TABS = ['des', 'vl']

function query(url, tabs, language) {
  const tab = (url.searchParams.get('fl') ?? '').toLowerCase()
  const lang = /^[a-z]{2}$/i.test(language ?? '') ? language.toLowerCase() : null
  const kept = [tabs.includes(tab) ? `tab=${tab}` : null, lang ? `lang=${lang}` : null].filter(Boolean)
  return kept.length ? `?${kept.join('&')}` : ''
}

/** The route a legacy address (a URL on the legacy host) names, or null. */
export function legacyRoute(href, paths = LEGACY_PATHS) {
  let url
  try {
    url = new URL(href)
  } catch {
    return null
  }
  const script = url.pathname.toLowerCase()
  if (script === '/' || script === '/index.php' || script === '/travel_et_home.php') return '/'
  if (script === '/travel_et_trail.php') {
    const country = paths.countries[(url.searchParams.get('cid') ?? '').toLowerCase()]
    if (country) return `/trails?country=${country}`
    const theme = paths.themes[(url.searchParams.get('tid') ?? '').toLowerCase()]
    return theme ? `/trails?theme=${theme}` : null
  }
  const id = (url.searchParams.get('id') ?? '').split(';').map((part) => part.trim().toLowerCase())
  if (script === '/travel_et_traildetail.php') {
    const [project, country, number, language] = id
    const trail = paths.trails[`${project};${country};${number}`]
    return trail ? `/trail/${trail}${query(url, TRAIL_TABS, language)}` : null
  }
  if (script === '/travel_et_itenary.php') {
    const [project, country, number, language, trailNumber] = id
    const itinerary = paths.itineraries[`${project};${country};${trailNumber};${number}`]
    return itinerary ? `/itinerary/${itinerary}${query(url, ITINERARY_TABS, language)}` : null
  }
  return null
}

/**
 * Once the legacy host points at this site, an old link reaches the build's
 * 404 page (vite.config.js `notFoundPage`), which is the site: before the
 * router starts, the address becomes `<base>#<route>`. An address that names
 * nothing goes to the not-found page. Does nothing without `legacyHost`, on
 * the site's home, or when the address already has a route. Returns the
 * address it moved to, or null.
 */
export function openOldAddress({ legacyHost, origin } = {}, win = typeof window === 'undefined' ? undefined : window) {
  if (!legacyHost || !win?.location || !win.history?.replaceState) return null
  const { pathname, search, hash } = win.location
  if (hash && hash !== '#' && hash !== '#/') return null
  let base = '/'
  try {
    base = new URL(origin).pathname.replace(/\/?$/, '/')
  } catch {
    // No origin: the site is served at the root.
  }
  if (!pathname.startsWith(base)) return null
  const rest = `/${pathname.slice(base.length)}`
  if (rest === '/' || rest === '/index.html' || rest === '/404.html') return null
  const route = legacyRoute(`https://${legacyHost}${rest}${search}`) ?? rest
  const target = `${base}#${route}`
  win.history.replaceState(win.history.state, '', target)
  return target
}
