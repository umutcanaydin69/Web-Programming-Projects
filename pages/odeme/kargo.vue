<script setup lang="ts">
import type { ShippingMethod } from '~/types'
import { FREE_SHIPPING_THRESHOLD } from '~/stores/cart'
import { SHIPPING_METHODS } from '~/stores/checkout'

// Ödeme 2. adım: kargo yöntemi; mağazadan teslimde mağaza seçimi de zorunlu.
const cart = useCartStore()
const checkout = useCheckoutStore()

const pickupOptions = STORE_LOCATIONS.filter((s) => s.services.includes(PICKUP_SERVICE)).map((s) => ({
  value: s.id,
  label: `${s.city} · ${s.name}`,
}))

// Seçim anında store'a yazılır ki yandaki özet güncel kargo ücretini göstersin
const method = computed({
  get: () => checkout.shippingMethodId ?? '',
  set: (id: string) => {
    const found = SHIPPING_METHODS.find((m) => m.id === id)
    if (found) checkout.setShippingMethod(found.id)
  },
})
const storeId = computed({
  get: () => checkout.pickupStoreId ?? '',
  set: (id: string) => checkout.setShippingMethod('store-pickup', id),
})
if (!checkout.shippingMethodId) checkout.setShippingMethod('standard')

const storeError = ref('')
watch([method, storeId], () => (storeError.value = ''))

const feeOf = (m: ShippingMethod): number => (m.id === 'standard' && cart.subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : m.fee)

async function onContinue(): Promise<void> {
  if (!checkout.canEnter('odeme')) {
    storeError.value = 'Teslim alacağınız mağazayı seçin.'
    document.querySelector<HTMLElement>('[name="pickupStore"]')?.focus()
    return
  }
  await navigateTo('/odeme/odeme')
}
</script>

<template>
  <section class="shipping-step">
    <AppHeading :level="1" size="lg">Kargo Seçimi</AppHeading>

    <fieldset class="shipping-step__methods">
      <legend class="visually-hidden">Kargo yöntemi</legend>
      <OptionCard
        v-for="m in SHIPPING_METHODS"
        :key="m.id"
        v-model="method"
        name="shippingMethod"
        :value="m.id"
        :title="m.label"
        :description="`${m.description} · ${m.estimatedDays}`"
      >
        <template #end>
          <span v-if="feeOf(m) === 0" class="shipping-step__free">Ücretsiz</span>
          <AppPrice v-else :value="feeOf(m)" size="sm" />
        </template>
      </OptionCard>
    </fieldset>

    <FormField v-if="method === 'store-pickup'" v-slot="{ id, describedBy, invalid }" label="Teslim alınacak mağaza" required :error="storeError">
      <AppSelect :id="id" v-model="storeId" name="pickupStore" placeholder="Mağaza seçin" :options="pickupOptions" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" />
    </FormField>

    <div class="shipping-step__actions">
      <AppButton to="/odeme/adres" variant="ghost" size="lg" icon-left="chevron-left">Adrese Dön</AppButton>
      <AppButton size="lg" icon-right="chevron-right" @click="onContinue">Ödemeye Geç</AppButton>
    </div>
  </section>
</template>

<style scoped lang="scss">
.shipping-step {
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

  &__free {
    color: var(--color-success-dark);
    font-weight: var(--font-weight-semibold);
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: var(--space-3);
  }
}
</style>
