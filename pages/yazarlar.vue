<script setup lang="ts">
import type { ApiResponse, Author } from '~/types'

// SSR: tüm yazarlar tek istekte; harf süzgeci URL'de (?harf=)
const { data, error, refresh } = await useApi<ApiResponse<Author[]>>('/authors', { query: { sort: 'name' } })
const items = computed(() =>
  (data.value?.data ?? []).map((a) => ({ id: a.id, slug: a.slug, name: a.name, image: a.photo, count: a.productCount })),
)

useSeoMeta({
  title: 'Yazarlar | BKM Kitap Klon',
  description: 'Tüm yazarlar ve kitapları.',
  ogTitle: 'Yazarlar',
  ogDescription: 'Tüm yazarlar ve kitapları.',
})
</script>

<template>
  <div class="directory-page">
    <Breadcrumb :items="[{ label: 'Yazarlar' }]" />
    <AppHeading :level="1" size="lg">Yazarlar</AppHeading>
    <EmptyState
      v-if="error"
      icon="alert"
      title="Yazarlar yüklenemedi"
      :description="getApiErrorMessage(error)"
      action-label="Tekrar Dene"
      @action="refresh()"
    />
    <DirectoryBrowser v-else :items="items" base-path="/yazar" round />
  </div>
</template>

<style scoped lang="scss">
.directory-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding: var(--space-4) 0 var(--space-10);
}
</style>
