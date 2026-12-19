<script setup lang="ts">
import type { Category } from '~/types'

/** Ana sayfada öne çıkan (ana) kategoriler şeridi: mobilde 2, tablette 4, masaüstünde 6 kutucuk görünür. */
interface Props {
  categories: Category[]
  title?: string
}

withDefaults(defineProps<Props>(), { title: 'Kategoriler' })
</script>

<template>
  <section class="category-showcase">
    <div class="category-showcase__head">
      <AppHeading :level="2" variant="section">{{ title }}</AppHeading>
      <AppLink to="/kategoriler" variant="primary">Tüm kategoriler</AppLink>
    </div>
    <CarouselTrack :label="title" :per-view="[2, 4, 6]" gap="var(--space-3)" :show-dots="false">
      <CategoryTile v-for="c in categories" :key="c.id" :category="c" />
    </CarouselTrack>
  </section>
</template>

<style scoped lang="scss">
.category-showcase__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-4);
}
</style>
