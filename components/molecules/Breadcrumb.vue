<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

interface Crumb {
  label: string
  /** Son öğede (mevcut sayfa) verilmez */
  to?: RouteLocationRaw
}

interface Props {
  items: Crumb[]
  /** Başa "Ana Sayfa" bağlantısı ekler */
  withHome?: boolean
}

const props = withDefaults(defineProps<Props>(), { withHome: true })

const all = computed<Crumb[]>(() => (props.withHome ? [{ label: 'Ana Sayfa', to: '/' }, ...props.items] : props.items))
</script>

<template>
  <nav class="breadcrumb" aria-label="Sayfa konumu">
    <ol class="breadcrumb__list">
      <li v-for="(crumb, i) in all" :key="`${i}-${crumb.label}`" class="breadcrumb__item">
        <AppLink v-if="crumb.to && i < all.length - 1" :to="crumb.to" variant="muted">{{ crumb.label }}</AppLink>
        <span v-else aria-current="page" class="breadcrumb__current">{{ crumb.label }}</span>
        <AppIcon v-if="i < all.length - 1" name="chevron-right" :size="12" class="breadcrumb__sep" />
      </li>
    </ol>
  </nav>
</template>

<style scoped lang="scss">
.breadcrumb {
  padding: var(--space-3) 0;
  font-size: var(--font-size-sm);

  &__list {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  &__item {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
  }

  &__sep {
    color: var(--color-primary);
  }

  &__current {
    color: var(--color-text-strong);
    font-weight: var(--font-weight-medium);
  }
}
</style>
