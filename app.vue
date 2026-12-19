<script setup lang="ts">
// Modallar layout'lardan bağımsızdır: giriş modalı ödeme düzeninde de açılabilmeli
const ui = useUiStore()
const route = useRoute()

// Sayfa değişince açık menü, çekmece ve modallar kapansın
watch(() => route.fullPath, () => ui.closeOverlays())

// Her sayfada aynı olan Open Graph etiketleri; başlık ve açıklamayı sayfanın kendi useSeoMeta'sı verir
const { siteUrl } = useRuntimeConfig().public
useSeoMeta({
  ogSiteName: 'BKM Kitap Klon',
  ogType: 'website',
  ogLocale: 'tr_TR',
  ogUrl: () => `${siteUrl}${route.path}`,
})
</script>

<template>
  <!-- Sayfa verisi beklenirken üstte ince ilerleme çubuğu -->
  <NuxtLoadingIndicator color="var(--color-primary)" error-color="var(--color-primary-dark)" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <LoginModal />
  <QuickViewModal />
</template>
