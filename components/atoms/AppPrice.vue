<script setup lang="ts">
interface Props {
  value: number
  size?: 'sm' | 'md' | 'lg' | 'xl'
  /**
   * default: siyah satış fiyatı · old: üstü çizili gri eski fiyat ·
   * primary: kırmızı · success: yeşil (sabit alt bar) · inverse: beyaz (kırmızı buton içinde)
   */
  variant?: 'default' | 'old' | 'primary' | 'success' | 'inverse'
}

const props = withDefaults(defineProps<Props>(), { size: 'md', variant: 'default' })

const text = computed(() => formatPrice(props.value))
</script>

<template>
  <del v-if="variant === 'old'" class="app-price app-price--old" :class="`app-price--${size}`">
    <span class="visually-hidden">Eski fiyat:</span>{{ text }}
  </del>
  <span v-else class="app-price" :class="[`app-price--${variant}`, `app-price--${size}`]">{{ text }}</span>
</template>

<style scoped lang="scss">
.app-price {
  display: inline-block;
  font-weight: var(--font-weight-bold);
  white-space: nowrap;
  color: var(--color-text-strong);

  &--sm {
    font-size: var(--font-size-sm);
  }
  &--md {
    font-size: var(--font-size-lg);
  }
  &--lg {
    font-size: var(--font-size-2xl);
  }
  &--xl {
    font-size: var(--font-size-3xl);
  }

  &--old {
    font-weight: var(--font-weight-regular);
    color: var(--color-text-muted);
    text-decoration: line-through;
  }
  &--primary {
    color: var(--color-primary);
  }
  &--success {
    color: var(--color-success-dark);
  }
  &--inverse {
    color: #fff;
  }
}
</style>
