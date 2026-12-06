# Travels (MWNF Exhibition Trails)

Museum With No Frontiers' Exhibition Trails: the trails by country and by
theme, each with its itineraries, description and curators, and each
itinerary with its description and pictures. It replaces the Exhibition
Trails pages of legacy <https://travels.museumwnf.org>
(`travel_et_*.php`), page for page.

The site is its own product, on Explore's model: its pages, shell, menu and
footer are this repository's, on the data package `@museumwnf/travels-data`
(inventory-app `scripts/exporters/docs/travels-data-package.md`), with the
shared texts of viewer-i18n's `travels` bundle. It reads viewer-core and
viewer-layout's shared stylesheet, and nothing else of the platform.

| Where | What |
| --- | --- |
| `src/dataset.config.js` | the site's address |
| `src/routes.js` | its routes and whole declaration (`travelsConfig`) |
| `src/SiteShell.vue` | legacy's frame: the header, its menu, the rounded panel, and this site's footer under it |
| `src/views/` | the pages: home, a country's or theme's trails, a trail, an itinerary |
| `src/components/` | the page in the panel and its cream left column (`TravelsPage`), See Also, the breadcrumbs, a trail's band with its book |
| `src/composables/travels.js` | the records the pages read |
| `src/legacyAddresses.js`, `src/legacyPaths.js` | legacy travels.museumwnf.org's addresses and the pages they open, from the site's own list (regenerate with `node scripts/legacy-paths.mjs` after a data release that adds trails or itineraries); active once the legacy host points here |
| `src/rules.js` | legacy's rules: which trails show, galleries, neighbours |
| `src/styles/travels.css` | the pages' styles, in legacy's default colours and in the yellow of its Islamic Art trails |
| `theme/assets/legacy/` | legacy's frame pictures, byte for byte, with their sources and hashes (`SOURCES.json`, checked by `tests/assets.test.js`) |
| `tests/smoke.test.js` | the site against its published package |
| `tests/pages/` | the pages against a small fixture package (`vitest.pages.config.js`) |

Routes: `/`, `/trails` (`?country=` / `?theme=<slug>`), `/trail/<id>`
(`?tab=desc|its|cur`), `/itinerary/<id>` (`?tab=des|vl`).

## Development

Node tooling runs in Docker:

```
docker compose run --rm dev npm ci
docker compose run --rm dev npm test
docker compose up
```

Epic: museumwithnofrontiers/inventory-app#2515, story #2543.
