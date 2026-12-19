<script setup lang="ts">
/**
 * Fiyat aralığı filtresi: en az / en çok alanları ve "Uygula" düğmesi.
 * Her tuşta değil, yalnızca Uygula'da "apply" yayar (gereksiz API isteği olmasın diye).
 */
interface Props {
  /** Mevcut sonuç kümesindeki en düşük/en yüksek fiyat (placeholder olarak gösterilir) */
  bounds?: { min: number; max: number }
  min?: number
  max?: number
}

const props = withDefaults(defineProps<Props>(), { bounds: undefined, min: undefined, max: undefined })

const emit = defineEmits<{ apply: [range: { min?: number; max?: number }] }>()

const minText = ref(props.min?.toString() ?? '')
const maxText = ref(props.max?.toString() ?? '')
const error = ref('')

watch(
  () => [props.min, props.max] as const,
  ([min, max]) => {
    minText.value = min?.toString() ?? ''
    maxText.value = max?.toString() ?? ''
  },
)

function parse(text: string): number | undefined {
  const n = Number(text.replace(',', '.'))
  return text.trim() === '' || !Number.isFinite(n) ? undefined : n
}

function apply(): void {
  const min = parse(minText.value)
  const max = parse(maxText.value)
  if ((min !== undefined && min < 0) || (max !== undefined && max < 0)) {
    error.value = 'Fiyat negatif olamaz.'
    return
  }
  if (min !== undefined && max !== undefined && min > max) {
    error.value = 'En az fiyat, en çok fiyattan büyük olamaz.'
    return
  }
  error.value = ''
  emit('apply', { min, max })
}
</script>

<template>
  <form class="price-range" @submit.prevent="apply">
    <div class="price-range__inputs">
      <AppInput
        v-model="minText"
        size="sm"
        inputmode="decimal"
        :placeholder="bounds ? `En az ${bounds.min}` : 'En az'"
        aria-label="En az fiyat (TL)"
        :invalid="Boolean(error)"
      />
      <span aria-hidden="true">–</span>
      <AppInput
        v-model="maxText"
        size="sm"
        inputmode="decimal"
        :placeholder="bounds ? `En çok ${bounds.max}` : 'En çok'"
        aria-label="En çok fiyat (TL)"
        :invalid="Boolean(error)"
      />
    </div>
    <p v-if="error" class="price-range__error" role="alert">{{ error }}</p>
    <AppButton type="submit" variant="outline" size="sm" block>Uygula</AppButton>
  </form>
</template>

<style scoped lang="scss">
.price-range {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);

  &__inputs {
    display: flex;
    align-items: center;
    gap: var(--space-2);

    // Dar kenar çubuğunda iki alan eşit paylaşsın, taşmasın
    > :not(span) {
      flex: 1;
      min-width: 0;
    }
  }

  &__error {
    font-size: var(--font-size-sm);
    color: var(--color-primary);
  }
}
</style>
