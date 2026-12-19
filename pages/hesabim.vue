<script setup lang="ts">
// Hesabım alanı (iç içe rota). Alt sayfalar Adım 15'te eklenecek.
definePageMeta({ layout: 'account', middleware: 'auth' })
useSeoMeta({ title: 'Hesabım', robots: 'noindex' })
</script>

<template>
  <NuxtPage />
</template>
