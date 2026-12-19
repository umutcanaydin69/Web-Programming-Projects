<script setup lang="ts">
interface Props {
  size?: 'sm' | 'md' | 'lg'
  label?: string
}

withDefaults(defineProps<Props>(), { size: 'md', label: 'Yükleniyor' })
</script>

<template>
  <span class="app-spinner" :class="`app-spinner--${size}`" role="status">
    <span class="visually-hidden">{{ label }}</span>
  </span>
</template>

<style scoped lang="scss">
.app-spinner {
  display: inline-block;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  vertical-align: middle;

  &--sm {
    width: 14px;
    height: 14px;
  }
  &--md {
    width: 22px;
    height: 22px;
  }
  &--lg {
    width: 40px;
    height: 40px;
    border-width: 3px;
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-spinner {
    animation-duration: 2s;
  }
}
</style>
