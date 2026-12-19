<script setup lang="ts">
import type { ApiResponse, ProductFilters, Publisher } from '~/types'

// SSR: yayınevi bilgisi + ürünleri. Ürünler /publishers/:slug/products'tan gelir (facet'ler yalnızca bu yayınevinden)
const route = useRoute()
const slug = computed(() => String(route.params.slug))

const { data, error } = await useApi<ApiResponse<Publisher>>(() => `/publishers/${slug.value}`)
if (error.value || !data.value) {
  const notFound = error.value?.statusCode === 404 || !data.value
  throw createError({ statusCode: notFound ? 404 : 500, statusMessage: notFound ? 'Yayınevi bulunamadı' : 'Yayınevi yüklenemedi', fatal: true })
}

const publisher = computed(() => data.value?.data)
const facts = computed(() => {
  const p = publisher.value
  return p ? [p.city, `${p.foundedYear}'den beri`, `${p.productCount} ürün`] : []
})
const context = computed<ProductFilters>(() => ({}))
const categoryLink = (s: string): string => `/kategori/${s}`

useSeoMeta({
  title: () => `${publisher.value?.name ?? 'Yayınevi'} | BKM Kitap Klon`,
  description: () => publisher.value?.description ?? '',
  ogTitle: () => publisher.value?.name ?? '',
  ogDescription: () => publisher.value?.description ?? '',
})
</script>

<template>
  <div v-if="publisher" class="entity-page">
    <Breadcrumb :items="[{ label: 'Yayınevleri', to: '/yayinevleri' }, { label: publisher.name }]" />
    <EntityHeader :title="publisher.name" :image="publisher.logo" :description="publisher.description" :facts="facts" />
    <ProductListing
      :path="`/publishers/${publisher.slug}/products`"
      :context="context"
      :category-link="categoryLink"
      :hide-filters="['publishers']"
    />
  </div>
</template>

<style scoped lang="scss">
.entity-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding: var(--space-4) 0 var(--space-10);
}
</style>
