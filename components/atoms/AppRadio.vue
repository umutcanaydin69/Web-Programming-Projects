<script setup lang="ts">
interface Props {
  /** Bu radyonun temsil ettiği değer; v-model bu değere eşitse seçilidir */
  value: string
  name: string
  label?: string
  disabled?: boolean
}

withDefaults(defineProps<Props>(), { label: undefined, disabled: false })

defineOptions({ inheritAttrs: false })

const model = defineModel<string>({ default: '' })
</script>

<template>
  <label class="app-radio" :class="{ 'app-radio--disabled': disabled, 'app-radio--checked': model === value }">
    <input
      v-model="model"
      type="radio"
      class="app-radio__input"
      :name="name"
      :value="value"
      :disabled="disabled"
      v-bind="$attrs"
    />
    <span class="app-radio__dot" aria-hidden="true" />
    <span v-if="label || $slots.default" class="app-radio__label">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>

<style scoped lang="scss">
.app-radio {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  cursor: pointer;

  &__input {
    position: absolute;
    opacity: 0;
    width: 18px;
    height: 18px;
    margin: 0;
    cursor: inherit;
  }

  &__dot {
    flex-shrink: 0;
    width: 18px;
    height: 18px;
    border: 1px solid var(--color-border-strong);
    border-radius: 50%;
    background: var(--color-bg);
    transition: border-color 0.15s;
  }

  &__input:checked + &__dot {
    border: 5px solid var(--color-primary);
  }

  &__input:focus-visible + &__dot {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  &--disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }
}
</style>
