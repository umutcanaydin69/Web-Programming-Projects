/** Ödeme adımlarına boş sepetle girilemez. */
export default defineNuxtRouteMiddleware(() => {
  if (import.meta.server) return
  const cart = useCartStore()
  cart.restore() // ilk açılışta depo henüz okunmadıysa
  if (cart.isEmpty) {
    useToast().info('Ödeme adımına geçmek için sepetinize ürün ekleyin.', 'Sepetiniz boş')
    return navigateTo('/sepet')
  }
})
