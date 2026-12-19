<script setup lang="ts">
import type { Category } from '~/types'

interface Props {
  category: Pick<Category, 'slug' | 'name' | 'image' | 'productCount'>
  /** compact: alt kategori listelerinde yalnızca metin kutucuğu */
  compact?: boolean
}

withDefaults(defineProps<Props>(), { compact: false })
</script>

<template>
  <NuxtLink :to="`/kategori/${category.slug}`" class="category-tile" :class="{ 'category-tile--compact': compact }">
    <AppImage v-if="!compact" :src="category.image" alt="" ratio="3 / 2" fit="cover" class="category-tile__image" />
    <span class="category-tile__body">
      <span class="category-tile__name">{{ category.name }}</span>
      <span class="category-tile__count">{{ category.productCount }} ürün</span>
    </span>
  </NuxtLink>
</template>

<style scoped lang="scss">
.category-tile {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: var(--color-bg-soft);
  transition:
    box-shadow 0.15s,
    transform 0.15s;

  &:hover {
    box-shadow: var(--shadow-card);
    transform: translateY(-2px);
  }
  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  &__body {
    display: flex;
    flex-direction: column;
    padding: var(--space-3) var(--space-4);
  }

  &__name {
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-strong);
  }

  &__count {
    font-size: var(--font-size-xs);
    color: var(--color-text-muted);
  }

  &--compact {
    border: 1px solid var(--color-border);
    background: var(--color-bg);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    &:hover {
      transform: none;
    }
  }
}
</style>
