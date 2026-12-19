<script setup lang="ts">
// Tanımsız tüm adresler. Sunucu yanıtı gerçek 404 koduyla döner (arama motorları sayfayı dizine eklemesin).
const event = useRequestEvent()
if (event) setResponseStatus(event, 404)

useSeoMeta({ title: 'Sayfa bulunamadı | BKM Kitap Klon', robots: 'noindex' })
</script>

<template>
  <ErrorPanel
    :code="404"
    title="Aradığınız sayfayı bulamadık"
    description="Adres yanlış yazılmış ya da sayfa kaldırılmış olabilir. Ana sayfadan devam edebilir veya kategorilere göz atabilirsiniz."
  >
    <template #actions>
      <AppButton to="/kategoriler" variant="outline" size="lg" icon-left="grid">Kategoriler</AppButton>
    </template>
  </ErrorPanel>
</template>
