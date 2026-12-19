<script setup lang="ts">
import type { ApiResponse, HomeData, ShowcaseTab } from '~/types'

// SSR: tüm vitrin bölümleri tek istekte (GET /api/home) gelir; HTML sunucuda dolu üretilir
const { data, error, refresh, status } = await useApi<ApiResponse<HomeData>>('/home', { key: 'home' })

const home = computed(() => data.value?.data)

const showcaseTabs = computed<ShowcaseTab[]>(() => {
  const h = home.value
  if (!h) return []
  return [
    { key: 'bestsellers', label: 'Çok Satanlar', products: h.bestSellers, to: '/cok-satanlar' },
    { key: 'new', label: 'Yeni Çıkanlar', products: h.newArrivals, to: '/arama?sort=newest' },
    { key: 'discounted', label: 'İndirimdekiler', products: h.discounted, to: '/arama?sort=discount' },
  ]
})

// İlk kampanya geniş banner olur, kalanlar kaydırıcıda
const featuredCampaign = computed(() => home.value?.campaigns[0])
const otherCampaigns = computed(() => home.value?.campaigns.slice(1) ?? [])

const description =
  'Kitap, kırtasiye ve hobi ürünlerinde çok satanlar, yeni çıkanlar ve indirimli fırsatlar. ' +
  'Eğitim amaçlı BKM Kitap ön yüz klonu.'

useSeoMeta({
  title: 'BKM Kitap Klon | Kitap, Kırtasiye ve Hobi',
  description,
  ogTitle: 'BKM Kitap Klon',
  ogDescription: description,
  ogType: 'website',
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <div class="home">
    <h1 class="visually-hidden">BKM Kitap Klon: kitap, kırtasiye ve hobi ürünleri</h1>

    <EmptyState
      v-if="error || !home"
      title="Ana sayfa yüklenemedi"
      description="Sunucuya ulaşılamadı. Biraz sonra tekrar deneyin."
      icon="alert"
    >
      <AppButton :loading="status === 'pending'" @click="refresh()">Tekrar dene</AppButton>
    </EmptyState>

    <template v-else>
      <HeroCarousel v-if="home.banners.length" :banners="home.banners" class="home__hero" />

      <CategoryShowcase v-if="home.featuredCategories.length" :categories="home.featuredCategories" />

      <HomeShowcaseTabs :tabs="showcaseTabs" />

      <CampaignCard v-if="featuredCampaign" :campaign="featuredCampaign" wide />

      <PublisherLogoSlider v-if="home.featuredPublishers.length" :publishers="home.featuredPublishers" />

      <CampaignCarousel v-if="otherCampaigns.length" :campaigns="otherCampaigns" title="Diğer Kampanyalar" />

      <AdvantagesStrip />

      <section class="home__seo">
        <AppHeading :level="2" size="md">
          <AppIcon name="book" :size="20" class="home__seo-icon" />
          Online kitap alışverişi
        </AppHeading>
        <p>
          Bu site, Web Programlama dersi için hazırlanmış eğitim amaçlı bir ön yüz klonudur. Romanlardan
          sınav hazırlık kitaplarına, çocuk kitaplarından kırtasiye ürünlerine kadar yüzlerce kurmaca ürünü
          kategori, yayınevi ve yazara göre inceleyebilir; sepetinize ekleyip ödeme adımlarını deneyebilirsiniz.
        </p>
        <p>
          Ürün adları, yazarlar, yayınevleri ve görseller tamamen hayalîdir; gerçek bir satış yapılmaz.
        </p>
      </section>
    </template>
  </div>
</template>

<style scoped lang="scss">
.home {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  padding: var(--space-4) 0 var(--space-10);

  @include desktop {
    gap: var(--space-10);
  }

  &__seo {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    color: var(--color-text);
    line-height: 1.7;

    p {
      margin: 0;
    }
  }

  &__seo-icon {
    color: var(--color-primary);
    vertical-align: -3px;
    margin-right: var(--space-2);
  }
}
</style>
