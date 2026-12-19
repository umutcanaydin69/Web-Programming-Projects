<script setup lang="ts">
import type { Product } from '~/types'

/** Yatay kaydırılan ürün vitrini (ana sayfa sekmeleri, "Benzer ürünler"). */
interface Props {
  products: Product[]
  label: string
  perView?: [number, number, number]
}

withDefaults(defineProps<Props>(), { perView: () => [2, 3, 5] })
</script>

<template>
  <CarouselTrack :label="label" :per-view="perView">
    <ProductCard
      v-for="p in products"
      :key="p.id"
      :product="p"
    />
  </CarouselTrack>
</template>
