<script setup lang="ts">
import type { ApiResponse, CategoryDetail, ProductFilters } from '~/types'

// SSR: kategori bilgisi + ürün listesi sunucuda çekilir. Filtre/sıralama/sayfa URL sorgusunda.
const route = useRoute()
const slug = computed(() => String(route.params.slug))

const { data, error } = await useApi<ApiResponse<CategoryDetail>>(() => `/categories/${slug.value}`)

if (error.value || !data.value) {
  const notFound = error.value?.statusCode === 404 || !data.value
  throw createError({
    statusCode: notFound ? 404 : 500,
    statusMessage: notFound ? 'Kategori bulunamadı' : 'Kategori yüklenemedi',
    fatal: true,
  })
}

const category = computed(() => data.value?.data)

const crumbs = computed(() =>
  (category.value?.breadcrumb ?? []).map((c, i, all) => ({
    label: c.name,
    to: i < all.length - 1 ? `/kategori/${c.slug}` : undefined,
  })),
)

// Kimliği sabit kalsın diye computed: yalnızca slug değişince yeni istek atılır
const context = computed<ProductFilters>(() => ({ category: slug.value }))
const categoryLink = (s: string): string => `/kategori/${s}`

useSeoMeta({
  title: () => `${category.value?.name ?? 'Kategori'} | BKM Kitap Klon`,
  description: () => category.value?.description ?? '',
  ogTitle: () => category.value?.name ?? 'Kategori',
  ogDescription: () => category.value?.description ?? '',
})
</script>

<template>
  <div v-if="category" class="category-page">
    <Breadcrumb :items="crumbs" />

    <header class="category-page__head">
      <AppHeading :level="1" size="lg">{{ category.name }}</AppHeading>
      <p class="category-page__desc">{{ category.description }}</p>
    </header>

    <nav v-if="category.children.length" class="category-page__children" aria-label="Alt kategoriler">
      <CategoryTile v-for="c in category.children" :key="c.id" :category="c" compact />
    </nav>

    <ProductListing :context="context" :category-link="categoryLink" :active-category="slug" />
  </div>
</template>

<style scoped lang="scss">
.category-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding: var(--space-4) 0 var(--space-10);

  &__head {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  &__desc {
    margin: 0;
    color: var(--color-text-muted);
  }

  &__children {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-2);

    @include tablet {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
    @include desktop {
      grid-template-columns: repeat(6, minmax(0, 1fr));
    }
  }
}
</style>
