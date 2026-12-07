// The Travels package, read through viewer-core's data layer: the collection
// tree (trails, itineraries, locations), their texts in the languages a page
// shows, and the package's `travels` block (its themes, its countries, the
// Publications site's address, its root). Every list comes from the package, in its
// order: nothing is filtered, sorted or worked out here.
import { computed, watch } from 'vue'
import { byId, useDataPackage, useI18n } from '@museumwnf/viewer-core'
import { inLanguage, pick } from '../rules.js'

const TRANSLATED = ['collections']
/**
 * The language a missing text falls back to, as a whole record, at runtime
 * (Inventory Principles): the package fills in nothing from another language.
 */
export const FALLBACK_LANGUAGE = 'en'

export function useTravels({ languagesToLoad = () => [] } = {}) {
  const pkg = useDataPackage()
  const { locale } = useI18n()
  const collectionById = byId('collections')

  watch(
    () => [...new Set([locale.value, FALLBACK_LANGUAGE, ...languagesToLoad()])],
    (codes) => Promise.all(codes.flatMap((code) => TRANSLATED.map((entity) => pkg.loadTranslations(entity, code)))),
    { immediate: true },
  )

  const travels = computed(() => pkg.manifest.travels ?? {})
  /** The themes the site lists, each with its slug, style, names and trails. */
  const themes = computed(() => travels.value.themes ?? [])
  /**
   * A per-language list of countries in the page language, each country with
   * no name there named as in the fallback language (the country's record).
   */
  const countryList = (perLanguage) => {
    const fallback = perLanguage?.[FALLBACK_LANGUAGE] ?? []
    const rows = perLanguage?.[locale.value] ?? fallback
    return rows.map((row) => (row.name ? row : { ...row, name: fallback.find((other) => other.id === row.id)?.name ?? '' }))
  }
  /** The countries of the listed trails, in the page language's order. */
  const countries = computed(() => countryList(travels.value.countries))
  /** The countries the menu names. */
  const menuCountries = computed(() => countryList(travels.value.menu_countries))
  const booksUrl = computed(() => travels.value.books_url ?? null)

  /**
   * A collection's texts in the page language (or `code`); where it has none
   * there, its whole text in the fallback language; `{}` where it has neither.
   * Fields are never mixed from two languages.
   */
  const text = (record, code = locale.value) =>
    (record?.id ? pkg.tr('collections', record.id, code, FALLBACK_LANGUAGE) : null) ?? {}

  /**
   * A trail's or an itinerary's main picture in the page language (M4): its
   * text's `cover_url` (the picture made for that language, or of every
   * language), else the fallback language's (whole-record fallback), else the
   * record's `cover_url` (the only one before M4).
   */
  const coverOf = (record) =>
    text(record).cover_url || text(record, FALLBACK_LANGUAGE).cover_url || record?.cover_url || null
  /** The pictures of `rows` the page language shows, by whole record (M4). */
  const picturesIn = (rows) => inLanguage(rows, locale.value, FALLBACK_LANGUAGE)

  /** A listed country's name in the page language. */
  function countryName(id) {
    if (!id) return ''
    return countries.value.find((row) => row.id === id)?.name ?? ''
  }
  /**
   * A trail's country's name in the page language: the package's country list
   * in that language (the country's own record), else its text's
   * `country_name`, which may be the fallback language's when the trail has
   * no text in the page language.
   */
  const trailCountry = (trail) =>
    countryName(trail?.country_id) || text(trail).country_name || text(trail, FALLBACK_LANGUAGE).country_name || ''
  /** The home page's introduction: the Travels root's, '' where it has none. */
  const homeIntro = computed(() => text({ id: travels.value.root_id }).introduction ?? '')

  const themeById = (id) => themes.value.find((theme) => theme.id === id) ?? null
  const themeBySlug = (slug) => themes.value.find((theme) => theme.slug === slug) ?? null
  /** A theme's name in the page language. */
  const themeName = (theme) => theme?.names?.[locale.value] ?? theme?.names?.[FALLBACK_LANGUAGE] ?? ''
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
    coverOf,
    picturesIn,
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
