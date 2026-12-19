<script setup lang="ts">
// İskelet: sepet sayfası Adım 13'te tamamlanacak.
useSeoMeta({ title: 'Sepetim', robots: 'noindex' })
const cart = useCartStore()
</script>

<template>
  <section class="cart-page">
    <AppHeading :level="1" size="lg">Sepetim</AppHeading>
    <EmptyState v-if="cart.isEmpty" icon="cart" title="Sepetiniz boş" description="Sepet sayfası Adım 13'te tamamlanacak." />
    <p v-else>Sepette {{ cart.count }} ürün var. <AppLink to="/odeme/adres">Ödemeye geç</AppLink></p>
  </section>
</template>

<style scoped lang="scss">
.cart-page {
  padding-block: var(--space-6);
}
</style>
