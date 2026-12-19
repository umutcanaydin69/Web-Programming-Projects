<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: 'guest' })
useSeoMeta({ title: 'Giriş Yap | BKM Kitap Klon', robots: 'noindex' })

const route = useRoute()
const toast = useToast()

// Sekme değişince dönülecek adres (ör. /odeme/adres) kaybolmasın
const query = computed(() => (typeof route.query.redirect === 'string' ? { redirect: route.query.redirect } : {}))

async function onSuccess(): Promise<void> {
  toast.success('Tekrar hoş geldiniz!')
  await navigateTo(safeRedirect(route.query.redirect, '/hesabim'), { replace: true })
}
</script>

<template>
  <section>
    <h1 class="visually-hidden">Giriş Yap</h1>
    <AuthTabs :login-to="{ path: '/giris', query }" :register-to="{ path: '/uye-ol', query }" />
    <LoginForm @success="onSuccess" />
  </section>
</template>
