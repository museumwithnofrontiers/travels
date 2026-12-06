import { describe, expect, it } from 'vitest'
import { legacyRoute, openOldAddress } from '../src/legacyAddresses.js'
import { LEGACY_PATHS } from '../src/legacyPaths.js'

const host = 'https://travels.museumwnf.org'
const trail = LEGACY_PATHS.trails['iam;it;1']
const itinerary = LEGACY_PATHS.itineraries['iam;it;1;viii']

// inventory-app pass 8, N8: the site's own list, not viewer-core's shared table.
describe("legacy travels.museumwnf.org's addresses", () => {
  it("opens a theme's trails by the theme's slug, a country's by its id", () => {
    expect(legacyRoute(`${host}/travel_et_trail.php?tid=IAM`)).toBe('/trails?theme=islamic-art-in-the-mediterranean')
    expect(legacyRoute(`${host}/travel_et_trail.php?cid=pa`)).toBe('/trails?country=pse')
    // A theme the site does not list has no page.
    expect(legacyRoute(`${host}/travel_et_trail.php?tid=GPA`)).toBeNull()
  })

  it('opens a trail and an itinerary with their tab and language', () => {
    expect(trail).toBeTruthy()
    expect(itinerary).toBeTruthy()
    expect(legacyRoute(`${host}/travel_et_trailDetail.php?id=IAM;it;1;fr;y&fl=its`)).toBe(`/trail/${trail}?tab=its&lang=fr`)
    expect(legacyRoute(`${host}/travel_et_itenary.php?id=IAM;it;VIII;en;1&fl=vl`)).toBe(`/itinerary/${itinerary}?tab=vl&lang=en`)
    expect(legacyRoute(`${host}/travel_et_home.php`)).toBe('/')
    expect(legacyRoute(`${host}/how_to_book.php`)).toBeNull()
  })

  it('lists every trail and itinerary of the package', () => {
    expect(Object.keys(LEGACY_PATHS.trails)).toHaveLength(12)
    expect(Object.keys(LEGACY_PATHS.itineraries)).toHaveLength(109)
  })

  it('moves an old address to its route before the router starts, only with the legacy host', () => {
    const win = (pathname, search = '') => {
      const state = { location: { pathname, search, hash: '' }, history: { state: null, replaceState: (s, t, url) => { state.moved = url } } }
      return state
    }
    const site = { legacyHost: 'travels.museumwnf.org', origin: 'https://museumwithnofrontiers.github.io/travels' }
    const w = win('/travels/travel_et_trail.php', '?tid=IAM')
    expect(openOldAddress(site, w)).toBe('/travels/#/trails?theme=islamic-art-in-the-mediterranean')
    expect(openOldAddress({ origin: site.origin }, win('/travels/travel_et_trail.php', '?tid=IAM'))).toBeNull()
    expect(openOldAddress(site, win('/travels/'))).toBeNull()
  })
})
