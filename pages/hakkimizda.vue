<script setup lang="ts">
import type { InfoSection } from '~/types'

// SSG: nuxt.config.ts > routeRules
useSeoMeta({
  title: 'Hakkımızda | BKM Kitap Klon',
  description: 'BKM Kitap Klon projesinin amacı, kapsamı ve kullanılan teknolojiler.',
  ogTitle: 'Hakkımızda',
  ogDescription: 'BKM Kitap Klon projesinin amacı, kapsamı ve kullanılan teknolojiler.',
})

const sections: InfoSection[] = [
  {
    id: 'amac',
    title: 'Projenin amacı',
    paragraphs: [
      'Kitap satan bir e-ticaret sitesinin ana sayfadan sipariş onayına kadar olan akışını, modern ön yüz araçlarıyla baştan kurarak öğrenmek.',
      'Tasarımda bkmkitap.com örnek alınmıştır; proje bu siteyle bağlantılı değildir ve logosu, görselleri veya metinleri kullanılmamıştır.',
    ],
  },
  {
    id: 'veriler',
    title: 'Veriler nereden geliyor?',
    paragraphs: [
      'Ürün, yazar ve yayınevi adları kurmacadır. Kapaklar ve afişler proje için üretilmiş çizimlerdir.',
    ],
  },
  {
    id: 'teknoloji',
    title: 'Nasıl çalışıyor?',
    items: [
      'Katalog sayfaları sunucuda işlenir; arama motorları içeriği doğrudan okuyabilir.',
      'Bu sayfa gibi bilgi sayfaları derleme sırasında hazır HTML olarak üretilir.',
      'Sepet, ödeme ve hesap sayfaları yalnızca tarayıcıda çalışır.',
      'Katalog verisi, proje için yazılmış yerel bir API üzerinden gelir.',
    ],
  },
]
</script>

<template>
  <InfoPage
    title="Hakkımızda"
    intro="BKM Kitap Klon, Web Programlama dersi için hazırlanmış, eğitim amaçlı bir kitap mağazası ön yüzüdür. Gerçek bir mağaza değildir; burada satış yapılmaz."
    :sections="sections"
  />
</template>
