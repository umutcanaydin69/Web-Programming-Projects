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

  // 'app:mounted' yetmez: sayfalar async (Suspense) olduğu için hidrasyon ondan sonra biter.
  // 'app:suspense:resolve' tüm sayfa hidrasyonu tamamlandığında bir kez çalışır.
  if (nuxtApp.isHydrating && nuxtApp.payload.serverRendered) nuxtApp.hooks.hookOnce('app:suspense:resolve', restoreAll)
  else restoreAll()
})
