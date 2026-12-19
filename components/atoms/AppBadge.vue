<script setup lang="ts">
import type { ColorVariant } from '~/types'

interface Props {
  variant?: ColorVariant
  size?: 'sm' | 'md'
  /** Verilirse yuvarlak sayı rozeti olur (sepet adedi); 99'u aşınca "99+" */
  count?: number
  /** Sayı rozetinin ekran okuyucu metni, ör. "Sepette 3 ürün" */
  label?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  count: undefined,
  label: undefined,
})

const isCount = computed(() => props.count !== undefined)
</script>

<template>
  <span
    class="app-badge"
    :class="[`app-badge--${variant}`, `app-badge--${size}`, { 'app-badge--count': isCount }]"
    :aria-label="label"
  >
    <template v-if="isCount">{{ formatCount(count ?? 0) }}</template>
    <slot v-else />
  </span>
</template>

<style scoped lang="scss">
.app-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  border-radius: var(--radius-sm);
  font-weight: var(--font-weight-semibold);
  line-height: 1;
  white-space: nowrap;

  &--sm {
    padding: 3px 6px;
    font-size: var(--font-size-xs);
  }
  &--md {
    padding: 5px 8px;
    font-size: var(--font-size-sm);
  }

  &--count {
    min-width: 20px;
    height: 20px;
    padding: 0 5px;
    border-radius: 10px;
    font-size: var(--font-size-xs);
  }

  &--primary {
    background: var(--color-primary);
    color: #fff;
  }
  &--success {
    background: var(--color-success);
    color: #fff;
  }
  &--neutral {
    background: var(--color-bg-muted);
    color: var(--color-text);
  }
  &--warning {
    background: var(--color-warning);
    color: #fff;
  }
  &--dark {
    background: var(--color-text-dark);
    color: #fff;
  }
}
</style>
