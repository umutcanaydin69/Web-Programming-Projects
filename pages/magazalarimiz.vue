<script setup lang="ts">
// SSG: nuxt.config.ts > routeRules
useSeoMeta({
  title: 'Mağazalarımız | BKM Kitap Klon',
  description: 'Örnek mağaza adresleri, çalışma saatleri ve hizmetler.',
  ogTitle: 'Mağazalarımız',
  ogDescription: 'Örnek mağaza adresleri, çalışma saatleri ve hizmetler.',
})

const city = ref('')
const cityOptions = [{ value: '', label: 'Tüm şehirler' }, ...STORE_LOCATIONS.map((s) => ({ value: s.city, label: s.city }))]
const visible = computed(() => (city.value ? STORE_LOCATIONS.filter((s) => s.city === city.value) : STORE_LOCATIONS))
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
