<script setup lang="ts">
import type { NuxtError } from '#app'

/**
 * Nuxt hata sayfası: detay sayfalarındaki createError (olmayan ürün, yazar...) ve beklenmeyen hatalar.
 * Tanımsız adresler buraya değil pages/[...slug].vue'ya düşer.
 */
const props = defineProps<{ error: NuxtError }>()

const code = computed(() => props.error.statusCode ?? 500)
const notFound = computed(() => code.value === 404)

// Ham hata metni (yığın izi, İngilizce iletiler) kullanıcıya gösterilmez; 404'te yalnızca kendi createError başlığımız
const title = computed(() => {
  if (!notFound.value) return 'Bir şeyler ters gitti'
  const own = props.error.statusMessage
  return own?.endsWith('bulunamadı') ? own : 'Aradığınız sayfayı bulamadık'
})
const description = computed(() =>
  notFound.value
    ? 'Bağlantı eski olabilir ya da içerik kaldırılmış olabilir. Ana sayfadan devam edebilir veya arama yapabilirsiniz.'
    : 'Sayfa şu anda yüklenemiyor. Birkaç dakika sonra tekrar deneyin.',
)

useSeoMeta({ title: () => `${title.value} | BKM Kitap Klon`, robots: 'noindex' })

function retry(): void {
  reloadNuxtApp({ force: true })
}
</script>

<template>
  <NuxtLayout name="default">
    <ErrorPanel :code="code" :title="title" :description="description">
      <template #actions>
        <AppButton v-if="notFound" to="/kategoriler" variant="outline" size="lg" icon-left="grid">Kategoriler</AppButton>
        <AppButton v-else variant="outline" size="lg" @click="retry">Tekrar dene</AppButton>
      </template>
    </ErrorPanel>
  </NuxtLayout>
</template>
