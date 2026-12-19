<script setup lang="ts">
import type { PaymentChoice, PaymentMethodId } from '~/types'

// Ödeme 3. adım: yöntem + simüle kart formu. Onaylanınca sipariş Firestore'a yazılır.
const cart = useCartStore()
const checkout = useCheckoutStore()
const { placeOrder } = useOrders()

const submitting = ref(false)
const submitError = ref('')
// Sayfa boyunca aynı kalır: "tekrar dene" ikinci bir sipariş açmaz
const orderId = createOrderId()

const disabledMethods = computed<PaymentMethodId[]>(() => (checkout.shippingMethodId === 'store-pickup' ? ['cash-on-delivery'] : []))
const method = computed<PaymentMethodId>({
  get: () => {
    const chosen = checkout.paymentMethod ?? 'card'
    return disabledMethods.value.includes(chosen) ? 'card' : chosen
  },
  set: (id) => checkout.setPaymentMethod(id),
})

async function onSubmit(payment: PaymentChoice): Promise<void> {
  if (submitting.value) return
  submitting.value = true
  submitError.value = ''
  try {
    await placeOrder(orderId, payment)
  } catch (error) {
    submitError.value = getFirebaseErrorMessage(error, 'Siparişiniz oluşturulamadı, lütfen tekrar deneyin.')
    submitting.value = false
    return
  }
  // Önce onay sayfasına geçilir; sepet burada boşaltılsaydı özet bir an 0 TL görünürdü
  await navigateTo(`/siparis-onay/${orderId}`, { replace: true })
  cart.clear()
  checkout.reset()
}
</script>

<template>
  <section class="payment-step">
    <AppHeading :level="1" size="lg">Ödeme</AppHeading>
    <dl v-if="checkout.address && checkout.shippingMethod" class="payment-step__review">
      <div>
        <dt>Adres <AppLink to="/odeme/adres" variant="underline">Değiştir</AppLink></dt>
        <dd>{{ checkout.address.title }}: {{ checkout.address.line }}, {{ checkout.address.district }} / {{ checkout.address.city }}</dd>
      </div>
      <div>
        <dt>Kargo <AppLink to="/odeme/kargo" variant="underline">Değiştir</AppLink></dt>
        <dd>{{ checkout.shippingMethod.label }}<template v-if="checkout.pickupStore">: {{ checkout.pickupStore.name }}</template> ({{ checkout.shippingMethod.estimatedDays }})</dd>
      </div>
    </dl>
    <PaymentForm
      v-model:method="method"
      :total="checkout.total"
      :submitting="submitting"
      :error="submitError"
      :disabled-methods="disabledMethods"
      @submit="onSubmit"
    />
  </section>
</template>

<style scoped lang="scss">
.payment-step {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);

  &__review {
    display: grid;
    gap: var(--space-4);
    margin: 0;
    padding: var(--space-4);
    border-radius: var(--radius-md);
    background: var(--color-bg-soft);

    @include tablet {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    dt {
      display: flex;
      justify-content: space-between;
      font-weight: var(--font-weight-semibold);
    }

    dd {
      margin: 0;
      overflow-wrap: anywhere;
    }
  }
}
</style>
