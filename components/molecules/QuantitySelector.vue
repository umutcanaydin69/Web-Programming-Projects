<script setup lang="ts">
interface Props {
  min?: number
  /** Genelde stok miktarı */
  max?: number
  size?: 'sm' | 'md'
  disabled?: boolean
  /** Ürün adı: "Kırmızı Kış adedi" gibi erişilebilir etiket için */
  label?: string
}

const props = withDefaults(defineProps<Props>(), {
  min: 1,
  max: 99,
  size: 'md',
  disabled: false,
  label: 'Adet',
})

const model = defineModel<number>({ default: 1 })

const clamp = (n: number): number => Math.min(Math.max(Math.round(n), props.min), props.max)

function step(delta: number): void {
  model.value = clamp(model.value + delta)
}

function onInput(event: Event): void {
  const n = Number((event.target as HTMLInputElement).value)
  if (Number.isFinite(n)) model.value = clamp(n)
  // Geçersiz değerde alanı mevcut değere geri döndür
  ;(event.target as HTMLInputElement).value = String(model.value)
}
</script>

<template>
  <div class="qty" :class="`qty--${size}`" role="group" :aria-label="label">
    <button
      type="button"
      class="qty__btn"
      :disabled="disabled || model <= min"
      aria-label="Adedi azalt"
      @click="step(-1)"
    >
      <AppIcon name="minus" :size="size === 'sm' ? 14 : 16" />
    </button>
    <input
      class="qty__input"
      type="number"
      inputmode="numeric"
      :min="min"
      :max="max"
      :value="model"
      :disabled="disabled"
      :aria-label="label"
      @change="onInput"
    />
    <button
      type="button"
      class="qty__btn"
      :disabled="disabled || model >= max"
      aria-label="Adedi artır"
      @click="step(1)"
    >
      <AppIcon name="plus" :size="size === 'sm' ? 14 : 16" />
    </button>
  </div>
</template>

<style scoped lang="scss">
.qty {
  display: inline-flex;
  align-items: stretch;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-sm);
  background: var(--color-bg);

  &--md {
    height: var(--button-height-lg);
  }
  &--sm {
    height: 32px;
  }

  &__btn {
    display: grid;
    place-items: center;
    width: 36px;
    border: 0;
    background: none;
    color: var(--color-primary);

    &:disabled {
      color: var(--color-border-strong);
      cursor: not-allowed;
    }
    &:not(:disabled):hover {
      background: var(--color-primary-soft);
    }
  }

  &--sm &__btn {
    width: 28px;
  }

  &__input {
    width: 40px;
    border: 0;
    border-inline: 1px solid var(--color-border);
    text-align: center;
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-strong);
    appearance: textfield;
    -moz-appearance: textfield;

    &::-webkit-outer-spin-button,
    &::-webkit-inner-spin-button {
      appearance: none;
      margin: 0;
    }
    &:focus {
      outline: 2px solid var(--color-primary);
      outline-offset: -2px;
    }
  }
}
</style>
