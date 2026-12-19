<script setup lang="ts">
import type { Product, ProductListResponse } from '~/types'

/**
 * Favoriler. Store yalnızca ürünün eklendiği andaki özetini tutar; kartlar güncel fiyat ve stokla
 * gösterilsin diye ürünler kimlikleriyle API'den çekilir.
 */
useSeoMeta({ title: 'Favorilerim | BKM Kitap Klon', robots: 'noindex' })

const PAGE_SIZE = 60 // API'nin tek istekte verdiği en fazla ürün

const { $api } = useNuxtApp()
const favorites = useFavoritesStore()

const loaded = ref(new Map<string, Product>())
const pending = ref(false)
const failed = ref(false)

const products = computed(() =>
  favorites.items.flatMap((f) => {
    const product = loaded.value.get(f.productId)
    return product ? [product] : []
  }),
)

/** Yalnızca henüz çekilmemiş ürünleri ister: favoriden çıkarmak yeni istek doğurmaz */
async function loadMissing(): Promise<void> {
  if (pending.value) return
  failed.value = false
  const requested = new Set<string>()
  const missing = (): string[] =>
    favorites.items.map((f) => f.productId).filter((id) => !loaded.value.has(id) && !requested.has(id))

  pending.value = true
  try {
    // Yükleme sırasında liste büyüyebilir (Firestore birleştirmesi), bu yüzden her turda yeniden bakılır
    for (let ids = missing().slice(0, PAGE_SIZE); ids.length; ids = missing().slice(0, PAGE_SIZE)) {
      ids.forEach((id) => requested.add(id))
      const res = await $api<ProductListResponse>('/products', { query: { ids: ids.join(','), limit: PAGE_SIZE } })
      res.data.forEach((p) => loaded.value.set(p.id, p))
    }
  } catch {
    failed.value = true
  } finally {
    pending.value = false
  }
}

watch(() => favorites.items.map((f) => f.productId).join(), loadMissing, { immediate: true })
</script>

<template>
  <section>
    <AppHeading :level="1" size="lg" class="favorites__title">
      Favorilerim <span v-if="favorites.count" class="favorites__count">({{ favorites.count }} ürün)</span>
    </AppHeading>

    <EmptyState
      v-if="favorites.count === 0"
      icon="heart"
      title="Favori ürününüz yok"
      description="Ürünlerdeki kalp simgesine dokunarak beğendiklerinizi burada toplayabilirsiniz."
      action-label="Ürünlere Göz At"
      action-to="/cok-satanlar"
    />
    <EmptyState
      v-else-if="failed"
      icon="alert"
      title="Favorileriniz yüklenemedi"
      description="Sunucuya ulaşılamadı. Favorileriniz silinmedi, lütfen tekrar deneyin."
      action-label="Tekrar Dene"
      @action="loadMissing"
    />
    <ProductGrid
      v-else
      class="favorites__grid"
      :products="products"
      :loading="pending && products.length === 0"
      :skeleton-count="Math.min(favorites.count, 8)"
    />
  </section>
</template>

<style scoped lang="scss">
.favorites {
  &__title {
    margin-bottom: var(--space-5);
  }

  &__count {
    font-size: var(--font-size-md);
    font-weight: var(--font-weight-regular);
    color: var(--color-text-muted);
  }

  // Hesap menüsü yer kapladığı için masaüstünde 4 yerine 3 sütun
  &__grid {
    @include desktop {
      :deep(.product-grid__list) {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }
  }
}
</style>
