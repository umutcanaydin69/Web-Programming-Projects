<script setup lang="ts">
interface Props {
  label: string
  /** Seçili görünüm (ör. aktif filtre, seçili varyant) */
  active?: boolean
  /** Kapat (×) düğmesi gösterir, tıklanınca "remove" yayar */
  removable?: boolean
  /** Etiketin kendisi tıklanabilir bir düğme olur, tıklanınca "select" yayar */
  selectable?: boolean
  /** Renk varyantlarında küçük renk örneği */
  swatch?: string
  disabled?: boolean
}

withDefaults(defineProps<Props>(), {
  active: false,
  removable: false,
  selectable: false,
  swatch: undefined,
  disabled: false,
})

defineEmits<{ remove: []; select: [] }>()
</script>

<template>
  <component
    :is="selectable ? 'button' : 'span'"
    class="app-tag"
    :class="{ 'app-tag--active': active, 'app-tag--selectable': selectable }"
    :type="selectable ? 'button' : undefined"
    :disabled="selectable ? disabled : undefined"
    :aria-pressed="selectable ? active : undefined"
    @click="selectable && $emit('select')"
  >
    <span v-if="swatch" class="app-tag__swatch" :style="{ background: swatch }" aria-hidden="true" />
    <span>{{ label }}</span>
    <button
      v-if="removable"
      type="button"
      class="app-tag__remove"
      :aria-label="`${label} kaldır`"
      @click.stop="$emit('remove')"
    >
      <AppIcon name="close" :size="12" :stroke-width="2.5" />
    </button>
  </component>
</template>

<style scoped lang="scss">
.app-tag {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 30px;
  padding: 0 var(--space-3);
  border: 1px solid var(--color-border-strong);
  border-radius: 15px;
  background: var(--color-bg);
  color: var(--color-text);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  white-space: nowrap;

  &--selectable {
    cursor: pointer;
    transition:
      border-color 0.15s,
      color 0.15s;
    &:not(:disabled):hover {
      border-color: var(--color-primary);
      color: var(--color-primary);
    }
    &:disabled {
      cursor: not-allowed;
      opacity: 0.5;
      text-decoration: line-through;
    }
  }

  &--active {
    border-color: var(--color-primary);
    background: var(--color-primary-soft);
    color: var(--color-primary);
  }

  &__swatch {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    border: 1px solid rgb(0 0 0 / 15%);
  }

  &__remove {
    display: grid;
    place-items: center;
    width: 18px;
    height: 18px;
    margin-right: calc(var(--space-1) * -1);
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: var(--color-bg-muted);
    color: var(--color-text);

    &:hover {
      background: var(--color-primary);
      color: #fff;
    }
  }
}
</style>
