// The Travels package, read through viewer-core's data layer: the collection
// tree (trails, itineraries, locations), their texts in the languages a page
// shows, and the package's `travels` block (its themes, its countries, the
// Publications site's address, its root). Every list comes from the package, in its
// order: nothing is filtered, sorted or worked out here.
import { computed, watch } from 'vue'
import { byId, useDataPackage, useI18n } from '@museumwnf/viewer-core'
import { pick } from '../rules.js'

const TRANSLATED = ['collections']

export function useTravels({ languagesToLoad = () => [] } = {}) {
  const pkg = useDataPackage()
  const { locale } = useI18n()
  const collectionById = byId('collections')

  watch(
    () => [...new Set([locale.value, ...languagesToLoad()])],
    (codes) => Promise.all(codes.flatMap((code) => TRANSLATED.map((entity) => pkg.loadTranslations(entity, code)))),
    { immediate: true },
  )

  const travels = computed(() => pkg.manifest.travels ?? {})
  /** The themes the site lists, each with its slug, style, names and trails. */
  const themes = computed(() => travels.value.themes ?? [])
  /** The countries of the listed trails, in the page language's order. */
  const countries = computed(() => travels.value.countries?.[locale.value] ?? [])
  /** The countries the menu names. */
  const menuCountries = computed(() => travels.value.menu_countries?.[locale.value] ?? [])
  const booksUrl = computed(() => travels.value.books_url ?? null)

  /** A collection's texts in the page language (or `code`), `{}` where it has none. */
  const text = (record, code = locale.value) => pkg.translations('collections', code)[record?.id] ?? {}

  /** A listed country's name in the page language. */
  function countryName(id) {
    if (!id) return ''
    return countries.value.find((row) => row.id === id)?.name ?? ''
  }
  /** A trail's country's name in the page language: its text's `country_name`. */
  const trailCountry = (trail) => text(trail).country_name ?? ''
  /** The home page's introduction: the Travels root's, '' where it has none. */
  const homeIntro = computed(() => text({ id: travels.value.root_id }).introduction ?? '')

  const themeById = (id) => themes.value.find((theme) => theme.id === id) ?? null
  const themeBySlug = (slug) => themes.value.find((theme) => theme.slug === slug) ?? null
  /** A theme's name in the page language. */
  const themeName = (theme) => theme?.names?.[locale.value] ?? ''
  /** The style a trail's theme is drawn in, '' for the default. */
  const styleOf = (trail) => themeById(trail?.theme_id)?.style ?? ''

  /** A collection's children, as the package lists them. */
  const children = (record) => pick(collectionById.value, record?.child_ids)
  /** Trails by their ids. */
  const trails = (ids) => pick(collectionById.value, ids)

  return {
    pkg,
    locale,
    collectionById,
    themes,
    countries,
    menuCountries,
    booksUrl,
    text,
    countryName,
    trailCountry,
    homeIntro,
    themeBySlug,
    themeName,
    styleOf,
    children,
    trails,
  }
}
