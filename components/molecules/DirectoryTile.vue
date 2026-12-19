<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

/** Yayınevi / yazar listelerindeki kutucuk: logo veya fotoğraf + ad + ürün sayısı. */
interface Props {
  to: RouteLocationRaw
  name: string
  image: string
  count: number
  /** Yazar fotoğrafı gibi yuvarlak görsel */
  round?: boolean
}

withDefaults(defineProps<Props>(), { round: false })
</script>

<template>
  <NuxtLink :to="to" class="directory-tile" :class="{ 'directory-tile--round': round }">
    <AppImage :src="image" alt="" :ratio="round ? '1 / 1' : '2 / 1'" :fit="round ? 'cover' : 'contain'" class="directory-tile__image" />
    <span class="directory-tile__name">{{ name }}</span>
    <span class="directory-tile__count">{{ count }} ürün</span>
  </NuxtLink>
</template>

<style scoped lang="scss">
.directory-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  height: 100%;
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-bg);
  box-shadow: var(--shadow-header-btn);
  text-align: center;
  transition: box-shadow 0.15s;

  &:hover {
    box-shadow: var(--shadow-card);
  }
  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  &__image {
    width: 100%;
    margin-bottom: var(--space-2);
  }

  &--round &__image {
    width: 96px;
    overflow: hidden;
    border-radius: 50%;
  }

  &__name {
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-strong);
  }

  &__count {
    font-size: var(--font-size-xs);
    color: var(--color-text-muted);
  }
}
</style>
