<script setup lang="ts">
import type { InfoSection } from '~/types'

// SSG: nuxt.config.ts > routeRules
useSeoMeta({
  title: 'Kullanım Koşulları | BKM Kitap Klon',
  description: 'Eğitim amaçlı BKM Kitap Klon sitesinin kullanım koşulları.',
  ogTitle: 'Kullanım Koşulları',
  ogDescription: 'Eğitim amaçlı BKM Kitap Klon sitesinin kullanım koşulları.',
})

const sections: InfoSection[] = [
  {
    id: 'nitelik',
    title: 'Sitenin niteliği',
    paragraphs: [
      'BKM Kitap Klon bir dönem projesidir. Ticari faaliyet yürütmez; verilen siparişler gerçek değildir ve teslim edilmez.',
    ],
  },
  {
    id: 'uyelik',
    title: 'Üyelik',
    items: [
      'Gerçek hesaplarınızda kullandığınız bir şifreyi burada kullanmayın.',
      'Hesabınızın güvenliğinden ve girdiğiniz bilgilerden siz sorumlusunuz.',
    ],
  },
  {
    id: 'fiyat',
    title: 'Fiyat ve stok bilgileri',
    paragraphs: [
      'Fiyatlar, stok adetleri, kampanyalar ve yorumlar kurmacadır; herhangi bir satış taahhüdü oluşturmaz.',
    ],
  },
  {
    id: 'icerik',
    title: 'İçerik ve fikrî haklar',
    paragraphs: [
      'Çizimler ve metinler bu proje için hazırlanmıştır. Adı geçen markaların hakları sahiplerine aittir.',
    ],
  },
  {
    id: 'yorumlar',
    title: 'Yorum kuralları',
    items: [
      'Hakaret, nefret söylemi veya kişisel bilgi içeren yorum yazmayın.',
      'Kitabın sonunu açık eden bilgileri belirtmeden paylaşmayın.',
    ],
  },
]
</script>

<template>
  <InfoPage
    title="Kullanım Koşulları"
    intro="Siteyi kullanırken aşağıdaki noktaları göz önünde bulundurun. Metin eğitim amaçlıdır, hukuki bir sözleşme değildir."
    :sections="sections"
    show-toc
  />
</template>
