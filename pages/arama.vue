<script setup lang="ts">
import type { ProductFilters } from '~/types'

// SSR: arama sonuçları sunucuda çekilir. Terim ve filtreler URL sorgusunda (?q=…&category=…)
const route = useRoute()
const first = (v: unknown): string => (typeof v === 'string' ? v.trim() : '')
const q = computed(() => first(route.query.q))
const category = computed(() => first(route.query.category) || undefined)

/** API en az 2 karakter ister; daha kısa terimde istek atmadan uyarı gösterilir */
const valid = computed(() => q.value.length >= 2)

const context = computed<ProductFilters>(() => ({ q: q.value, category: category.value }))

// Filtre panelindeki kategoriler, aramayı o kategoriye daraltır (terim korunur)
const categoryLink = (slug: string): string =>
  `/arama?q=${encodeURIComponent(q.value)}&category=${encodeURIComponent(slug)}`

const seoTitle = computed(() => (q.value ? `"${q.value}" araması` : 'Arama'))
const seoDescription = computed(() =>
  q.value ? `"${q.value}" için kitap, kırtasiye ve hobi ürünleri` : 'Kitap, kırtasiye ve hobi ürünlerinde arama',
)
useSeoMeta({
  title: () => `${seoTitle.value} | BKM Kitap Klon`,
  description: seoDescription,
  ogTitle: seoTitle,
  ogDescription: seoDescription,
  // Arama sonuç sayfaları dizine eklenmez, bağlantıları takip edilir
  robots: 'noindex, follow',
})
</script>

<template>
  <div class="search-page">
    <Breadcrumb :items="[{ label: 'Arama' }]" />

    <header class="search-page__head">
      <AppHeading :level="1" size="lg">
        <template v-if="q">"{{ q }}" için arama sonuçları</template>
        <template v-else>Arama</template>
      </AppHeading>
      <p v-if="category && valid" class="search-page__scope">
        Kategori filtresi uygulandı.
        <AppLink :to="{ path: '/arama', query: { q } }" variant="primary">Tüm kategorilerde ara</AppLink>
      </p>
    </header>

    <ProductListing
      v-if="valid"
      :key="q"
      path="/search"
      :context="context"
      :category-link="categoryLink"
      :active-category="category"
    />
    <EmptyState
      v-else
      icon="search"
      title="Aramak için en az 2 karakter girin"
      description="Kitap adı, yazar, yayınevi veya ISBN ile arayabilirsiniz."
      action-label="Çok satanlara göz at"
      action-to="/cok-satanlar"
    />
  </div>
</template>

<style scoped lang="scss">
.search-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding: var(--space-4) 0 var(--space-10);

  &__head {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  &__scope {
    margin: 0;
    color: var(--color-text-muted);
  }
}
</style>
