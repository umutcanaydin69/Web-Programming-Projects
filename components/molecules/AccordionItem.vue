<script setup lang="ts">
/** Açılır-kapanır soru/cevap. Yerel <details> kullanır: JavaScript olmadan ve klavyeyle de çalışır. */
interface Props {
  title: string
  open?: boolean
}

withDefaults(defineProps<Props>(), { open: false })
</script>

<template>
  <details class="accordion-item" :open="open">
    <summary class="accordion-item__title">
      {{ title }}
      <AppIcon name="chevron-down" :size="18" class="accordion-item__chevron" />
    </summary>
    <div class="accordion-item__body"><slot /></div>
  </details>
</template>

<style scoped lang="scss">
.accordion-item {
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  background: var(--color-bg);

  &__title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    padding: var(--space-4);
    border-radius: inherit;
    font-size: var(--font-size-md);
    font-weight: var(--font-weight-medium);
    color: var(--color-text-strong);
    list-style: none;
    cursor: pointer;

    &::-webkit-details-marker {
      display: none;
    }

    &:hover {
      color: var(--color-primary);
    }

    &:focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: 2px;
    }
  }

  &__chevron {
    color: var(--color-primary);
    transition: transform 0.2s;
  }

  &[open] &__chevron {
    transform: rotate(180deg);
  }

  &__body {
    padding: 0 var(--space-4) var(--space-4);
    font-size: var(--font-size-md);
    line-height: 1.7;
  }
}
</style>
