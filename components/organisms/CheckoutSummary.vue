<script setup lang="ts">
/** Ödeme adımlarının yanındaki özet: sepetteki ürünler (salt okunur), kargo ve toplam. */
const cart = useCartStore()
const checkout = useCheckoutStore()
</script>

<template>
  <aside class="checkout-summary" aria-labelledby="checkout-summary-title">
    <header class="checkout-summary__header">
      <AppHeading id="checkout-summary-title" :level="2" size="md">Sipariş Özeti</AppHeading>
      <AppLink to="/sepet" variant="underline">Düzenle</AppLink>
    </header>
    <ul class="checkout-summary__items" tabindex="0" aria-label="Siparişteki ürünler">
      <li v-for="item in cart.items" :key="`${item.productId}-${item.variantId ?? ''}`">
        <CartLineItem :item="item" compact readonly />
      </li>
    </ul>
    <OrderTotals
      :subtotal="cart.subtotal"
      :discount="cart.savings"
      :shipping-fee="checkout.shippingMethod ? checkout.shippingFee : null"
      :total="checkout.total"
    />
  </aside>
</template>

<style scoped lang="scss">
.checkout-summary {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);
  border-radius: var(--radius-lg);
  background: var(--color-bg);
  box-shadow: var(--shadow-header-btn);

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__items {
    max-height: 320px;
    overflow-y: auto;
  }
}
</style>
