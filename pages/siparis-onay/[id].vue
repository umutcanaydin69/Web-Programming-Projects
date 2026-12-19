<script setup lang="ts">
import type { Order } from '~/types'

// Sipariş onayı (CSR). Sipariş Firestore'dan okunur; sayfa yenilense de, bağlantı saklansa da açılır.
definePageMeta({ layout: 'checkout', middleware: 'auth' })
useSeoMeta({ title: 'Sipariş Onayı | BKM Kitap Klon', robots: 'noindex' })

const route = useRoute()
const { getOrder } = useOrders()

const order = ref<Order | null>(null)
const loading = ref(true)
const loadError = ref('')

async function load(): Promise<void> {
  loading.value = true
  loadError.value = ''
  try {
    order.value = await getOrder(String(route.params.id))
  } catch (error) {
    loadError.value = getFirebaseErrorMessage(error, 'Siparişiniz yüklenemedi.')
  } finally {
    loading.value = false
  }
}
void load()

const paymentLabel = computed(() => {
  const label = PAYMENT_METHODS.find((m) => m.id === order.value?.paymentMethod)?.label ?? ''
  return order.value?.cardLast4 ? `${label} (•••• ${order.value.cardLast4})` : label
})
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

      <div class="order-done__grid">
        <section>
          <AppHeading :level="2" size="sm">{{ order.pickupStore ? 'Teslim alınacak mağaza' : 'Teslimat adresi' }}</AppHeading>
          <p v-if="order.pickupStore">{{ order.pickupStore }}</p>
          <p v-else class="order-done__address">
            {{ order.address.fullName }}<br />
            {{ order.address.line }}<br />
            {{ order.address.district }} / {{ order.address.city }} {{ order.address.postalCode }}<br />
            {{ order.address.phone }}
          </p>
        </section>
        <section>
          <AppHeading :level="2" size="sm">Kargo ve ödeme</AppHeading>
          <p>{{ order.shippingMethod.label }} ({{ order.shippingMethod.estimatedDays }})</p>
          <p>{{ paymentLabel }}</p>
        </section>
      </div>

      <p v-if="order.paymentMethod === 'transfer'" class="order-done__notice">
        Gerçek bir mağazada banka bilgileri burada yer alırdı. Bu bir eğitim projesidir, lütfen ödeme yapmayın.
      </p>

      <section>
        <AppHeading :level="2" size="sm">Ürünler</AppHeading>
        <ul>
          <li v-for="item in order.items" :key="`${item.productId}-${item.variantId ?? ''}`">
            <CartLineItem :item="item" compact readonly />
          </li>
        </ul>
      </section>
      <OrderTotals :subtotal="order.subtotal" :discount="order.discount" :shipping-fee="order.shippingFee" :total="order.total" />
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

  &__address {
    overflow-wrap: anywhere;
  }

  &__grid {
    display: grid;
    gap: var(--space-4);

    @include tablet {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  &__notice {
    padding: var(--space-3);
    border-radius: var(--radius-md);
    background: var(--color-primary-soft);
  }
}
</style>
