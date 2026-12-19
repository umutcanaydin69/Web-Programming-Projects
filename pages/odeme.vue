<script setup lang="ts">
// Ödeme akışı (iç içe rota): /odeme/adres → /odeme/kargo → /odeme/odeme.
// Middleware sırası önemli: önce giriş, sonra dolu sepet, sonra adım sırası.
definePageMeta({ layout: 'checkout', middleware: ['auth', 'cart-not-empty', 'checkout-step'] })
useSeoMeta({ title: 'Ödeme | BKM Kitap Klon', robots: 'noindex' })
</script>

<template>
  <div class="checkout-page">
    <div class="checkout-page__main"><NuxtPage /></div>
    <CheckoutSummary />
  </div>
</template>

<style scoped lang="scss">
.checkout-page {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-5);

  @include tablet {
    grid-template-columns: minmax(0, 1fr) 300px;
    align-items: start;
  }

  @include desktop {
    grid-template-columns: minmax(0, 1fr) 360px;
  }

  &__main {
    padding: var(--space-5);
    border-radius: var(--radius-lg);
    background: var(--color-bg);
    box-shadow: var(--shadow-header-btn);
  }
}
</style>
