<script setup lang="ts">
import type { ApiResponse, CampaignSummary, ProductFilters } from '~/types'

// SSR: kampanya bilgisi + ürünleri (/campaigns/:slug/products, filtre/sıralama/sayfa URL'de)
const route = useRoute()
const slug = computed(() => String(route.params.slug))

const { data, error } = await useApi<ApiResponse<CampaignSummary>>(() => `/campaigns/${slug.value}`)
if (error.value || !data.value) {
  const notFound = error.value?.statusCode === 404 || !data.value
  throw createError({ statusCode: notFound ? 404 : 500, statusMessage: notFound ? 'Kampanya bulunamadı' : 'Kampanya yüklenemedi', fatal: true })
}

const campaign = computed(() => data.value?.data)

// Bugünün tarihi sunucuda bir kez hesaplanıp istemciye aktarılır: gece yarısı sınırında bile hidrasyon uyumlu
const today = useState('today', () => new Date().toISOString().slice(0, 10))
const ended = computed(() => !!campaign.value && campaign.value.endsAt < today.value)

const facts = computed(() => {
  const c = campaign.value
  return c ? [c.badge, `${formatDate(c.startsAt)} – ${formatDate(c.endsAt)}`, `${c.productCount} ürün`] : []
})
const context = computed<ProductFilters>(() => ({}))
const categoryLink = (s: string): string => `/kategori/${s}`

useSeoMeta({
  title: () => `${campaign.value?.title ?? 'Kampanya'} | BKM Kitap Klon`,
  description: () => campaign.value?.description ?? '',
  ogTitle: () => campaign.value?.title ?? '',
  ogDescription: () => campaign.value?.description ?? '',
})
</script>

<template>
  <div v-if="campaign" class="campaign-page">
    <Breadcrumb :items="[{ label: 'Kampanyalar', to: '/kampanyalar' }, { label: campaign.title }]" />
    <EntityHeader :title="campaign.title" :image="campaign.image" :description="campaign.description" :facts="facts">
      <p v-if="ended" class="campaign-page__ended" role="status">
        <AppIcon name="info" :size="16" /> Bu kampanya sona erdi; ürünler güncel fiyatlarıyla listelenir.
      </p>
    </EntityHeader>
    <ProductListing :path="`/campaigns/${campaign.slug}/products`" :context="context" :category-link="categoryLink" />
  </div>
</template>

<style scoped lang="scss">
.campaign-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding: var(--space-4) 0 var(--space-10);

  &__ended {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    margin: 0;
    color: var(--color-primary);
    font-weight: var(--font-weight-medium);
  }
}
</style>
