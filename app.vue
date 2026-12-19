<script setup lang="ts">
// Modallar layout'lardan bağımsızdır: giriş modalı ödeme düzeninde de açılabilmeli
const ui = useUiStore()
const route = useRoute()

// Sayfa değişince açık menü, çekmece ve modallar kapansın
watch(() => route.fullPath, () => ui.closeOverlays())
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
