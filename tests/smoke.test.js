import { describe, expect, it, vi } from 'vitest'
import { loadEntities, mergeMessages, useDataPackage } from '@museumwnf/viewer-core'
import {
  checkOfferedLanguages, checkRoutes, checkSectionMeta, checkTextsRendered, mountSite,
} from '@museumwnf/viewer-core/testing'
import { catalogues as sharedTexts } from '@museumwnf/viewer-i18n/travels'
import ownTexts from '../locales/en.json'
import config from '../src/dataset.config.js'

// The same two layers main.js assembles, in the same order: the shared bundle
// first, this website's own file last. Mounting without them would prove
// nothing about the chrome — every text would render as its own name.
const messages = mergeMessages(sharedTexts, { en: ownTexts })

// A listed theme, its first trail and that trail's first itinerary, from this website's package.
async function aTrail() {
  const [collections] = await loadEntities(['collections'])
  const theme = useDataPackage().manifest.travels.themes[0]
  const trail = collections.find((c) => c.id === theme.trail_ids[0])
  const itinerary = collections.find((c) => c.id === trail.child_ids[0])
  return { theme, trail, itinerary }
}

// The pages are this repository's (src/), tested in tests/pages/ against a
// fixture package; this test proves they render against this website's own
// package, each on an application mounted on that page's address — as a
// visitor arrives from a link.
describe('website smoke test', () => {
  it('mounts the home page in legacy’s shell, with its country and theme selects', async () => {
    const { app, host } = await mountSite(config, messages)
    expect(host.querySelector('.vc-home')).toBeNull()
    expect(host.querySelector('.mwnf-travels-header')).not.toBeNull()
    await vi.waitFor(() => expect(host.querySelectorAll('.mwnf-travels-home__select').length).toBeGreaterThan(0), { timeout: 20000 })
    expect(host.querySelectorAll('.mwnf-travels-home__select option').length).toBeGreaterThan(2)
    app.unmount()
  }, 60000)

  it('lists a theme’s trails', async () => {
    const { theme } = await aTrail()
    const { app, host } = await mountSite(config, messages, `#/trails?theme=${encodeURIComponent(theme.slug)}`)
    await vi.waitFor(() => expect(host.querySelector('.mwnf-travels-trails__row')).not.toBeNull(), { timeout: 20000 })
    app.unmount()
  }, 60000)

  it('draws a trail’s page, its itineraries first', async () => {
    const { trail } = await aTrail()
    const { app, host } = await mountSite(config, messages, `#/trail/${encodeURIComponent(trail.id)}`)
    await vi.waitFor(() => expect(host.querySelector('.mwnf-travels-itinerary-row')).not.toBeNull(), { timeout: 20000 })
    app.unmount()
  }, 60000)

  it('draws an itinerary’s page', async () => {
    const { itinerary } = await aTrail()
    const { app, host } = await mountSite(config, messages, `#/itinerary/${encodeURIComponent(itinerary.id)}`)
    await vi.waitFor(() => expect(host.querySelector('.mwnf-travels-content__prose')).not.toBeNull(), { timeout: 20000 })
    app.unmount()
  }, 60000)

  // ADR 009: a trail is named by its reference, and a virtual visit opens it
  // with the visit's language as the address's first segment.
  it('names a trail by its reference, a visit by its language', async () => {
    const { trail, theme } = await aTrail()
    const page = await mountSite(config, messages, `#/trail/${trail.id}`)
    await vi.waitFor(() => expect(page.router.currentRoute.value.params.id).toMatch(new RegExp(`-${trail.id.slice(0, 8)}$`)), { timeout: 20000 })
    page.app.unmount()

    const { app, host } = await mountSite(config, messages, `#/trails?theme=${encodeURIComponent(theme.slug)}`)
    await vi.waitFor(() => expect(host.querySelector('.mwnf-travels-trails__visit a')).not.toBeNull(), { timeout: 20000 })
    expect(host.querySelector('.mwnf-travels-trails__visit a').getAttribute('href')).toMatch(/^#\/[a-z]{2}\/trail\/[a-z0-9-]+-[0-9a-f]{8}$/)
    app.unmount()
  }, 60000)

  it('declares every route by name, and leaves the catch-all to the router', () => {
    expect(checkRoutes(config, { names: ['home', 'trails', 'trail', 'itinerary'] })).toEqual([])
  })

  it('declares the entities every route reads', () => {
    for (const route of config.extraViews) {
      expect(Array.isArray(route.meta?.entities), route.name).toBe(true)
    }
  })

  it('declares the section every route belongs to', () => {
    expect(checkSectionMeta(config)).toEqual([])
  })

  it('publishes no generic entity pages', () => {
    expect(config.features.entities).toEqual([])
  })

  // Legacy drew a trail's page in the trail's language: the site offers the
  // languages the package declares, where the trails carry them.
  it('offers the languages the package declares, where the trails carry them', () => {
    expect(checkOfferedLanguages(config, { entity: 'collections' })).toEqual([])
    expect(config.languages.length).toBeGreaterThan(0)
    const switcher = config.navigation.languages
    expect(switcher.map((l) => l.code)).toEqual(config.languages)
    expect(switcher.every((l) => Boolean(l.label))).toBe(true)
  })

  // The chrome is two layers, and either one failing is silent: a missing
  // entry renders as its own name rather than as an error.
  it('renders the shared texts', async () => {
    const { app, host } = await mountSite(config, messages)
    await vi.waitFor(() => expect(host.querySelector('.mwnf-travels-home')).not.toBeNull(), { timeout: 20000 })
    expect(checkTextsRendered(host, { namespaces: ['trails', 'travels', 'core', 'layout'] })).toEqual([])
    app.unmount()
  }, 60000)
})
