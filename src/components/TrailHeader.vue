<script setup>
// The band under the banner of a trail's and an itinerary's pages
// (`headingForInsideEx`, `exDetailsmenuListing`, `exDetails`): the trail's
// country and the breadcrumbs, the trail's title, subtitle and region, on
// an itinerary's page "ITINERARY <n>: <its title>"; beside them the trail's
// book under "Relevant MWNF Travel Book" — its cover, a link to the book's
// page on the Publications site in the page's language (the package's
// `book_url`). `theme` draws the
// book's box in the project's colour, as legacy's itinerary page did.
import { computed } from 'vue'
import { siteLink, useI18n } from '@museumwnf/viewer-core'
import Crumbs from './TravelsCrumbs.vue'

const props = defineProps({
  trail: { type: Object, required: true },
  /** The trail's book cover in the page language (`useTravels().coverOf`); the trail's `cover_url` when not given. */
  cover: { type: String, default: null },
  text: { type: Object, default: () => ({}) },
  heading: { type: String, default: '' },
  crumbs: { type: Array, default: () => [] },
  itinerary: { type: Object, default: null },
  theme: { type: String, default: '' },
})
const { t } = useI18n()
const picture = computed(() => props.cover || props.trail.cover_url || null)
</script>

<template>
  <div class="mwnf-travels-detail-band">
    <div class="mwnf-travels-detail-band__texts">
      <h1 class="mwnf-travels-detail-band__heading">{{ heading }}</h1>
      <Crumbs :crumbs="crumbs" />
      <div class="mwnf-travels-detail-band__lines">
        <div v-if="text.title" class="mwnf-travels-detail-band__line"><strong>{{ text.title }}</strong></div>
        <div v-if="text.subtitle" class="mwnf-travels-detail-band__line"><strong>{{ text.subtitle }}</strong></div>
        <div v-if="text.region" class="mwnf-travels-detail-band__line"><b>{{ t('travels.trail.region') }}:</b>&nbsp;<strong>{{ text.region }}</strong></div>
        <div v-if="itinerary" class="mwnf-travels-detail-band__line mwnf-travels-detail-band__itinerary">
          {{ t('travels.itinerary.label').toUpperCase() }}&nbsp;{{ itinerary.number }}:&nbsp;{{ itinerary.title }}
        </div>
      </div>
    </div>
    <div class="mwnf-travels-detail-band__book" :class="theme && `mwnf-travels-detail-band__book--${theme}`">
      <template v-if="picture">
        <a v-if="text.book_url" :href="siteLink(text.book_url)" target="_blank" rel="noopener"><img :src="picture" alt=""></a>
        <img v-else :src="picture" alt="">
      </template>
      <span class="mwnf-travels-detail-band__book-label">{{ t('travels.trail.travelBook') }}</span>
    </div>
  </div>
</template>
