<script setup lang="ts">
import type { Product } from '~/types'

/** Yatay kaydırılan ürün vitrini (ana sayfa sekmeleri, "Benzer ürünler"). */
interface Props {
  products: Product[]
  label: string
  favoriteIds?: string[]
  perView?: [number, number, number]
}

const props = withDefaults(defineProps<Props>(), { favoriteIds: () => [], perView: () => [2, 3, 5] })

defineEmits<{ 'add-to-cart': [product: Product]; 'toggle-favorite': [product: Product] }>()

const favorites = computed(() => new Set(props.favoriteIds))
</script>

<template>
  <CarouselTrack :label="label" :per-view="perView">
    <ProductCard
      v-for="p in products"
      :key="p.id"
      :product="p"
      :favorite="favorites.has(p.id)"
      @add-to-cart="$emit('add-to-cart', $event)"
      @toggle-favorite="$emit('toggle-favorite', $event)"
    />
  </CarouselTrack>
</template>
