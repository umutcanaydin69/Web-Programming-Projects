<script setup lang="ts">
// Ödeme akışı (iç içe rota): /odeme/adres → /odeme/kargo → /odeme/odeme.
// Middleware sırası önemli: önce giriş, sonra dolu sepet, sonra adım sırası.
definePageMeta({ layout: 'checkout', middleware: ['auth', 'cart-not-empty', 'checkout-step'] })
useSeoMeta({ title: 'Ödeme', robots: 'noindex' })
</script>

<template>
  <NuxtPage />
</template>
