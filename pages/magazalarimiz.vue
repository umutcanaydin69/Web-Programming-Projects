<script setup lang="ts">
import type { StoreLocation } from '~/types'

// SSG: nuxt.config.ts > routeRules
useSeoMeta({
  title: 'Mağazalarımız | BKM Kitap Klon',
  description: 'Örnek mağaza adresleri, çalışma saatleri ve hizmetler.',
})

// Kurmaca mağazalar: adres ve telefonlar gerçek değildir
const stores: StoreLocation[] = [
  { id: 'istanbul', name: 'Sahaf Sokağı Mağazası', city: 'İstanbul', address: 'Örnek Mah. Sahaf Sok. No: 1', phone: '0 (212) 000 00 00', hours: 'Her gün 10:00–22:00', services: ['Mağazadan teslim', 'Çocuk köşesi', 'Kafe'] },
  { id: 'ankara', name: 'Meydan Mağazası', city: 'Ankara', address: 'Örnek Mah. Meydan Cad. No: 2', phone: '0 (312) 000 00 00', hours: 'Her gün 10:00–21:00', services: ['Mağazadan teslim', 'Sınav kitapları'] },
  { id: 'izmir', name: 'Kordon Mağazası', city: 'İzmir', address: 'Örnek Mah. Deniz Cad. No: 3', phone: '0 (232) 000 00 00', hours: 'Her gün 10:00–22:00', services: ['Mağazadan teslim', 'Kafe'] },
  { id: 'bursa', name: 'Çınar Mağazası', city: 'Bursa', address: 'Örnek Mah. Çınar Sok. No: 4', phone: '0 (224) 000 00 00', hours: 'Pazartesi–Cumartesi 09:30–20:00', services: ['Kırtasiye', 'Çocuk köşesi'] },
]

const city = ref('')
const cityOptions = [{ value: '', label: 'Tüm şehirler' }, ...stores.map((s) => ({ value: s.city, label: s.city }))]
const visible = computed(() => (city.value ? stores.filter((s) => s.city === city.value) : stores))
</script>

<template>
  <InfoPage title="Mağazalarımız" intro="Aşağıdaki mağazalar örnektir; adres ve telefonlar gerçek değildir.">
    <FormField v-slot="{ id }" label="Şehir" class="stores__filter">
      <AppSelect :id="id" v-model="city" size="sm" :options="cityOptions" />
    </FormField>
    <ul class="stores__list">
      <li v-for="store in visible" :key="store.id"><StoreCard :store="store" /></li>
    </ul>
  </InfoPage>
</template>

<style scoped lang="scss">
.stores {
  &__filter {
    max-width: 260px;
  }

  &__list {
    display: grid;
    gap: var(--space-4);

    @include tablet {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
}
</style>
