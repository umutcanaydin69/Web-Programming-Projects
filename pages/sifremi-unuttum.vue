<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: 'guest' })
useSeoMeta({ title: 'Şifremi Unuttum | BKM Kitap Klon', robots: 'noindex' })
</script>

<template>
  <section class="reset-page">
    <AppHeading :level="1" size="lg">Şifremi Unuttum</AppHeading>
    <p>E-posta adresinizi yazın, şifrenizi yenilemeniz için bir bağlantı gönderelim.</p>
    <PasswordResetForm />
  </section>
</template>

<style scoped lang="scss">
.reset-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
</style>
