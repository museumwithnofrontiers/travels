// What the Travels site's `dataset.config.js` declares, built once here:
// its routes and its whole configuration (inventory-app#2543).
import { sectionMeta, useDataPackage } from '@museumwnf/viewer-core'
import Home from './views/Home.vue'
import Itinerary from './views/Itinerary.vue'
import { TRAVEL_ENTITIES } from './rules.js'
import Shell from './SiteShell.vue'
import Trail from './views/Trail.vue'
import Trails from './views/Trails.vue'

// ADR 009: a trail and an itinerary are named by reference (their title's
// slug and short id); the page receives the full UUID.
const COLLECTION_REF = { id: { entity: 'collections', name: 'title' } }

const tabOf = (route) => (typeof route.query.tab === 'string' ? route.query.tab : undefined)

/**
 * The routes of the Travels site, legacy's Exhibition Trails pages under the
 * addresses the packages' links assume (`/trail/:id`,
 * travels-data-package.md): the home page (travel_et_home.php), a country's
 * or a theme's trails (`/trails?country=<id>` / `?theme=<slug>`,
 * travel_et_trail.php), a trail (`/trail/<ref>?tab=desc|its|cur`,
 * travel_et_trailDetail.php) and an itinerary (`/itinerary/<ref>?tab=des|vl`,
 * travel_et_itenary.php). `meta` is the site's `sectionMeta()`.
 */
export function travelsRoutes(meta = sectionMeta()) {
  return [
    { path: '/', name: 'home', component: Home, meta: meta('home', ...TRAVEL_ENTITIES) },
    { path: '/trails', name: 'trails', component: Trails, meta: meta('trails', ...TRAVEL_ENTITIES) },
    {
      path: '/trail/:id',
      name: 'trail',
      component: Trail,
      props: (route) => ({ id: String(route.params.id), tab: tabOf(route) }),
      meta: { ...meta('trail', ...TRAVEL_ENTITIES), refs: COLLECTION_REF },
    },
    {
      path: '/itinerary/:id',
      name: 'itinerary',
      component: Itinerary,
      props: (route) => ({ id: String(route.params.id), tab: tabOf(route) }),
      meta: { ...meta('itinerary', ...TRAVEL_ENTITIES), refs: COLLECTION_REF },
    },
  ]
}

/**
 * The Travels site's whole declaration. What is the site's own stays in the
 * site: its data package, its address and its name. `travels` may name the
 * Publications site's address (`books`) or the portal's (`portal`).
 * Which trails are listed, and where, the package says (its `travels`).
 *
 *   import { travelsConfig } from './routes.js'
 *   export default travelsConfig({ datasetPackage: '@museumwnf/travels-data',
 *     origin: 'https://museumwithnofrontiers.github.io/travels' })
 */
export function travelsConfig({ datasetPackage, origin, legacyHost, siteName, chrome = {}, travels = {} }) {
  const { manifest } = useDataPackage()
  // The languages the package declares for the site (`site.languages`, the
  // languages of the trails' texts), each with its label: nothing is worked
  // out here or in viewer-core.
  const declared = (manifest.site?.languages ?? []).filter((entry) => entry?.code)
  const languages = declared.map((entry) => entry.code)
  return {
    datasetPackage,
    siteName: manifest.site?.names?.en ?? siteName ?? datasetPackage,
    // The legacy host stays out of `site`: the site opens its old addresses
    // itself, from its own list (src/legacyAddresses.js, main.js), and
    // viewer-core's shared table is not used (pass 8, N8).
    site: { origin },
    oldAddresses: { origin, ...(legacyHost ? { legacyHost } : {}) },
    features: { entities: [] },
    languages,
    chrome,
    travels,
    shell: Shell,
    navigation: { languages: declared.map(({ code, label }) => ({ code, label: label || code })) },
    views: { home: Home },
    extraViews: travelsRoutes(sectionMeta()),
    legacyRoutes: [],
  }
}
