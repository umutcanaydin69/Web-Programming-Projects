<script setup lang="ts">
import type { Order } from '~/types'

/** Siparişin adres, kargo, ödeme, ürün ve tutar bilgileri: sipariş onayı ve sipariş detayı ortak kullanır. */
interface Props {
  order: Order
}

const props = defineProps<Props>()

const paymentLabel = computed(() => {
  const label = PAYMENT_METHODS.find((m) => m.id === props.order.paymentMethod)?.label ?? ''
  return props.order.cardLast4 ? `${label} (•••• ${props.order.cardLast4})` : label
})
</script>

<template>
  <div class="order-details">
    <div class="order-details__grid">
      <section>
        <AppHeading :level="2" size="sm">{{ order.pickupStore ? 'Teslim alınacak mağaza' : 'Teslimat adresi' }}</AppHeading>
        <p v-if="order.pickupStore">{{ order.pickupStore }}</p>
        <p v-else class="order-details__address">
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

    <p v-if="order.paymentMethod === 'transfer' && order.status !== 'cancelled'" class="order-details__notice">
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
  </div>
</template>

<style scoped lang="scss">
.order-details {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);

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
