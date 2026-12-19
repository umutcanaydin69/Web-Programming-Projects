<script setup lang="ts">
import type { StoreLocation } from '~/types'

interface Props {
  store: StoreLocation
}

defineProps<Props>()
</script>

<template>
  <article class="store-card">
    <header class="store-card__header">
      <span class="store-card__icon"><AppIcon name="store" :size="22" /></span>
      <div>
        <AppHeading :level="2" size="md">{{ store.name }}</AppHeading>
        <p class="store-card__city">{{ store.city }}</p>
      </div>
    </header>
    <p class="store-card__line"><AppIcon name="map-pin" :size="16" /> {{ store.address }}</p>
    <p class="store-card__line"><AppIcon name="phone" :size="16" /> {{ store.phone }}</p>
    <p class="store-card__line"><AppIcon name="info" :size="16" /> {{ store.hours }}</p>
    <ul class="store-card__services" aria-label="Hizmetler">
      <li v-for="service in store.services" :key="service"><AppBadge variant="neutral" size="sm">{{ service }}</AppBadge></li>
    </ul>
  </article>
</template>

<style scoped lang="scss">
.store-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  height: 100%;
  padding: var(--space-5);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-lg);

  &__header {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  &__icon {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: var(--color-primary-soft);
    color: var(--color-primary);
  }

  &__city {
    color: var(--color-text-soft);
  }

  &__line {
    display: flex;
    align-items: flex-start;
    gap: var(--space-2);

    :deep(svg) {
      margin-top: 2px;
      color: var(--color-primary);
    }
  }

  &__services {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin-top: auto;
  }
}
</style>
