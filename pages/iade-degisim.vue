<script setup lang="ts">
import type { InfoSection } from '~/types'

// SSG: nuxt.config.ts > routeRules
useSeoMeta({
  title: 'İade ve Değişim | BKM Kitap Klon',
  description: 'Örnek iade ve değişim koşulları, adımları ve iade edilemeyen ürünler.',
  ogTitle: 'İade ve Değişim',
  ogDescription: 'Örnek iade ve değişim koşulları, adımları ve iade edilemeyen ürünler.',
})

const sections: InfoSection[] = [
  {
    id: 'sure',
    title: 'İade süresi',
    paragraphs: [
      'Ürünü teslim aldığınız günden itibaren 14 gün içinde iade talebi oluşturabilirsiniz.',
    ],
  },
  {
    id: 'kosullar',
    title: 'İade koşulları',
    items: [
      'Ürün kullanılmamış ve yeniden satılabilir durumda olmalıdır.',
      'Varsa koruyucu ambalajı açılmamış olmalıdır.',
      'Set hâlinde satılan ürünler eksiksiz gönderilmelidir.',
    ],
  },
  {
    id: 'adimlar',
    title: 'Nasıl iade ederim?',
    items: [
      'İletişim formunda konu olarak “İade ve değişim” seçin ve sipariş numaranızı yazın.',
      'Size iletilen kargo koduyla paketi gönderin.',
      'Ürün incelendikten sonra ödeme, kullandığınız yönteme iade edilir.',
    ],
  },
  {
    id: 'istisnalar',
    title: 'İade edilemeyen ürünler',
    items: [
      'Ambalajı açılmış yazılım, film ve müzik ürünleri',
      'Kişiye özel hazırlanan ürünler',
      'Süreli yayınlar',
    ],
  },
  {
    id: 'hasarli',
    title: 'Hasarlı veya yanlış ürün',
    paragraphs: [
      'Paket hasarlı geldiyse teslim almadan tutanak tutturun. Yanlış ya da kusurlu ürünlerde değişim ve kargo ücretsizdir.',
    ],
  },
]
</script>

<template>
  <InfoPage
    title="İade ve Değişim"
    intro="Buradaki koşullar örnek bir mağaza senaryosu için yazılmıştır; projede gerçek satış veya iade yapılmaz."
    :sections="sections"
    show-toc
  />
</template>
