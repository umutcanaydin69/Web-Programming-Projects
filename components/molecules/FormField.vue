<script setup lang="ts">
/**
 * Etiket + alan + yardım/hata metni. Alanı (AppInput, AppSelect...) slot olarak alır ve
 * erişilebilirlik bağlantılarını (id, aria-describedby, invalid) slot prop'ları ile verir:
 *
 * <FormField v-slot="{ id, describedBy, invalid }" label="E-posta" :error="errors.email">
 *   <AppInput :id="id" v-model="email" :aria-describedby="describedBy" :invalid="invalid" />
 * </FormField>
 */
interface Props {
  label: string
  error?: string
  hint?: string
  required?: boolean
  /** Verilmezse otomatik ve SSR uyumlu bir id üretilir */
  id?: string
  /** Etiketi görsel olarak gizler (ekran okuyucu yine okur) */
  hideLabel?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  error: undefined,
  hint: undefined,
  required: false,
  id: undefined,
  hideLabel: false,
})

const autoId = useId()
const fieldId = computed(() => props.id ?? `field-${autoId}`)
const hintId = computed(() => `${fieldId.value}-hint`)
const errorId = computed(() => `${fieldId.value}-error`)
// Hata varken ipucu metni gösterilmediği için yalnızca hata metnine bağlanır
const describedBy = computed(() => (props.error ? errorId.value : props.hint ? hintId.value : undefined))
</script>

<template>
  <div class="form-field" :class="{ 'form-field--invalid': error }">
    <label :for="fieldId" class="form-field__label" :class="{ 'visually-hidden': hideLabel }">
      {{ label }}
      <span v-if="required" class="form-field__required" aria-hidden="true">*</span>
    </label>
    <slot :id="fieldId" :described-by="describedBy" :invalid="Boolean(error)" />
    <p v-if="error" :id="errorId" class="form-field__error" role="alert">
      <AppIcon name="alert" :size="14" />
      {{ error }}
    </p>
    <p v-else-if="hint" :id="hintId" class="form-field__hint">{{ hint }}</p>
  </div>
</template>

<style scoped lang="scss">
.form-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);

  &__label {
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    color: var(--color-text-dark);
  }

  &__required {
    color: var(--color-primary);
  }

  &__error {
    display: flex;
    align-items: center;
    gap: var(--space-1);
    font-size: var(--font-size-sm);
    color: var(--color-primary);
  }

  &__hint {
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
  }
}
</style>
