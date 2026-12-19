<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

interface Props {
  to: RouteLocationRaw
  /** default: metin rengi, hover'da kırmızı · primary: kırmızı · muted: gri · underline: altı çizili */
  variant?: 'default' | 'primary' | 'muted' | 'underline'
  /** Yazar adı gibi vurgulu bağlantılar */
  strong?: boolean
}

withDefaults(defineProps<Props>(), { variant: 'default', strong: false })
</script>

<template>
  <NuxtLink :to="to" class="app-link" :class="[`app-link--${variant}`, { 'app-link--strong': strong }]">
    <slot />
  </NuxtLink>
</template>

<style scoped lang="scss">
.app-link {
  transition: color 0.15s;

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
    border-radius: 2px;
  }

  &--default {
    color: inherit;
    &:hover {
      color: var(--color-primary);
    }
  }
  &--primary {
    color: var(--color-primary);
    &:hover {
      color: var(--color-primary-dark);
    }
  }
  &--muted {
    color: var(--color-text-soft);
    &:hover {
      color: var(--color-primary);
    }
  }
  &--underline {
    color: inherit;
    text-decoration: underline;
    text-underline-offset: 3px;
    &:hover {
      color: var(--color-primary);
    }
  }

  &--strong {
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-strong);
  }
}
</style>
