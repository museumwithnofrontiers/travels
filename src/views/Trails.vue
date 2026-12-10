<script setup>
// Legacy's list of trails (travel_et_trail.php): a country's (`?country=`,
// legacy's `cid`) or a theme's (`?theme=<slug>`, legacy's `tid`), the trails
// the package lists for it (manifest `travels.countries` / `travels.themes`).
// The heading — the country's or the theme's name — the breadcrumbs, "About"
// and its text, then every trail: its book's cover, its title and subtitle,
// on a theme's list its country, its region, "Available in" (the book's
// languages), "Main locations visited" and "Virtual visit in", a link to the
// trail's page in each language it has texts in.
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { localAddress, siteLink, useI18n } from '@museumwnf/viewer-core'
import Crumbs from '../components/TravelsCrumbs.vue'
import TravelsPage from '../components/TravelsPage.vue'
import { useTravels } from '../composables/travels.js'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
// A virtual visit in its language: the trail's page with that language as
// the address's first segment (ADR 009).
const visitHref = (row, visit) => localAddress({ path: router.resolve({ name: 'trail', params: { id: row.id } }).path, lang: visit.code })
const data = useTravels()

const country = computed(() => (typeof route.query.country === 'string' ? route.query.country : ''))
const themeEntry = computed(() => (!country.value && typeof route.query.theme === 'string' ? data.themeBySlug(route.query.theme) : null))
const countryEntry = computed(() => data.countries.value.find((row) => row.id === country.value) ?? null)

const heading = computed(() => (country.value ? data.countryName(country.value) : data.themeName(themeEntry.value)))

// A theme's list takes its colours and banner; a country's the trails' banner.
const theme = computed(() => themeEntry.value?.style ?? '')

const rows = computed(() => data.trails((country.value ? countryEntry.value : themeEntry.value)?.trail_ids).map((trail) => {
  const own = data.text(trail)
  return {
    id: trail.id,
    cover: data.coverOf(trail),
    title: own.title ?? '',
    subtitle: own.subtitle ?? '',
    country: data.trailCountry(trail),
    region: own.region ?? '',
    available: (trail.book_languages ?? []).map((row) => row.label),
    locations: own.main_locations ?? [],
    visits: trail.languages ?? [],
  }
}))
</script>

<template>
  <TravelsPage>
  <div class="mwnf-travels-trails">
    <div class="mwnf-travels-banner" :class="country ? 'mwnf-travels-banner--trails' : `mwnf-travels-banner--theme mwnf-travels-banner--${theme || 'default'}`">
      <div class="mwnf-travels-banner__heading-block">
        <h1 class="mwnf-travels-banner__heading">{{ heading }}</h1>
        <Crumbs :crumbs="[{ text: t('travels.nav.home'), to: { name: 'home' } }, { text: t('travels.nav.exhibitionTrails'), to: { name: 'home' } }, { text: heading }]" />
      </div>
      <div class="mwnf-travels-banner__about">
        <p class="mwnf-travels-banner__about-heading">{{ t('travels.home.about') }}</p>
        <p v-if="country">{{ t('travels.list.countryIntro') }} {{ heading }}.</p>
        <p v-else>{{ t('travels.list.themeIntro') }}</p>
      </div>
    </div>
    <div v-for="row in rows" :key="row.id" class="mwnf-travels-trails__row">
      <div class="mwnf-travels-trails__cover">
        <img v-if="row.cover" :src="row.cover" alt="" loading="lazy">
      </div>
      <div class="mwnf-travels-trails__text">
        <h2 v-if="row.title" class="mwnf-travels-trails__title">{{ row.title }}</h2>
        <p><strong v-if="row.subtitle">{{ row.subtitle }}</strong></p>
        <p v-if="!country && row.country"><b>{{ t('travels.trail.country') }}:</b>&nbsp;&nbsp;{{ row.country }}</p>
        <p v-if="row.region"><b>{{ t('travels.trail.region') }}:</b>&nbsp;{{ row.region }}</p>
        <p v-if="row.available.length"><b>{{ t('travels.trail.availableIn') }}:</b>&nbsp;&nbsp;{{ row.available.join(', ') }}</p>
        <p v-if="row.locations.length"><b>{{ t('travels.trail.mainLocations') }}:</b>&nbsp;{{ row.locations.join(', ') }}</p>
        <p v-if="row.visits.length" class="mwnf-travels-trails__visit">
          <b>{{ t('travels.trail.virtualVisit') }}:</b>&nbsp;
          <template v-for="visit in row.visits" :key="visit.code">
            <a :href="siteLink(visitHref(row, visit))">{{ visit.label }}&nbsp;&gt;&gt;</a>&nbsp;&nbsp;
          </template>
        </p>
      </div>
    </div>
  </div>
  </TravelsPage>
</template>
