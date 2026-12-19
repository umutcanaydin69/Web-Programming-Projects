<script setup lang="ts">
// SSR: tüm katalog, varsayılan sıralama "en çok satan". Kullanıcı sıralamayı değiştirebilir.
const categoryLink = (slug: string): string => `/kategori/${slug}`

useSeoMeta({
  title: 'Çok Satanlar | BKM Kitap Klon',
  description: 'En çok satan kitap, kırtasiye ve hobi ürünleri.',
  ogTitle: 'Çok Satanlar',
  ogDescription: 'En çok satan kitap, kırtasiye ve hobi ürünleri.',
})
</script>

<template>
  <div class="bestsellers-page">
    <Breadcrumb :items="[{ label: 'Çok Satanlar' }]" />
    <AppHeading :level="1" size="lg">Çok Satanlar</AppHeading>
    <ProductListing default-sort="bestseller" :category-link="categoryLink" />
  </div>
</template>

<style scoped lang="scss">
.bestsellers-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding: var(--space-4) 0 var(--space-10);
}
</style>
