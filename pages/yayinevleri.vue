<script setup lang="ts">
import type { ApiResponse, Publisher } from '~/types'

// SSR: tüm yayınevleri tek istekte; harf süzgeci URL'de (?harf=)
const { data, error, refresh } = await useApi<ApiResponse<Publisher[]>>('/publishers', { query: { sort: 'name' } })
const items = computed(() =>
  (data.value?.data ?? []).map((p) => ({ id: p.id, slug: p.slug, name: p.name, image: p.logo, count: p.productCount })),
)

useSeoMeta({
  title: 'Yayınevleri | BKM Kitap Klon',
  description: 'Tüm yayınevleri ve markalar.',
  ogTitle: 'Yayınevleri',
  ogDescription: 'Tüm yayınevleri ve markalar.',
})
</script>

<template>
  <div class="directory-page">
    <Breadcrumb :items="[{ label: 'Yayınevleri' }]" />
    <AppHeading :level="1" size="lg">Yayınevleri</AppHeading>
    <EmptyState
      v-if="error"
      icon="alert"
      title="Yayınevleri yüklenemedi"
      :description="getApiErrorMessage(error)"
      action-label="Tekrar Dene"
      @action="refresh()"
    />
    <DirectoryBrowser v-else :items="items" base-path="/yayinevi" />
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
