<script setup lang="ts">
import { FREE_SHIPPING_THRESHOLD } from '~/stores/cart'

/** Sepet sayfasının sağındaki özet: liste toplamı, kazanç, ara toplam, ücretsiz kargo durumu ve ödemeye geçiş. */
const cart = useCartStore()
const auth = useAuthStore()
</script>

<template>
  <section class="cart-summary" aria-labelledby="cart-summary-title">
    <AppHeading id="cart-summary-title" :level="2" size="md">Sipariş Özeti</AppHeading>

    <dl class="cart-summary__rows">
      <div class="cart-summary__row">
        <dt>Ürünler ({{ cart.count }} adet)</dt>
        <dd><AppPrice :value="cart.listTotal" size="sm" /></dd>
      </div>
      <div v-if="cart.savings > 0" class="cart-summary__row cart-summary__row--saving">
        <dt>Kazancınız</dt>
        <dd>−<AppPrice :value="cart.savings" variant="success" size="sm" /></dd>
      </div>
      <div class="cart-summary__row cart-summary__row--total">
        <dt>Ara toplam</dt>
        <dd><AppPrice :value="cart.subtotal" size="lg" /></dd>
      </div>
    </dl>

    <FreeShippingBar :remaining="cart.remainingForFreeShipping" :threshold="FREE_SHIPPING_THRESHOLD" />

    <AppButton to="/odeme/adres" block uppercase size="lg" icon-right="chevron-right">Ödemeye Geç</AppButton>
    <p class="cart-summary__note">
      Kargo yöntemi ve ücreti ödeme adımında belirlenir.
      <template v-if="auth.ready && !auth.isLoggedIn">Devam etmek için giriş yapmanız istenir; sepetiniz korunur.</template>
    </p>
  </section>
</template>

<style scoped lang="scss">
.cart-summary {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);
  border-radius: var(--radius-lg);
  background: var(--color-bg);
  box-shadow: var(--shadow-header-btn);

  &__rows {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    margin: 0;
  }

  &__row {
    display: flex;
    align-items: center;
    justify-content: space-between;

    dd {
      margin: 0;
    }

    &--saving {
      color: var(--color-success-dark);
    }

    &--total {
      padding-top: var(--space-3);
      border-top: 1px solid var(--color-border);
      font-weight: var(--font-weight-semibold);
    }
  }

  &__note {
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
  }
}
</style>
