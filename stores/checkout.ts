import { defineStore } from 'pinia'
import type { Address, CheckoutStep, PaymentMethodId, ShippingMethod, ShippingMethodId } from '~/types'
import { FREE_SHIPPING_THRESHOLD, useCartStore } from './cart'

const STORAGE_KEY = 'kitapklon:checkout'

export const CHECKOUT_STEPS: CheckoutStep[] = ['adres', 'kargo', 'odeme']

export const SHIPPING_METHODS: ShippingMethod[] = [
  { id: 'standard', label: 'Standart Kargo', description: `${FREE_SHIPPING_THRESHOLD} TL ve üzeri ücretsiz`, fee: 49.9, estimatedDays: '2-4 iş günü' },
  { id: 'express', label: 'Hızlı Kargo', description: 'Ertesi gün teslimat', fee: 89.9, estimatedDays: '1 iş günü' },
  { id: 'store-pickup', label: 'Mağazadan Teslim', description: 'Seçtiğiniz mağazadan ücretsiz alın', fee: 0, estimatedDays: '3-5 iş günü' },
]

interface CheckoutDraft {
  address: Address | null
  shippingMethodId: ShippingMethodId | null
  pickupStoreId?: string | null
  paymentMethod: PaymentMethodId | null
}

const isDraft = (v: unknown): v is CheckoutDraft => isRecord(v) && 'address' in v && 'shippingMethodId' in v

/**
 * Ödeme akışı taslağı: seçilen adres, kargo ve ödeme yöntemi.
 * Sayfa yenilenince kaybolmasın diye sessionStorage'da tutulur (sekme kapanınca silinir).
 * Kart bilgisi bu store'a ASLA yazılmaz; yalnızca ödeme formunda yerel olarak durur.
 */
export const useCheckoutStore = defineStore('checkout', () => {
  const cart = useCartStore()

  const address = ref<Address | null>(null)
  const shippingMethodId = ref<ShippingMethodId | null>(null)
  /** Mağazadan teslimde seçilen mağaza */
  const pickupStoreId = ref<string | null>(null)
  const paymentMethod = ref<PaymentMethodId | null>(null)
  const restored = ref(false)

  const shippingMethod = computed(() => SHIPPING_METHODS.find((m) => m.id === shippingMethodId.value) ?? null)

  const pickupStore = computed(() =>
    shippingMethodId.value === 'store-pickup' ? (STORE_LOCATIONS.find((s) => s.id === pickupStoreId.value) ?? null) : null,
  )

  const shippingFee = computed(() => {
    const method = shippingMethod.value
    if (!method) return 0
    if (method.id === 'standard' && cart.subtotal >= FREE_SHIPPING_THRESHOLD) return 0
    return method.fee
  })

  const total = computed(() => roundPrice(cart.subtotal + shippingFee.value))

  /** Bir adıma girmek için önceki adımlar tamamlanmış olmalı */
  function canEnter(step: CheckoutStep): boolean {
    if (step === 'adres') return true
    if (step === 'kargo') return address.value !== null
    if (address.value === null || shippingMethod.value === null) return false
    return shippingMethod.value.id !== 'store-pickup' || pickupStore.value !== null
  }

  /** Kullanıcının girebileceği en ileri adım */
  const furthestStep = computed<CheckoutStep>(() => [...CHECKOUT_STEPS].reverse().find(canEnter) ?? 'adres')

  function setAddress(next: Address): void {
    address.value = next
  }

  /** Seçili adres hesaptan silindiğinde; kargo seçimi kalır */
  function clearAddress(): void {
    address.value = null
  }

  function setShippingMethod(id: ShippingMethodId, storeId: string | null = null): void {
    shippingMethodId.value = id
    pickupStoreId.value = id === 'store-pickup' ? storeId : null
  }

  function setPaymentMethod(id: PaymentMethodId): void {
    paymentMethod.value = id
  }

  /** Sipariş tamamlanınca veya sepet boşalınca */
  function reset(): void {
    address.value = null
    shippingMethodId.value = null
    pickupStoreId.value = null
    paymentMethod.value = null
  }

  function restore(): void {
    if (restored.value) return
    const saved = readStorage(STORAGE_KEY, isDraft, 'session')
    if (saved) {
      address.value = saved.address
      shippingMethodId.value = saved.shippingMethodId
      pickupStoreId.value = saved.pickupStoreId ?? null
      paymentMethod.value = saved.paymentMethod
    }
    restored.value = true
  }

  watch([address, shippingMethodId, pickupStoreId, paymentMethod], ([a, s, store, p]) => {
    const draft: CheckoutDraft = { address: a, shippingMethodId: s, pickupStoreId: store, paymentMethod: p }
    if (restored.value) writeStorage(STORAGE_KEY, draft, 'session')
  })

  return {
    address,
    shippingMethodId,
    pickupStoreId,
    pickupStore,
    paymentMethod,
    shippingMethod,
    shippingFee,
    total,
    furthestStep,
    canEnter,
    setAddress,
    clearAddress,
    setShippingMethod,
    setPaymentMethod,
    reset,
    restore,
  }
})
