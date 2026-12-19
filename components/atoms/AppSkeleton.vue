<script setup lang="ts">
interface Props {
  variant?: 'text' | 'rect' | 'circle'
  width?: string
  height?: string
  /** variant="text" iken satır sayısı; son satır kısa çizilir */
  lines?: number
  radius?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'rect',
  width: '100%',
  height: undefined,
  lines: 1,
  radius: undefined,
})

const blockStyle = computed(() => ({
  width: props.variant === 'circle' ? (props.height ?? props.width) : props.width,
  height: props.height ?? (props.variant === 'circle' ? props.width : '100%'),
  borderRadius: props.radius ?? (props.variant === 'circle' ? '50%' : 'var(--radius-md)'),
}))
</script>

<template>
  <span v-if="variant === 'text'" class="app-skeleton-lines" :style="{ width }" aria-hidden="true">
    <span
      v-for="i in lines"
      :key="i"
      class="app-skeleton"
      :style="{ width: i === lines && lines > 1 ? '60%' : '100%', height: height ?? '0.9em' }"
    />
  </span>
  <span v-else class="app-skeleton" :style="blockStyle" aria-hidden="true" />
</template>

<style scoped lang="scss">
.app-skeleton-lines {
  display: flex;
  flex-direction: column;
  gap: 0.5em;
}

.app-skeleton {
  display: block;
  border-radius: var(--radius-sm);
  background: linear-gradient(90deg, var(--color-bg-muted) 25%, var(--color-bg-soft) 50%, var(--color-bg-muted) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.2s ease-in-out infinite;
}

@keyframes shimmer {
  from {
    background-position: 200% 0;
  }
  to {
    background-position: -200% 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-skeleton {
    animation: none;
  }
}
</style>
