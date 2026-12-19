<script setup lang="ts">
import type { IconName } from '~/utils/icons'

interface Props {
  type?: 'text' | 'email' | 'password' | 'tel' | 'number' | 'search'
  placeholder?: string
  size?: 'sm' | 'md'
  invalid?: boolean
  disabled?: boolean
  /** Solda gösterilecek ikon (ör. arama kutusunda büyüteç) */
  icon?: IconName
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  placeholder: undefined,
  size: 'md',
  invalid: false,
  disabled: false,
  icon: undefined,
})

// id, name, autocomplete, aria-* gibi öznitelikler doğrudan <input>'a geçer
defineOptions({ inheritAttrs: false })

const model = defineModel<string>({ default: '' })
const showPassword = ref(false)
const inputType = computed(() => (props.type === 'password' && showPassword.value ? 'text' : props.type))
const inputRef = ref<HTMLInputElement | null>(null)

defineExpose({ focus: () => inputRef.value?.focus() })
</script>

<template>
  <div
    class="app-input"
    :class="[`app-input--${size}`, { 'app-input--invalid': invalid, 'app-input--disabled': disabled, 'app-input--with-icon': icon }]"
  >
    <AppIcon v-if="icon" :name="icon" class="app-input__icon" :size="size === 'sm' ? 16 : 20" />
    <input
      ref="inputRef"
      v-model="model"
      class="app-input__field"
      :type="inputType"
      :placeholder="placeholder"
      :disabled="disabled"
      :aria-invalid="invalid || undefined"
      v-bind="$attrs"
    />
    <button
      v-if="type === 'password'"
      type="button"
      class="app-input__toggle"
      :aria-label="showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'"
      :aria-pressed="showPassword"
      @click="showPassword = !showPassword"
    >
      <AppIcon :name="showPassword ? 'eye-off' : 'eye'" :size="18" />
    </button>
  </div>
</template>

<style scoped lang="scss">
.app-input {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  background: var(--color-bg);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-sm);
  transition: border-color 0.15s;

  &:focus-within {
    border-color: var(--color-primary);
  }

  &--md {
    height: var(--input-height);
  }
  &--sm {
    height: 38px;
  }

  &--invalid {
    border-color: var(--color-primary);
    background: var(--color-primary-soft);
  }

  &--disabled {
    background: var(--color-bg-soft);
    opacity: 0.7;
  }

  &__icon {
    margin-left: var(--space-4);
    color: var(--color-primary);
  }

  &__field {
    flex: 1;
    min-width: 0;
    height: 100%;
    padding: 0 var(--space-4);
    border: 0;
    background: transparent;
    color: var(--color-text-strong);
    outline: none;

    &::placeholder {
      color: var(--color-text-muted);
    }
  }

  &--with-icon &__field {
    padding-left: var(--space-3);
  }

  &__toggle {
    display: grid;
    place-items: center;
    width: 44px;
    height: 100%;
    border: 0;
    background: none;
    color: var(--color-text-muted);

    &:hover,
    &:focus-visible {
      color: var(--color-text-strong);
    }
  }
}
</style>
