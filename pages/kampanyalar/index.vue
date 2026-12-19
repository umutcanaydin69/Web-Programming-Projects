<script setup lang="ts">
import type { ApiResponse, CampaignSummary } from '~/types'

// SSR: aktif ve sona eren kampanyalar paralel çekilir; sekme değişimi yeni istek atmaz
const [{ data: active }, { data: ended }] = await Promise.all([
  useApi<ApiResponse<CampaignSummary[]>>('/campaigns', { query: { status: 'active' }, key: 'campaigns-active' }),
  useApi<ApiResponse<CampaignSummary[]>>('/campaigns', { query: { status: 'ended' }, key: 'campaigns-ended' }),
])

const tab = ref('active')
const tabs = [
  { key: 'active', label: 'Aktif Kampanyalar', icon: 'gift' as const },
  { key: 'ended', label: 'Sona Erenler', icon: 'package' as const },
]
const list = computed(() => (tab.value === 'active' ? active.value?.data : ended.value?.data) ?? [])

useSeoMeta({
  title: 'Kampanyalar | BKM Kitap Klon',
  description: 'Kitap, kırtasiye ve hobi ürünlerinde güncel kampanyalar ve indirimler.',
})
</script>

<template>
  <div class="campaigns-page">
    <Breadcrumb :items="[{ label: 'Kampanyalar' }]" />
    <AppHeading :level="1" size="lg">Kampanyalar</AppHeading>
    <TabSwitcher v-model="tab" :tabs="tabs" variant="card" id-prefix="campaigns" label="Kampanya durumu" />
    <div :id="`campaigns-panel-${tab}`" role="tabpanel" :aria-labelledby="`campaigns-tab-${tab}`" class="campaigns-page__list">
      <CampaignCard v-for="(c, i) in list" :key="c.id" :campaign="c" wide :lazy="i > 0" />
      <EmptyState
        v-if="!list.length"
        icon="gift"
        :title="tab === 'active' ? 'Şu an aktif kampanya yok' : 'Sona eren kampanya yok'"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
.campaigns-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding: var(--space-4) 0 var(--space-10);

  &__list {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }
}
</style>
