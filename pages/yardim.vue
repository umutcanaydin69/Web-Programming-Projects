<script setup lang="ts">
import type { FaqGroup } from '~/types'

// SSG: nuxt.config.ts > routeRules
useSeoMeta({
  title: 'Yardım ve SSS | BKM Kitap Klon',
  description: 'Sipariş, kargo, ödeme, iade ve üyelik hakkında sıkça sorulan sorular.',
  ogTitle: 'Yardım ve SSS',
  ogDescription: 'Sipariş, kargo, ödeme, iade ve üyelik hakkında sıkça sorulan sorular.',
})

const groups: FaqGroup[] = [
  {
    id: 'siparis',
    title: 'Sipariş ve kargo',
    items: [
      { question: 'Nasıl sipariş veririm?', answer: 'Ürünü sepete ekleyin, sepetten ödemeye geçin; adres, kargo ve ödeme adımlarını tamamlayın. Bu bir eğitim projesi olduğu için sipariş gerçekte gönderilmez.' },
      { question: 'Sepetim sayfayı kapatınca silinir mi?', answer: 'Hayır. Sepetiniz ve favorileriniz tarayıcınızda saklanır, aynı tarayıcıyla döndüğünüzde yerinde durur.' },
      { question: 'Stokta olmayan ürünü alabilir miyim?', answer: 'Tükenen ürünler sepete eklenemez. Listelerde yalnızca stoktakileri görmek için stok filtresini kullanabilirsiniz.' },
    ],
  },
  {
    id: 'odeme',
    title: 'Ödeme',
    items: [
      { question: 'Kart bilgilerim kaydediliyor mu?', answer: 'Hayır. Ödeme adımı bir benzetimdir ve kart bilgisi hiçbir yere yazılmaz. Gerçek kart bilgilerinizi girmeyin.' },
      { question: 'İndirimli fiyat ne zaman uygulanır?', answer: 'Ürün sayfasında gördüğünüz fiyat indirimli fiyattır; sepette ayrıca bir işlem yapmanız gerekmez.' },
    ],
  },
  {
    id: 'iade',
    title: 'İade ve değişim',
    items: [
      { question: 'Ürünü kaç gün içinde iade edebilirim?', answer: 'Örnek mağaza koşullarına göre teslimattan itibaren 14 gün içinde iade talebi oluşturabilirsiniz.' },
      { question: 'Hasarlı ürün gelirse ne yapmalıyım?', answer: 'Paketi teslim almadan tutanak tutturun ve iletişim formundan bize yazın.' },
    ],
  },
  {
    id: 'uyelik',
    title: 'Üyelik',
    items: [
      { question: 'Üye olmadan alışveriş yapabilir miyim?', answer: 'Ürünleri gezebilir, sepete ve favorilere ekleyebilirsiniz. Ödemeye geçmek için giriş yapmanız gerekir.' },
      { question: 'Şifremi unuttum, ne yapmalıyım?', answer: 'Giriş sayfasındaki “Şifremi unuttum” bağlantısından e-posta adresinizi yazarak sıfırlama isteyebilirsiniz.' },
    ],
  },
]

// Arama motorları için SSS yapılandırılmış verisi. "<" kaçırılır ki metin betik etiketini kapatamasın.
useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: groups.flatMap((group) =>
          group.items.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: { '@type': 'Answer', text: item.answer },
          })),
        ),
      }).replace(/</g, '\\u003c'),
    },
  ],
})
</script>

<template>
  <InfoPage title="Yardım ve SSS" intro="Aradığınız yanıtı aşağıda bulamazsanız iletişim sayfasından bize yazabilirsiniz.">
    <FaqList :groups="groups" />
  </InfoPage>
</template>
