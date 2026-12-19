<script setup lang="ts">
import type { ActiveFilters, ProductFilters, ProductSort } from '~/types'

/**
 * Listeleme gövdesi: filtre paneli (masaüstünde solda, mobil/tablette çekmecede), araç çubuğu
 * (sonuç sayısı + sıralama), ürün ızgarası ve sayfalama. Kategori, arama ve çok satanlar sayfaları kullanır.
 * Durum URL sorgusunda tutulur (`useListingQuery`); veri SSR'da çekilir.
 */
interface Props {
  /** Sayfanın sabit bağlam filtresi, ör. `{ category: 'roman' }` veya `{ q: 'tarih' }` */
  context?: ProductFilters
  /** API yolu: arama `/search`, yayınevi `/publishers/:slug/products`, kampanya `/campaigns/:slug/products` */
  path?: string
  defaultSort?: ProductSort
  /** Filtre panelindeki kategori bağlantıları; verilmezse kategori grubu gizlenir */
  categoryLink?: (slug: string) => string
  activeCategory?: string
  hideFilters?: Array<'publishers' | 'authors'>
}

const props = withDefaults(defineProps<Props>(), {
  context: () => ({}),
  path: '/products',
  defaultSort: 'recommended',
  categoryLink: undefined,
  activeCategory: undefined,
  hideFilters: () => [],
})

const listing = useListingQuery({ defaultSort: props.defaultSort })
const apiFilters = computed(() => listing.toApiFilters(props.context))
const { products, meta, facets, pending, error, refresh } = useProducts(apiFilters, { path: props.path })

const sortModel = computed({
  get: () => listing.sort.value,
  set: (value: ProductSort) => void listing.setSort(value),
})

const drawerOpen = ref(false)
const activeCount = computed(() => {
  const f = listing.filters.value
  return f.publishers.length + f.authors.length + (f.minPrice !== undefined || f.maxPrice !== undefined ? 1 : 0) + (f.inStock ? 1 : 0)
})

async function onApply(f: ActiveFilters): Promise<void> {
  drawerOpen.value = false
  await listing.applyFilters(f)
}

// Sayfa değişince listenin başına kaydır (yalnızca sayfa numarası değiştiğinde)
const top = ref<HTMLElement | null>(null)
watch(listing.page, () => {
  if (import.meta.client) top.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
})
</script>

<template>
  <div ref="top" class="listing">
    <div v-if="facets" class="listing__aside">
      <FilterSidebar
        :facets="facets"
        :filters="listing.filters.value"
        :category-link="categoryLink"
        :active-category="activeCategory"
        :hide="hideFilters"
        @apply="onApply"
      />
    </div>

    <div class="listing__main">
      <div class="listing__toolbar">
        <p class="listing__count" aria-live="polite">
          <template v-if="meta">
            <strong>{{ meta.total }}</strong> ürün listeleniyor
          </template>
        </p>
        <div class="listing__tools">
          <AppButton variant="outline" size="sm" icon-left="filter" class="listing__filter-btn" @click="drawerOpen = true">
            Filtrele<template v-if="activeCount"> ({{ activeCount }})</template>
          </AppButton>
          <SortSelect v-model="sortModel" />
        </div>
      </div>

      <EmptyState
        v-if="error"
        icon="alert"
        title="Ürünler yüklenemedi"
        :description="getApiErrorMessage(error)"
        action-label="Tekrar Dene"
        @action="refresh()"
      />
      <ProductGrid v-else :products="products" :loading="pending && !products.length" :class="{ 'listing__grid--busy': pending }">
        <template #empty>
          <EmptyState icon="search" title="Ürün bulunamadı" description="Filtreleri değiştirerek yeniden deneyebilirsiniz.">
            <AppButton v-if="activeCount" variant="outline" @click="onApply({ publishers: [], authors: [], inStock: false })">
              Filtreleri temizle
            </AppButton>
          </EmptyState>
        </template>
      </ProductGrid>

      <PaginationNav
        v-if="!error && meta && meta.totalPages > 1"
        :page="listing.page.value"
        :total-pages="meta.totalPages"
        :link-for="listing.pageLink"
        class="listing__pagination"
      />
    </div>

    <SideDrawer v-model:open="drawerOpen" title="Filtrele" side="left">
      <FilterSidebar
        v-if="facets"
        :facets="facets"
        :filters="listing.filters.value"
        :category-link="categoryLink"
        :active-category="activeCategory"
        :hide="hideFilters"
        @apply="onApply"
      />
    </SideDrawer>
  </div>
</template>

<style scoped lang="scss">
.listing {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-6);
  scroll-margin-top: var(--space-4);

  @include desktop {
    grid-template-columns: 260px minmax(0, 1fr);
  }

  &__aside {
    display: none;

    @include desktop {
      display: block;
    }
  }

  &__toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    margin-bottom: var(--space-4);
  }

  &__count {
    margin: 0;
    color: var(--color-text-muted);

    strong {
      color: var(--color-text-strong);
    }
  }

  // Dar ekranda satırı doldurur; sıralama kutusu kalan yere sığacak kadar daralır
  &__tools {
    display: flex;
    flex: 1 1 260px;
    align-items: center;
    justify-content: flex-end;
    gap: var(--space-2);
    min-width: 0;
  }

  &__filter-btn {
    flex-shrink: 0;

    @include desktop {
      display: none;
    }
  }

  &__grid--busy {
    opacity: 0.6;
    transition: opacity 0.15s;
  }

  &__pagination {
    margin-top: var(--space-8);
  }
}
</style>
