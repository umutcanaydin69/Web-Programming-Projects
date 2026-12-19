<script setup lang="ts">
// İskelet: giriş formu Adım 12'de (Firebase Auth) eklenecek.
definePageMeta({ layout: 'auth', middleware: 'guest' })
useSeoMeta({ title: 'Giriş Yap', robots: 'noindex' })
</script>

<template>
  <section>
    <AppHeading :level="1" size="lg">Giriş Yap</AppHeading>
    <p>Giriş formu Adım 12'de eklenecek.</p>
  </section>
</template>
