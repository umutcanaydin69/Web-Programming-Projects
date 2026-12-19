<script setup lang="ts">
import type { CampaignSummary } from '~/types'

/** Ana sayfadaki kampanya kartları kaydırıcısı: masaüstünde 3'lü, nokta sayfalamalı. */
interface Props {
  campaigns: CampaignSummary[]
  title?: string
}

withDefaults(defineProps<Props>(), { title: 'Kampanyalar' })
</script>

<template>
  <section class="campaign-carousel">
    <div class="campaign-carousel__head">
      <AppHeading :level="2" variant="section">{{ title }}</AppHeading>
      <AppLink to="/kampanyalar" variant="primary">Tümünü gör</AppLink>
    </div>
    <CarouselTrack :label="title" :per-view="[1, 2, 3]">
      <CampaignCard v-for="c in campaigns" :key="c.id" :campaign="c" />
    </CarouselTrack>
  </section>
</template>

<style scoped lang="scss">
.campaign-carousel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-4);
}
</style>
