import type { CheckoutStep } from '~/types'
import { CHECKOUT_STEPS } from '~/stores/checkout'

/**
 * Ödeme adımları sırayla yapılır: adres seçilmeden kargoya, kargo seçilmeden ödemeye geçilemez.
 * Adres çubuğuna elle `/odeme/odeme` yazan kullanıcı girebileceği en ileri adıma gönderilir.
 */
export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) return
  const step = to.path.split('/')[2]
  if (!isCheckoutStep(step)) return navigateTo('/odeme/adres')

  const checkout = useCheckoutStore()
  checkout.restore()
  if (!checkout.canEnter(step)) {
    return navigateTo(`/odeme/${checkout.furthestStep}`)
  }
})

function isCheckoutStep(value: unknown): value is CheckoutStep {
  return CHECKOUT_STEPS.some((s) => s === value)
}
