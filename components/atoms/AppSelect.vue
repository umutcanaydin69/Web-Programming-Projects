<script setup lang="ts">
import type { SelectOption } from '~/types'

interface Props {
  options: SelectOption[]
  /** Seçim yapılmamışken gösterilen, seçilemeyen ilk satır */
  placeholder?: string
  size?: 'sm' | 'md'
  invalid?: boolean
  disabled?: boolean
}

withDefaults(defineProps<Props>(), {
  placeholder: undefined,
  size: 'md',
  invalid: false,
  disabled: false,
})

defineOptions({ inheritAttrs: false })

const model = defineModel<string>({ default: '' })
</script>

<template>
  <div class="app-select" :class="[`app-select--${size}`, { 'app-select--invalid': invalid }]">
    <select
      v-model="model"
      class="app-select__field"
      :disabled="disabled"
      :aria-invalid="invalid || undefined"
      v-bind="$attrs"
    >
      <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
      <option v-for="opt in options" :key="opt.value" :value="opt.value" :disabled="opt.disabled">
        {{ opt.label }}
      </option>
    </select>
    <AppIcon name="chevron-down" class="app-select__arrow" :size="18" />
  </div>
</template>

<style scoped lang="scss">
.app-select {
  position: relative;
  width: 100%;

  &__field {
    width: 100%;
    height: var(--input-height);
    padding: 0 var(--space-10) 0 var(--space-4);
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-sm);
    background: var(--color-bg);
    color: var(--color-text-strong);
    appearance: none;
    cursor: pointer;
    outline: none;

    &:focus {
      border-color: var(--color-primary);
    }
    &:disabled {
      cursor: not-allowed;
      background: var(--color-bg-soft);
    }
  }

  &--sm &__field {
    height: 38px;
    font-size: var(--font-size-sm);
  }

  &--invalid &__field {
    border-color: var(--color-primary);
    background: var(--color-primary-soft);
  }

  &__arrow {
    position: absolute;
    top: 50%;
    right: var(--space-3);
    transform: translateY(-50%);
    color: var(--color-primary);
    pointer-events: none;
  }
}
</style>
