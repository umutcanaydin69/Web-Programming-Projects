<script setup lang="ts">
interface Props {
  label?: string
  invalid?: boolean
  disabled?: boolean
}

withDefaults(defineProps<Props>(), { label: undefined, invalid: false, disabled: false })

defineOptions({ inheritAttrs: false })

const model = defineModel<boolean>({ default: false })
</script>

<template>
  <label class="app-checkbox" :class="{ 'app-checkbox--disabled': disabled, 'app-checkbox--invalid': invalid }">
    <input
      v-model="model"
      type="checkbox"
      class="app-checkbox__input"
      :disabled="disabled"
      :aria-invalid="invalid || undefined"
      v-bind="$attrs"
    />
    <span class="app-checkbox__box" aria-hidden="true">
      <AppIcon v-if="model" name="check" :size="14" :stroke-width="3" />
    </span>
    <span v-if="label || $slots.default" class="app-checkbox__label">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>

<style scoped lang="scss">
.app-checkbox {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  cursor: pointer;
  user-select: none;

  &__input {
    position: absolute;
    opacity: 0;
    width: 18px;
    height: 18px;
    margin: 0;
    cursor: inherit;
  }

  &__box {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 18px;
    height: 18px;
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-sm);
    background: var(--color-bg);
    color: #fff;
    transition:
      background-color 0.15s,
      border-color 0.15s;
  }

  &__input:checked + &__box {
    background: var(--color-primary);
    border-color: var(--color-primary);
  }

  &__input:focus-visible + &__box {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  &--invalid &__box {
    border-color: var(--color-primary);
  }

  &--disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }
}
</style>
