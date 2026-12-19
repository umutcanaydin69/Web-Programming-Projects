<script setup lang="ts">
import type { ApiResponse, Author, ProductFilters } from '~/types'

// SSR: yazar bilgisi + kitapları. Ürünler /authors/:slug/products'tan gelir (facet'ler yalnızca bu yazardan)
const route = useRoute()
const slug = computed(() => String(route.params.slug))

const { data, error } = await useApi<ApiResponse<Author>>(() => `/authors/${slug.value}`)
if (error.value || !data.value) {
  const notFound = error.value?.statusCode === 404 || !data.value
  throw createError({ statusCode: notFound ? 404 : 500, statusMessage: notFound ? 'Yazar bulunamadı' : 'Yazar yüklenemedi', fatal: true })
}

const author = computed(() => data.value?.data)
const facts = computed(() => {
  const a = author.value
  return a ? [a.nationality, `${a.birthYear} doğumlu`, `${a.productCount} ürün`] : []
})
const context = computed<ProductFilters>(() => ({}))
const categoryLink = (s: string): string => `/kategori/${s}`

useSeoMeta({
  title: () => `${author.value?.name ?? 'Yazar'} Kitapları | BKM Kitap Klon`,
  description: () => author.value?.bio ?? '',
  ogTitle: () => author.value?.name ?? '',
  ogDescription: () => author.value?.bio ?? '',
  ogType: 'profile',
})
</script>

<template>
  <div v-if="author" class="entity-page">
    <Breadcrumb :items="[{ label: 'Yazarlar', to: '/yazarlar' }, { label: author.name }]" />
    <EntityHeader :title="author.name" :image="author.photo" :description="author.bio" :facts="facts" round />
    <ProductListing
      :path="`/authors/${author.slug}/products`"
      :context="context"
      :category-link="categoryLink"
      :hide-filters="['authors']"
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
