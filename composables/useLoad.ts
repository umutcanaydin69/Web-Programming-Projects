/**
 * Tarayıcıda yüklenen hesap verisi için yükleniyor / hata / yeniden dene durumu. Hemen yüklemeye başlar.
 * (API'den gelen SSR verisi için `useApi` kullanılır.)
 */
export function useLoad<T>(fetcher: () => Promise<T>, errorMessage: string) {
  const data = shallowRef<T | null>(null)
  const loading = ref(true)
  const error = ref('')

  async function load(): Promise<void> {
    loading.value = true
    error.value = ''
    try {
      data.value = await fetcher()
    } catch (cause) {
      error.value = getFirebaseErrorMessage(cause, errorMessage)
    } finally {
      loading.value = false
    }
  }
  void load()

  return { data, loading, error, load }
}
