<script setup lang="ts">
// İskelet: profil sayfası Adım 15'te tamamlanacak.
const auth = useAuthStore()
</script>

<template>
  <section>
    <AppHeading :level="1" size="lg">Profilim</AppHeading>
    <p>Hoş geldiniz, {{ auth.displayName }}.</p>
  </section>
</template>
