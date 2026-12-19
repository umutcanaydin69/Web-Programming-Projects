<script setup lang="ts">
import type { ProductSort } from '~/types'

interface Props {
  /** Gösterilecek seçenekler; verilmezse hepsi */
  only?: ProductSort[]
}

const props = withDefaults(defineProps<Props>(), { only: undefined })

const model = defineModel<ProductSort>({ default: 'recommended' })
const id = `sort-${useId()}`

const options = computed(() =>
  props.only ? PRODUCT_SORT_OPTIONS.filter((o) => props.only?.includes(o.value as ProductSort)) : PRODUCT_SORT_OPTIONS,
)

// AppSelect string ile çalışır; burada yalnızca geçerli ProductSort değerleri kabul edilir
const value = computed({
  get: () => model.value,
  set: (v: string) => {
    if (isProductSort(v)) model.value = v
  },
})
</script>

<template>
  <div class="sort-select">
    <label :for="id" class="sort-select__label"><AppIcon name="sort" :size="16" /> Sırala</label>
    <AppSelect :id="id" v-model="value" :options="options" size="sm" />
  </div>
</template>

<style scoped lang="scss">
.sort-select {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex: 0 1 260px;
  min-width: 0;

  &__label {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    flex-shrink: 0;
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    color: var(--color-text-dark);
  }
}
</style>
