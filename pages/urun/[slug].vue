<script setup lang="ts">
import type { ApiResponse, Product, ProductVariant } from '~/types'

// SSR: ürün, kategori yolu ve ilk yorumlar sunucuda; benzer ürünler tarayıcıda (ekranın altında, SEO'ya katkısı yok)
const route = useRoute()
const slug = computed(() => String(route.params.slug))
const catalog = useCatalogStore()

const [{ data, error }] = await Promise.all([
  useApi<ApiResponse<Product>>(() => `/products/${slug.value}`),
  useAsyncData('category-tree', () => catalog.ensureCategories()),
])

if (error.value || !data.value) {
  const notFound = error.value?.statusCode === 404 || !data.value
  throw createError({
    statusCode: notFound ? 404 : 500,
    statusMessage: notFound ? 'Ürün bulunamadı' : 'Ürün yüklenemedi',
    fatal: true,
  })
}

const product = computed(() => data.value?.data)

const { data: similar, status: similarStatus } = useApi<ApiResponse<Product[]>>(() => `/products/${slug.value}/similar`, {
  query: { limit: 10 },
  server: false,
  lazy: true,
})

// İstek tarayıcıda başlar: o ana kadar ('idle') ve yüklenirken iskelet durur, altındaki içerik zıplamaz
const similarLoading = computed(() => similarStatus.value === 'idle' || similarStatus.value === 'pending')

const crumbs = computed(() => {
  const p = product.value
  if (!p) return []
  const path = p.categoryPath
    .map((s) => catalog.findCategory(s))
    .filter((c) => c !== undefined)
    .map((c) => ({ label: c.name, to: `/kategori/${c.slug}` }))
  return [...path, { label: p.title }]
})

const specs = computed(() => {
  const p = product.value
  if (!p) return []
  const rows: Array<{ label: string; value: string | number }> = [
    { label: 'Tür', value: p.category.name },
    { label: p.type === 'book' ? 'Yayınevi' : 'Marka', value: p.publisher.name },
  ]
  const b = p.bookDetails
  if (b) {
    rows.push(
      { label: 'Kapak', value: b.coverType },
      { label: 'Sayfa sayısı', value: b.pageCount },
      { label: 'ISBN', value: b.isbn },
      { label: 'Basım yılı', value: p.publishedAt.slice(0, 4) },
      { label: 'Kâğıt tipi', value: b.paperType },
      { label: 'Dil', value: b.language },
      { label: 'Boyut', value: b.dimensions },
    )
  } else {
    rows.push({ label: 'Piyasaya çıkış', value: formatDate(p.publishedAt) })
  }
  return rows
})

// Seçili varyant: sabit alt çubuk da aynı fiyatı/stoku göstersin
const variant = ref<ProductVariant>()
const buyBox = ref<{ add: () => void } | null>(null)
const stickyProduct = computed(() => {
  const p = product.value
  if (!p) return undefined
  return { ...p, price: roundPrice(p.price + (variant.value?.priceDelta ?? 0)), stock: variant.value?.stock ?? p.stock }
})

// Asıl "Sepete Ekle" alanı ekrandan çıkınca sabit alt çubuk görünür
const buyArea = ref<HTMLElement | null>(null)
const stickyVisible = ref(false)
let observer: IntersectionObserver | null = null
onMounted(() => {
  if (product.value) catalog.addRecentlyViewed(product.value)
  if (!buyArea.value) return
  observer = new IntersectionObserver(([entry]) => {
    // Yalnızca alan ekranın üstünde kaldığında (aşağı kaydırılınca) göster
    stickyVisible.value = !!entry && !entry.isIntersecting && entry.boundingClientRect.top < 0
  })
  observer.observe(buyArea.value)
})
onBeforeUnmount(() => observer?.disconnect())

const reviewSection = ref<{ write: () => Promise<void> } | null>(null)

// --- SEO: başlık, açıklama, Open Graph ve Product yapılandırılmış verisi (JSON-LD) ---
const description = computed(() => product.value?.description.slice(0, 160) ?? '')
const config = useRuntimeConfig()
const siteUrl = computed(() => config.public.siteUrl.replace(/\/$/, ''))
useSeoMeta({
  title: () => `${product.value?.title ?? 'Ürün'} | BKM Kitap Klon`,
  description,
  ogTitle: () => product.value?.title ?? '',
  ogDescription: description,
  ogType: 'website',
  ogImage: () => (product.value?.images[0] ? `${siteUrl.value}${product.value.images[0]}` : undefined),
})

useHead({
  script: [
    {
      type: 'application/ld+json',
      // "<" karakteri \u003c olarak kaçırılır: veri içindeki bir kapanış etiketi betiği erken bitiremez
      innerHTML: () => {
        const p = product.value
        if (!p) return ''
        return JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: p.title,
          description: p.description,
          image: p.images.map((i) => `${siteUrl.value}${i}`),
          sku: p.id,
          ...(p.bookDetails ? { gtin13: p.bookDetails.isbn.replace(/-/g, '') } : {}),
          brand: { '@type': 'Brand', name: p.publisher.name },
          aggregateRating: p.reviewCount
            ? { '@type': 'AggregateRating', ratingValue: p.rating, reviewCount: p.reviewCount }
            : undefined,
          offers: {
            '@type': 'Offer',
            priceCurrency: 'TRY',
            price: p.price.toFixed(2),
            availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          },
        }).replace(/</g, '\\u003c')
      },
    },
  ],
})
</script>

<template>
  <div v-if="product" class="product-page">
    <Breadcrumb :items="crumbs" />

    <div class="product-page__top">
      <ProductGallery :images="product.images" :title="product.title" class="product-page__gallery" />
      <div ref="buyArea">
        <ProductBuyBox ref="buyBox" v-model:variant="variant" :product="product" @write-review="reviewSection?.write()" />
      </div>
    </div>

    <SpecTable :rows="specs" title="Ürün Bilgileri" />

    <section class="product-page__desc" aria-labelledby="aciklama-baslik">
      <AppHeading id="aciklama-baslik" :level="2" variant="section">Ürün Açıklaması</AppHeading>
      <p>{{ product.description }}</p>
    </section>

    <ProductReviews ref="reviewSection" :product="product" />

    <section v-if="similarLoading || similar?.data.length" class="product-page__similar">
      <AppHeading :level="2" variant="section">Benzer Ürünler</AppHeading>
      <ProductCarousel :products="similar?.data ?? []" :loading="similarLoading" label="Benzer ürünler" />
    </section>

    <StickyAddToCartBar v-if="stickyProduct" :product="stickyProduct" :visible="stickyVisible" @add="buyBox?.add()" />
  </div>
</template>

<style scoped lang="scss">
.product-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  padding: var(--space-4) 0 var(--space-10);

  &__top {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-6);

    @include tablet {
      grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
      align-items: start;
    }
    @include desktop {
      gap: var(--space-10);
    }
  }

  // Mobilde kapak ekranı kaplamasın: ürün adı ve fiyat ilk ekranda görünsün
  &__gallery {
    width: 100%;
    max-width: 260px;
    margin: 0 auto;

    @include tablet {
      max-width: none;
    }
  }

  &__desc {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    padding: var(--space-6);
    border-radius: var(--radius-lg);
    background: var(--color-bg-soft);

    p {
      margin: 0;
      line-height: 1.8;
      white-space: pre-line;
    }
  }

  &__similar {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }
}
</style>
