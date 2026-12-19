<script setup lang="ts">
import type { IconName } from '~/utils/icons'

/** Tek bir bildirim. Otomatik kapanma süresini ToastContainer (organism) yönetir. */
interface Props {
  type?: 'success' | 'error' | 'info' | 'warning'
  title?: string
  message: string
  /** Kalan süre çubuğu (ms); 0 ise gösterilmez */
  duration?: number
  /** Fare veya odak bildirimdeyken çubuk durur */
  paused?: boolean
}

const props = withDefaults(defineProps<Props>(), { type: 'info', title: undefined, duration: 0, paused: false })

defineEmits<{ close: [] }>()

const ICON: Record<NonNullable<Props['type']>, IconName> = {
  success: 'check',
  error: 'alert',
  info: 'info',
  warning: 'alert',
}
// Hata ve uyarılar ekran okuyucuda hemen okunur; diğerleri sırasını bekler
const role = computed(() => (props.type === 'error' || props.type === 'warning' ? 'alert' : 'status'))
</script>

<template>
  <div class="toast" :class="`toast--${type}`" :role="role">
    <span class="toast__icon"><AppIcon :name="ICON[type]" :size="18" :stroke-width="2.5" /></span>
    <div class="toast__body">
      <strong v-if="title">{{ title }}</strong>
      <p>{{ message }}</p>
      <slot />
    </div>
    <button type="button" class="toast__close" aria-label="Bildirimi kapat" @click="$emit('close')">
      <AppIcon name="close" :size="16" />
    </button>
    <span
      v-if="duration > 0"
      class="toast__progress"
      aria-hidden="true"
      :style="{ animationDuration: `${duration}ms`, animationPlayState: paused ? 'paused' : 'running' }"
    />
  </div>
</template>

<style scoped lang="scss">
.toast {
  --toast-color: var(--color-text-dark);
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  overflow: hidden;
  width: 100%;
  max-width: 380px;
  padding: var(--space-3) var(--space-4);
  border-left: 4px solid var(--toast-color);
  border-radius: var(--radius-md);
  background: var(--color-bg);
  box-shadow: var(--shadow-card);

  &--success {
    --toast-color: var(--color-success);
  }
  &--error {
    --toast-color: var(--color-primary);
  }
  &--warning {
    --toast-color: var(--color-warning);
  }

  &__icon {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    flex-shrink: 0;
    border-radius: 50%;
    background: var(--toast-color);
    color: #fff;
  }

  &__body {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
    font-size: var(--font-size-sm);

    strong {
      display: block;
      color: var(--color-text-strong);
    }
  }

  &__close {
    display: grid;
    place-items: center;
    padding: var(--space-1);
    border: 0;
    background: none;
    color: var(--color-text-muted);

    &:hover {
      color: var(--color-text-strong);
    }
  }

  &__progress {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 3px;
    background: var(--toast-color);
    transform-origin: left;
    animation: toast-progress linear forwards;

    @media (prefers-reduced-motion: reduce) {
      display: none;
    }
  }
}

@keyframes toast-progress {
  to {
    transform: scaleX(0);
  }
}
</style>
