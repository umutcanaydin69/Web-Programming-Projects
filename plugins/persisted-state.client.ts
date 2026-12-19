/**
 * Sepet, favoriler, ödeme taslağı ve son bakılanlar tarayıcı deposundan geri yüklenir.
 *
 * Sunucuda render edilen sayfalarda bu iş hidrasyondan SONRA yapılır: sunucu boş sepetle render eder,
 * istemci hemen dolu sepetle başlasaydı HTML uyuşmazlığı (hydration mismatch) olurdu.
 * Yalnızca istemcide render edilen sayfalarda (sepet, ödeme, hesap) hemen yüklenir ki middleware doğru veriyi görsün.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const restoreAll = (): void => {
    useCartStore().restore()
    useFavoritesStore().restore()
    useCheckoutStore().restore()
    useCatalogStore().restore()
  }

  if (nuxtApp.payload.serverRendered) nuxtApp.hook('app:mounted', restoreAll)
  else restoreAll()
})
