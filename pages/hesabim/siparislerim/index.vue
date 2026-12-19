<script setup lang="ts">
useSeoMeta({ title: 'Siparişlerim | BKM Kitap Klon', robots: 'noindex' })

const { listOrders } = useOrders()
const { data: orders, loading, error, load } = useLoad(listOrders, 'Siparişleriniz yüklenemedi.')
</script>

<template>
  <section class="orders">
    <AppHeading :level="1" size="lg">Siparişlerim</AppHeading>

    <div v-if="loading" aria-busy="true"><AppSkeleton height="160px" /></div>
    <EmptyState v-else-if="error" icon="alert" title="Siparişleriniz yüklenemedi" :description="error" action-label="Tekrar Dene" @action="load" />
    <EmptyState
      v-else-if="!orders?.length"
      icon="package"
      title="Henüz siparişiniz yok"
      description="Verdiğiniz siparişleri ve durumlarını burada görebilirsiniz."
      action-label="Alışverişe Başla"
      action-to="/cok-satanlar"
    />
    <ul v-else class="orders__list">
      <li v-for="order in orders" :key="order.id"><OrderCard :order="order" /></li>
    </ul>
  </section>
</template>

<style scoped lang="scss">
.orders {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);

  &__list {
    display: grid;
    gap: var(--space-3);
  }
}
</style>
