<script setup lang="ts">
import type { Product } from '~/types'

/** Yatay kaydırılan ürün vitrini (ana sayfa sekmeleri, "Benzer ürünler"). Yüklenirken iskelet kartlar gösterir. */
interface Props {
  products: Product[]
  label: string
  perView?: [number, number, number]
  loading?: boolean
}

withDefaults(defineProps<Props>(), { perView: () => [2, 3, 5], loading: false })
</script>

<template>
  <CarouselTrack :label="label" :per-view="perView" :aria-busy="loading">
    <template v-if="loading">
      <ProductCardSkeleton v-for="i in perView[2]" :key="i" />
    </template>
    <template v-else>
      <ProductCard v-for="p in products" :key="p.id" :product="p" />
    </template>
  </CarouselTrack>
</template>
