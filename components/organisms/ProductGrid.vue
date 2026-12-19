<script setup lang="ts">
import type { Product } from '~/types'

/**
 * Ürün ızgarası: mobil 2, tablet 3, masaüstü 4 sütun.
 * Yüklenirken iskelet kartlar, sonuç yoksa boş durum (slot ile değiştirilebilir) gösterir.
 */
interface Props {
  products: Product[]
  loading?: boolean
  skeletonCount?: number
  favoriteIds?: string[]
  /** İlk satırdaki görseller hemen yüklensin */
  eagerCount?: number
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  skeletonCount: 8,
  favoriteIds: () => [],
  eagerCount: 4,
})

defineEmits<{ 'add-to-cart': [product: Product]; 'toggle-favorite': [product: Product] }>()

const favorites = computed(() => new Set(props.favoriteIds))
</script>

<template>
  <div class="product-grid" :aria-busy="loading">
    <ul v-if="loading" class="product-grid__list" aria-label="Ürünler yükleniyor">
      <li v-for="i in skeletonCount" :key="i" class="product-grid__skeleton">
        <AppSkeleton width="72%" height="auto" radius="var(--radius-sm)" style="aspect-ratio: 2 / 3" />
        <AppSkeleton variant="text" :lines="2" />
        <AppSkeleton height="var(--button-height)" />
      </li>
    </ul>
    <ul v-else-if="products.length" class="product-grid__list">
      <li v-for="(p, index) in products" :key="p.id">
        <ProductCard
          :product="p"
          :favorite="favorites.has(p.id)"
          :eager="index < eagerCount"
          @add-to-cart="$emit('add-to-cart', $event)"
          @toggle-favorite="$emit('toggle-favorite', $event)"
        />
      </li>
    </ul>
    <slot v-else name="empty">
      <EmptyState icon="search" title="Ürün bulunamadı" description="Filtreleri değiştirerek yeniden deneyebilirsiniz." />
    </slot>
  </div>
</template>

<style scoped lang="scss">
.product-grid {
  &__list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-3);

    @include tablet {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: var(--space-5);
    }

    @include desktop {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }

  &__skeleton {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-4);
    border-radius: var(--radius-card);
    box-shadow: var(--shadow-card);
  }
}
</style>
