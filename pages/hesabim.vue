<script setup lang="ts">
// Hesabım alanı (iç içe rota).
definePageMeta({ layout: 'account', middleware: 'auth' })
useSeoMeta({ title: 'Hesabım', robots: 'noindex' })
</script>

<template>
  <NuxtPage />
</template>
