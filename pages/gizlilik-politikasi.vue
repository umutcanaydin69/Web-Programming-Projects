<script setup lang="ts">
import type { InfoSection } from '~/types'

// SSG: nuxt.config.ts > routeRules
useSeoMeta({
  title: 'Gizlilik Politikası | BKM Kitap Klon',
  description: 'Hangi verilerin nerede tutulduğu ve nasıl silinebileceği.',
  ogTitle: 'Gizlilik Politikası',
  ogDescription: 'Hangi verilerin nerede tutulduğu ve nasıl silinebileceği.',
})

const sections: InfoSection[] = [
  {
    id: 'tarayici',
    title: 'Tarayıcınızda tutulan veriler',
    paragraphs: [
      'Aşağıdaki bilgiler yalnızca kendi tarayıcınızda saklanır:',
    ],
    items: [
      'Sepetiniz ve favorileriniz',
      'Son baktığınız ürünler',
      'Ödeme adımlarındaki adres ve kargo seçiminiz (sekme kapanınca silinir)',
    ],
  },
  {
    id: 'kart',
    title: 'Kart bilgileri',
    paragraphs: [
      'Ödeme adımı bir benzetimdir, gerçek tahsilat yapılmaz. Kart bilgisi hiçbir yere kaydedilmez. Yine de gerçek kart bilgilerinizi girmeyin.',
    ],
  },
  {
    id: 'iletisim-formu',
    title: 'İletişim formu',
    paragraphs: [
      'Gönderdiğiniz mesaj yalnızca biçim açısından denetlenir; veritabanına veya kayıt dosyasına yazılmaz.',
    ],
  },
  {
    id: 'izleme',
    title: 'Çerezler ve izleme',
    paragraphs: [
      'Reklam veya analiz amaçlı izleme kodu kullanılmaz.',
    ],
  },
  {
    id: 'silme',
    title: 'Verilerinizi silmek',
    paragraphs: [
      'Tarayıcınızın ayarlarından bu sitenin verilerini temizlediğinizde sepet, favori ve geçmiş bilgileriniz silinir.',
    ],
  },
]
</script>

<template>
  <InfoPage
    title="Gizlilik Politikası"
    intro="Bu metin eğitim projesi için hazırlanmıştır ve hukuki bir belge değildir. Aşağıda uygulamanın verilerinizle gerçekte ne yaptığı anlatılır."
    :sections="sections"
    show-toc
  />
</template>
