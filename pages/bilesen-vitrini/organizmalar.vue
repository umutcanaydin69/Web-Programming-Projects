<script setup lang="ts">
import type { ActiveFilters, ApiResponse, CartItem, HomeData, PaginatedResponse, Product, ProductListResponse, Review, ReviewSort } from '~/types'

// Bileşen vitrini · Organizmalar. Organizmalar gerçek API verisiyle gösterilir (Express, port 3001).
useSeoMeta({ title: 'Bileşen Vitrini · Organizmalar', robots: 'noindex, nofollow' })

const { apiBase } = useRuntimeConfig().public
const ui = useUiStore()

const [{ data: homeRes }, { data: listRes }] = await Promise.all([
  useFetch<ApiResponse<HomeData>>('/home', { baseURL: apiBase, key: 'showcase-home' }),
  useFetch<ProductListResponse>('/products', { baseURL: apiBase, key: 'showcase-facets', query: { limit: 1 } }),
])
const home = computed(() => homeRes.value?.data)

// --- Layout önizleme: aynı sayfa 4 layout ile görüntülenebilir ---
const layouts = [
  { name: 'default', label: 'default' },
  { name: 'auth', label: 'auth' },
  { name: 'checkout', label: 'checkout' },
  { name: 'account', label: 'account' },
] as const
const activeLayout = ref<(typeof layouts)[number]['name']>('default')
function previewLayout(name: (typeof layouts)[number]['name']): void {
  activeLayout.value = name
  setPageLayout(name)
}
onBeforeRouteLeave(() => setPageLayout('default'))

// --- Ürün vitrini (sekmeli) ---
const showcaseTab = ref('bestSellers')
const showcaseTabs = [
  { key: 'bestSellers', label: 'Çok Satanlar' },
  { key: 'newArrivals', label: 'Yeni Çıkanlar' },
  { key: 'discounted', label: 'İndirimdekiler' },
]
const tabProducts = computed<Product[]>(() => {
  const h = home.value
  if (!h) return []
  return showcaseTab.value === 'newArrivals' ? h.newArrivals : showcaseTab.value === 'discounted' ? h.discounted : h.bestSellers
})

// --- Sepet/favori olayları (Adım 13'te store'a bağlanacak) ---
const favoriteIds = ref<string[]>([])
function toggleFavorite(p: Product): void {
  const has = favoriteIds.value.includes(p.id)
  favoriteIds.value = has ? favoriteIds.value.filter((id) => id !== p.id) : [...favoriteIds.value, p.id]
  ui.showToast({ type: 'info', message: has ? `"${p.title}" favorilerden çıkarıldı.` : `"${p.title}" favorilere eklendi.` })
}
function addToCart(p: Product): void {
  ui.showToast({ type: 'success', title: 'Sepete eklendi', message: `"${p.title}" sepetinize eklendi.` })
}

const gridLoading = ref(false)

// --- Filtre paneli ---
const filters = ref<ActiveFilters>({ publishers: [], authors: [], inStock: false })
const facets = computed(() => listRes.value?.facets)

// --- Ürün detay parçaları ---
const detailProduct = computed(() => home.value?.bestSellers[0])
const stickyVisible = ref(false)
const reviewSort = ref<ReviewSort>('newest')
const reviewLimit = ref(3)
const { data: reviewRes, status: reviewStatus } = await useFetch<PaginatedResponse<Review>>(
  () => `/products/${detailProduct.value?.slug ?? 'yok'}/reviews`,
  { baseURL: apiBase, query: { sort: reviewSort, limit: reviewLimit } },
)

// --- Mini sepet örneği ---
const demoItems = computed<CartItem[]>(() =>
  (home.value?.discounted ?? []).slice(0, 2).map((p, i) => ({
    productId: p.id,
    slug: p.slug,
    title: p.title,
    image: p.images[0] ?? '',
    price: p.price,
    listPrice: p.listPrice,
    quantity: i + 1,
    stock: p.stock,
  })),
)
const demoCartOpen = ref(false)
</script>

<template>
  <div class="showcase">
    <p class="showcase__intro">
      19 organizma. Molekül ve atomları birleştirir; store (ui) ve API verisi kullanabilir. Aşağıdaki veriler Express
      API'den gelir.
    </p>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">Layout'lar (4)</AppHeading>
      <p class="showcase__note">
        Header, footer, mobil sekme çubuğu, mini sepet ve bildirimler <code>default</code> layout'ta. Aşağıdan bu sayfayı
        başka bir layout ile görüntüleyebilirsiniz (sayfadan çıkınca default'a döner).
      </p>
      <div class="showcase__row">
        <AppButton
          v-for="l in layouts"
          :key="l.name"
          :variant="activeLayout === l.name ? 'primary' : 'outline'"
          size="sm"
          @click="previewLayout(l.name)"
        >
          {{ l.label }}
        </AppButton>
      </div>
    </section>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">HeroCarousel</AppHeading>
      <HeroCarousel v-if="home" :banners="home.banners" />
    </section>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">ProductCarousel + ProductCard</AppHeading>
      <TabSwitcher v-model="showcaseTab" :tabs="showcaseTabs" label="Ürün vitrini" id-prefix="vitrin" />
      <div :id="`vitrin-panel-${showcaseTab}`" role="tabpanel">
        <ProductCarousel
          :products="tabProducts"
          label="Ürün vitrini"
          :favorite-ids="favoriteIds"
          @add-to-cart="addToCart"
          @toggle-favorite="toggleFavorite"
        />
      </div>
    </section>

    <section class="showcase__section">
      <div class="showcase__row showcase__row--between">
        <AppHeading :level="2" size="md">ProductGrid</AppHeading>
        <AppCheckbox v-model="gridLoading">Yükleniyor durumu</AppCheckbox>
      </div>
      <ProductGrid
        :products="home?.discounted.slice(0, 8) ?? []"
        :loading="gridLoading"
        :favorite-ids="favoriteIds"
        :eager-count="0"
        @add-to-cart="addToCart"
        @toggle-favorite="toggleFavorite"
      />
    </section>

    <section class="showcase__section">
      <PublisherLogoSlider v-if="home" :publishers="home.featuredPublishers" />
    </section>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">AdvantagesStrip</AppHeading>
      <AdvantagesStrip />
    </section>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">FilterSidebar</AppHeading>
      <div class="showcase__split">
        <FilterSidebar
          v-if="facets"
          :facets="facets"
          :filters="filters"
          active-category="roman"
          :category-link="(slug) => `/kategori/${slug}`"
          @apply="filters = $event"
        />
        <pre class="showcase__pre">apply → {{ filters }}</pre>
      </div>
    </section>

    <section v-if="detailProduct" class="showcase__section">
      <AppHeading :level="2" size="md">ProductGallery · StickyAddToCartBar · ReviewList</AppHeading>
      <div class="showcase__split showcase__split--wide">
        <ProductGallery :images="detailProduct.images" :title="detailProduct.title" />
        <div class="showcase__stack">
          <AppCheckbox v-model="stickyVisible">Sabit alt çubuğu göster</AppCheckbox>
          <ReviewList
            v-model:sort="reviewSort"
            :reviews="reviewRes?.data ?? []"
            :total="reviewRes?.meta.total ?? 0"
            :loading="reviewStatus === 'pending'"
            @write="ui.showToast({ message: 'Yorum formu Adım 15\'te eklenecek.' })"
            @load-more="reviewLimit += 3"
          />
        </div>
      </div>
      <StickyAddToCartBar :product="detailProduct" :visible="stickyVisible" @add="addToCart(detailProduct)" />
    </section>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">Çekmeceler · Bildirimler · AccountSidebar</AppHeading>
      <div class="showcase__row">
        <AppButton variant="outline" size="sm" icon-left="cart" @click="demoCartOpen = true">Dolu mini sepet</AppButton>
        <AppButton variant="outline" size="sm" icon-left="cart" @click="ui.openMiniCart()">Boş mini sepet</AppButton>
        <AppButton variant="outline" size="sm" icon-left="menu" @click="ui.openMobileMenu()">Mobil menü</AppButton>
        <AppButton
          variant="outline"
          size="sm"
          @click="ui.showToast({ type: 'error', title: 'Hata', message: 'Stokta yeterli ürün yok.' })"
        >
          Hata bildirimi
        </AppButton>
      </div>
      <div class="showcase__narrow">
        <AccountSidebar display-name="Deniz Yılmaz" email="deniz@ornek.example" @logout="ui.showToast({ message: 'Çıkış yapıldı (örnek).' })" />
      </div>
      <SideDrawer v-model:open="demoCartOpen" title="Sepetim (örnek)" close-position="left">
        <ul class="showcase__stack">
          <li v-for="item in demoItems" :key="item.productId"><CartLineItem :item="item" compact /></li>
        </ul>
      </SideDrawer>
    </section>
  </div>
</template>

<style scoped lang="scss">
.showcase {
  padding-bottom: var(--space-10);

  &__intro {
    margin: var(--space-4) 0 var(--space-6);
    color: var(--color-text-muted);
  }

  &__note {
    color: var(--color-text-muted);
  }

  &__section {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    padding: var(--space-6) 0;
    border-top: 1px solid var(--color-border);
  }

  &__row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);

    &--between {
      justify-content: space-between;
    }
  }

  &__split {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-6);

    @include tablet {
      grid-template-columns: 260px minmax(0, 1fr);
      align-items: start;
    }

    &--wide {
      @include tablet {
        grid-template-columns: 300px minmax(0, 1fr);
      }
    }
  }

  &__stack {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  &__pre {
    margin: 0;
    padding: var(--space-4);
    overflow-x: auto;
    border-radius: var(--radius-md);
    background: var(--color-bg-soft);
    font-size: var(--font-size-sm);
    white-space: pre-wrap;
  }

  &__narrow {
    max-width: 280px;
  }
}
</style>
