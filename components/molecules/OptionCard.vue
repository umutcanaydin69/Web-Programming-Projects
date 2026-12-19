<script setup lang="ts">
/** Radyo düğmeli seçenek kartı: kargo ve ödeme yöntemi seçiminde kullanılır. Sağdaki `end` slotu ücret içindir. */
interface Props {
  value: string
  name: string
  title: string
  description?: string
  disabled?: boolean
}

withDefaults(defineProps<Props>(), { description: undefined, disabled: false })

const model = defineModel<string>({ default: '' })
</script>

<template>
  <div class="option-card" :class="{ 'option-card--selected': model === value }">
    <AppRadio v-model="model" :value="value" :name="name" :disabled="disabled">
      <span class="option-card__text">
        <strong class="option-card__title">{{ title }}</strong>
        <span v-if="description" class="option-card__desc">{{ description }}</span>
      </span>
      <span v-if="$slots.end" class="option-card__end"><slot name="end" /></span>
    </AppRadio>
  </div>
</template>

<style scoped lang="scss">
.option-card {
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  background: var(--color-bg);
  transition: border-color 0.15s;

  &--selected {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 1px var(--color-primary);
  }

  // AppRadio sınıfı input'a geçirir (inheritAttrs: false), bu yüzden kökü :deep ile hedeflenir
  :deep(.app-radio) {
    display: flex;
    padding: var(--space-4);
  }

  :deep(.app-radio__label) {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
  }

  &__text {
    display: flex;
    flex-direction: column;
  }

  &__title {
    font-size: var(--font-size-md);
    color: var(--color-text-strong);
  }

  &__desc {
    font-size: var(--font-size-sm);
  }

  &__end {
    flex-shrink: 0;
    text-align: right;
  }
}
</style>
