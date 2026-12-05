<script setup>
// Legacy's Exhibition Trails page (travel_et_home.php): "Exhibition Trails",
// the breadcrumbs, "About" and its text, then a country select and a theme
// select, each opening the trails of the choice (travel_et_trail.php?cid= /
// ?tid=). Both lists are the package's (manifest `travels.countries` and
// `travels.themes`), which leave out the trails legacy hid (GPA). All of
// it on legacy's landing picture (bannerLandingEX): the arcade, the gold box
// holding the selects, and the Exhibition Trail logo.
import { useRouter } from 'vue-router'
import { useI18n } from '@museumwnf/viewer-core'
import exhibitionFormat from '../../theme/assets/legacy/exhibition-format-en.jpg'
import Crumbs from '../components/TravelsCrumbs.vue'
import TravelsPage from '../components/TravelsPage.vue'
import { useTravels } from '../composables/travels.js'

const { t } = useI18n()
const router = useRouter()
const data = useTravels()


function open(key, value) {
  if (value) router.push({ name: 'trails', query: { [key]: value } })
}
</script>

<template>
  <TravelsPage>
  <div class="mwnf-travels-home">
    <div class="mwnf-travels-home__banner">
      <h1 class="mwnf-travels-home__heading">{{ t('travels.nav.exhibitionTrails') }}</h1>
      <Crumbs :crumbs="[{ text: t('travels.nav.home'), to: { name: 'home' } }, { text: t('travels.nav.exhibitionTrails') }]" />
    </div>
    <div class="mwnf-travels-home__about">
      <p class="mwnf-travels-home__about-heading">{{ t('travels.home.about') }}</p>
      <p>{{ data.homeIntro.value || t('travels.home.intro') }}</p>
    </div>
    <div class="mwnf-travels-home__selects">
      <label class="mwnf-travels-home__select">
        <span>{{ t('travels.home.country') }}</span>
        <select @change="open('country', $event.target.value)">
          <option value="">{{ t('travels.home.selectCountry') }}</option>
          <option v-for="country in data.countries.value" :key="country.id" :value="country.id">{{ country.name }}</option>
        </select>
      </label>
      <label class="mwnf-travels-home__select">
        <span>{{ t('travels.home.theme') }}</span>
        <select @change="open('theme', $event.target.value)">
          <option value="">{{ t('travels.home.selectTheme') }}</option>
          <option v-for="theme in data.themes.value" :key="theme.id" :value="theme.slug">{{ data.themeName(theme) }}</option>
        </select>
      </label>
    </div>
    <img class="mwnf-travels-home__format" :src="exhibitionFormat" alt="">
  </div>
  </TravelsPage>
</template>
