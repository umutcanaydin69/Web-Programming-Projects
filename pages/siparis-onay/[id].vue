<script setup lang="ts">
// Sipariş onayı (CSR). Sipariş Firestore'dan okunur; sayfa yenilense de, bağlantı saklansa da açılır.
definePageMeta({ layout: 'checkout', middleware: 'auth' })
useSeoMeta({ title: 'Sipariş Onayı | BKM Kitap Klon', robots: 'noindex' })

const route = useRoute()
const { getOrder } = useOrders()

const { data: order, loading, error: loadError, load } = useLoad(() => getOrder(String(route.params.id)), 'Siparişiniz yüklenemedi.')
</script>

<template>
  <div class="order-done">
    <div v-if="loading" aria-busy="true"><AppSkeleton height="320px" /></div>

    <EmptyState v-else-if="loadError" icon="alert" title="Siparişiniz gösterilemedi" :description="loadError" action-label="Tekrar Dene" @action="load" />

    <EmptyState
      v-else-if="!order"
      icon="package"
      title="Sipariş bulunamadı"
      description="Bu numarayla hesabınıza ait bir sipariş yok."
      action-label="Ana Sayfaya Dön"
      action-to="/"
    />

    <template v-else>
      <header class="order-done__hero">
        <span class="order-done__check"><AppIcon name="check" :size="36" :stroke-width="3" /></span>
        <AppHeading :level="1" size="lg" align="center">Siparişiniz alındı, teşekkürler!</AppHeading>
        <p>Sipariş numaranız: <strong class="order-done__id">{{ order.id }}</strong></p>
        <p>{{ formatDateTime(order.createdAt) }}</p>
      </header>

      <OrderDetails :order="order" />

      <AppButton to="/hesabim/siparislerim" variant="outline" size="lg" block uppercase>Siparişlerim</AppButton>
      <AppButton to="/" size="lg" block uppercase>Alışverişe Devam Et</AppButton>
    </template>
  </div>
</template>

<style scoped lang="scss">
.order-done {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  max-width: 720px;
  margin-inline: auto;
  padding: var(--space-5);
  border-radius: var(--radius-lg);
  background: var(--color-bg);
  box-shadow: var(--shadow-header-btn);

  &__hero {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-2);
    text-align: center;
  }

  &__check {
    display: grid;
    place-items: center;
    width: 72px;
    height: 72px;
    border-radius: 50%;
    background: var(--color-success);
    color: #fff;
  }

  &__id {
    color: var(--color-text-strong);
    white-space: nowrap;
  }
}
</style>
