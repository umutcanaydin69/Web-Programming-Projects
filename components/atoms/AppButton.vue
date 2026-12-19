<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import type { IconName } from '~/utils/icons'

interface Props {
  variant?: 'primary' | 'outline' | 'ghost' | 'success' | 'light'
  size?: 'sm' | 'md' | 'lg'
  type?: 'button' | 'submit' | 'reset'
  /** Verilirse buton NuxtLink olarak render edilir */
  to?: RouteLocationRaw
  block?: boolean
  uppercase?: boolean
  loading?: boolean
  disabled?: boolean
  iconLeft?: IconName
  iconRight?: IconName
  /** Yalnızca ikonlu butonlarda erişilebilir ad */
  ariaLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  type: 'button',
  to: undefined,
  block: false,
  uppercase: false,
  loading: false,
  disabled: false,
  iconLeft: undefined,
  iconRight: undefined,
  ariaLabel: undefined,
})

defineEmits<{ click: [event: MouseEvent] }>()

const NuxtLink = resolveComponent('NuxtLink')
const isLink = computed(() => props.to !== undefined && !props.disabled)
const iconSize = computed(() => ({ sm: 14, md: 16, lg: 20 })[props.size])
</script>

<template>
  <component
    :is="isLink ? NuxtLink : 'button'"
    class="app-button"
    :class="[
      `app-button--${variant}`,
      `app-button--${size}`,
      { 'app-button--block': block, 'app-button--upper': uppercase, 'app-button--loading': loading },
    ]"
    :to="isLink ? to : undefined"
    :type="isLink ? undefined : type"
    :disabled="isLink ? undefined : disabled || loading"
    :aria-busy="loading || undefined"
    :aria-label="ariaLabel"
    @click="$emit('click', $event)"
  >
    <AppSpinner v-if="loading" size="sm" class="app-button__spinner" />
    <AppIcon v-else-if="iconLeft" :name="iconLeft" :size="iconSize" />
    <span v-if="$slots.default" class="app-button__label"><slot /></span>
    <AppIcon v-if="iconRight && !loading" :name="iconRight" :size="iconSize" />
  </component>
</template>

<style scoped lang="scss">
.app-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  font-weight: var(--font-weight-semibold);
  line-height: 1;
  white-space: nowrap;
  transition:
    background-color 0.15s,
    color 0.15s,
    border-color 0.15s;

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }

  // --- Boyutlar ---
  &--sm {
    height: 30px;
    padding: 0 var(--space-3);
    font-size: var(--font-size-sm);
  }
  &--md {
    height: var(--button-height);
    padding: 0 var(--space-4);
    font-size: var(--font-size-base);
  }
  &--lg {
    height: var(--button-height-lg);
    padding: 0 var(--space-6);
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-bold);
  }

  &--block {
    display: flex;
    width: 100%;
  }
  &--upper {
    text-transform: uppercase;
  }

  // --- Varyantlar ---
  &--primary {
    background: var(--color-primary);
    color: #fff;
    &:not(:disabled):hover {
      background: var(--color-primary-dark);
    }
  }
  &--outline {
    background: var(--color-bg);
    border-color: var(--color-primary);
    color: var(--color-primary);
    &:not(:disabled):hover {
      background: var(--color-primary-soft);
    }
  }
  &--ghost {
    background: transparent;
    color: var(--color-text);
    &:not(:disabled):hover {
      background: var(--color-bg-muted);
    }
  }
  &--success {
    background: var(--color-success);
    color: #fff;
    &:not(:disabled):hover {
      background: var(--color-success-dark);
    }
  }
  &--light {
    background: var(--color-bg);
    color: var(--color-text-strong);
    box-shadow: var(--shadow-header-btn);
    &:not(:disabled):hover {
      color: var(--color-primary);
    }
  }

  &--loading {
    cursor: progress;
  }
}
</style>
