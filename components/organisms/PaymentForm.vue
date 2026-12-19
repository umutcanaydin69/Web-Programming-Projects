<script setup lang="ts">
import type { PaymentChoice, PaymentMethodId } from '~/types'
import type { ValidationRule } from '~/utils/validators'

/**
 * Ödeme yöntemi ve (simüle) kart formu.
 * Kart bilgisi yalnızca bu bileşende yaşar: store'a, depoya, Firestore'a yazılmaz; dışarıya sadece son 4 hane çıkar.
 */
interface Props {
  total: number
  submitting?: boolean
  error?: string
  /** Mağazadan teslimde kapıda ödeme yapılamaz */
  disabledMethods?: PaymentMethodId[]
}

const props = withDefaults(defineProps<Props>(), { submitting: false, error: '', disabledMethods: () => [] })
const emit = defineEmits<{ submit: [payment: PaymentChoice] }>()
const method = defineModel<PaymentMethodId>('method', { required: true })

/** Kart alanları yalnızca kartla ödemede zorunludur */
const whenCard =
  (rule: ValidationRule): ValidationRule =>
  (value, values) =>
    method.value === 'card' ? rule(value, values) : true

const { values, errorOf, touch, handleSubmit } = useFormValidation(
  { cardName: '', cardNumber: '', cardExpiry: '', cardCvc: '', terms: false },
  {
    cardName: [whenCard(rules.required('Kart üzerindeki adı girin.'))],
    cardNumber: [whenCard(rules.required('Kart numarasını girin.')), whenCard(rules.cardNumber())],
    cardExpiry: [whenCard(rules.required('Son kullanma tarihini girin.')), whenCard(rules.cardExpiry())],
    cardCvc: [whenCard(rules.required('CVC girin.')), whenCard(rules.cvc())],
    terms: [rules.required('Devam etmek için koşulları kabul etmelisiniz.')],
  },
)

// Yazarken biçimlendirme: "4242424242424242" → "4242 4242 4242 4242", "1228" → "12/28"
const cardNumber = computed({
  get: () => values.value.cardNumber,
  set: (v: string) => (values.value.cardNumber = formatCardNumber(v)),
})
const cardExpiry = computed({
  get: () => values.value.cardExpiry,
  set: (v: string) => (values.value.cardExpiry = formatCardExpiry(v)),
})

const onSubmit = handleSubmit((v) => {
  if (props.submitting) return
  emit('submit', {
    method: method.value,
    cardLast4: method.value === 'card' ? v.cardNumber.replace(/\D/g, '').slice(-4) : undefined,
  })
})
</script>

<template>
  <form class="payment-form" method="post" novalidate @submit="onSubmit">
    <FormAlert :message="error" />

    <fieldset class="payment-form__methods">
      <legend class="visually-hidden">Ödeme yöntemi</legend>
      <OptionCard
        v-for="m in PAYMENT_METHODS"
        :key="m.id"
        v-model="method"
        name="paymentMethod"
        :value="m.id"
        :title="m.label"
        :description="disabledMethods.includes(m.id) ? 'Mağazadan teslimde kullanılamaz' : m.description"
        :disabled="disabledMethods.includes(m.id)"
      />
    </fieldset>

    <div v-if="method === 'card'" class="payment-form__card">
      <p class="payment-form__notice">
        <AppIcon name="info" :size="18" />
        <span>Bu bir eğitim projesidir: gerçek kart bilgisi girmeyin, ödeme alınmaz. Deneme kartı: <strong>4242 4242 4242 4242</strong></span>
      </p>
      <FormField v-slot="{ id, describedBy, invalid }" class="payment-form__wide" label="Kart üzerindeki ad" required :error="errorOf('cardName')">
        <AppInput :id="id" v-model="values.cardName" name="cardName" autocomplete="off" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('cardName')" />
      </FormField>
      <FormField v-slot="{ id, describedBy, invalid }" class="payment-form__wide" label="Kart numarası" required :error="errorOf('cardNumber')">
        <AppInput :id="id" v-model="cardNumber" name="cardNumber" inputmode="numeric" autocomplete="off" placeholder="0000 0000 0000 0000" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('cardNumber')" />
      </FormField>
      <FormField v-slot="{ id, describedBy, invalid }" label="Son kullanma" required :error="errorOf('cardExpiry')">
        <AppInput :id="id" v-model="cardExpiry" name="cardExpiry" inputmode="numeric" autocomplete="off" placeholder="AA/YY" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('cardExpiry')" />
      </FormField>
      <FormField v-slot="{ id, describedBy, invalid }" label="CVC" required :error="errorOf('cardCvc')">
        <AppInput :id="id" v-model="values.cardCvc" name="cardCvc" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="000" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('cardCvc')" />
      </FormField>
    </div>

    <div>
      <AppCheckbox v-model="values.terms" name="terms" :invalid="Boolean(errorOf('terms'))" aria-describedby="payment-terms-error" aria-required="true">
        Kullanım koşullarını okudum, kabul ediyorum.
      </AppCheckbox>
      <p id="payment-terms-error" class="payment-form__error">{{ errorOf('terms') }}</p>
      <AppLink to="/kullanim-kosullari" target="_blank" variant="underline">Kullanım koşulları</AppLink>
    </div>

    <AppButton type="submit" size="lg" block uppercase :loading="submitting">Siparişi Onayla · {{ formatPrice(total) }}</AppButton>
  </form>
</template>

<style scoped lang="scss">
.payment-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);

  &__methods {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }

  &__card {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
    gap: var(--space-4);
  }

  &__wide,
  &__notice {
    grid-column: 1 / -1;
  }

  &__notice {
    display: flex;
    gap: var(--space-2);
    padding: var(--space-3);
    border-radius: var(--radius-md);
    background: var(--color-primary-soft);

    :deep(svg) {
      flex-shrink: 0;
      color: var(--color-primary);
    }
  }

  &__error {
    font-size: var(--font-size-sm);
    color: var(--color-primary);
  }
}
</style>
