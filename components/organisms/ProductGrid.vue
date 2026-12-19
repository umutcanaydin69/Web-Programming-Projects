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
  /** İlk satırdaki görseller hemen yüklensin */
  eagerCount?: number
}

withDefaults(defineProps<Props>(), {
  loading: false,
  skeletonCount: 8,
  eagerCount: 4,
})

</script>

<template>
  <div class="product-grid" :aria-busy="loading">
    <ul v-if="loading" class="product-grid__list" aria-label="Ürünler yükleniyor">
      <li v-for="i in skeletonCount" :key="i"><ProductCardSkeleton /></li>
    </ul>
    <ul v-else-if="products.length" class="product-grid__list">
      <li v-for="(p, index) in products" :key="p.id">
        <ProductCard
          :product="p"
          :eager="index < eagerCount"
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
}
</style>
