<script setup lang="ts">
useSeoMeta({ title: 'Sipariş Detayı | BKM Kitap Klon', robots: 'noindex' })

const route = useRoute()
const toast = useToast()
const { getOrder, cancelOrder } = useOrders()
const { data: order, loading, error, load } = useLoad(() => getOrder(String(route.params.id)), 'Siparişiniz yüklenemedi.')

const cancelling = ref(false)
async function onCancel(): Promise<void> {
  if (!order.value || cancelling.value) return
  cancelling.value = true
  try {
    order.value = await cancelOrder(order.value.id)
    toast.success('Siparişiniz iptal edildi.')
  } catch (cause) {
    toast.error(getFirebaseErrorMessage(cause, 'Sipariş iptal edilemedi. Hazırlanmaya başlamış olabilir.'))
    await load() // durum başka yerde değişmiş olabilir
  } finally {
    cancelling.value = false
  }
}
</script>

<template>
  <section class="order-page">
    <AppLink to="/hesabim/siparislerim">← Tüm siparişlerim</AppLink>

    <div v-if="loading" aria-busy="true"><AppSkeleton height="320px" /></div>
    <EmptyState v-else-if="error" icon="alert" title="Siparişiniz gösterilemedi" :description="error" action-label="Tekrar Dene" @action="load" />
    <EmptyState
      v-else-if="!order"
      icon="package"
      title="Sipariş bulunamadı"
      description="Bu numarayla hesabınıza ait bir sipariş yok."
      action-label="Siparişlerime Dön"
      action-to="/hesabim/siparislerim"
    />
    <template v-else>
      <header class="order-page__header">
        <AppHeading :level="1" size="lg">Sipariş {{ order.id }}</AppHeading>
        <AppBadge :variant="ORDER_STATUSES[order.status].variant">{{ ORDER_STATUSES[order.status].label }}</AppBadge>
      </header>

      <section class="order-page__status">
        <AppHeading :level="2" size="sm">Sipariş durumu</AppHeading>
        <OrderTimeline :entries="order.statusHistory" />
        <ConfirmButton
          v-if="isCancellable(order)"
          label="Siparişi İptal Et"
          question="Sipariş iptal edilsin mi? Bu işlem geri alınamaz."
          confirm-label="Evet, iptal et"
          icon="close"
          :loading="cancelling"
          @confirm="onCancel"
        />
      </section>

      <OrderDetails :order="order" />
    </template>
  </section>
</template>

<style scoped lang="scss">
.order-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);

  &__header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);
  }

  &__status {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-3);
    padding: var(--space-4);
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-md);
  }
}
</style>
