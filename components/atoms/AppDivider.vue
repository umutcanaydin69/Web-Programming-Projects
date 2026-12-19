<script setup lang="ts">
interface Props {
  vertical?: boolean
  /** Ortada metin, ör. "veya" */
  label?: string
  /** Kategori menüsündeki ince kırmızı ayraçlar için */
  accent?: boolean
}

withDefaults(defineProps<Props>(), { vertical: false, label: undefined, accent: false })
</script>

<template>
  <div
    v-if="label && !vertical"
    class="app-divider app-divider--labeled"
    :class="{ 'app-divider--accent': accent }"
    role="separator"
  >
    <span>{{ label }}</span>
  </div>
  <hr
    v-else
    class="app-divider"
    :class="{ 'app-divider--vertical': vertical, 'app-divider--accent': accent }"
    :aria-orientation="vertical ? 'vertical' : undefined"
  />
</template>

<style scoped lang="scss">
.app-divider {
  --divider-color: var(--color-border);
  margin: var(--space-4) 0;
  border: 0;
  border-top: 1px solid var(--divider-color);

  &--accent {
    --divider-color: var(--color-primary);
  }

  &--vertical {
    align-self: stretch;
    width: 0;
    height: auto;
    min-height: 1em;
    margin: 0 var(--space-3);
    border-top: 0;
    border-left: 1px solid var(--divider-color);
  }

  &--labeled {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    border: 0;
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);

    &::before,
    &::after {
      content: '';
      flex: 1;
      border-top: 1px solid var(--divider-color);
    }
  }
}
</style>
