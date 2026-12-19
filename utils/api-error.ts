/**
 * API veya ağ hatasını kullanıcıya gösterilecek Türkçe mesaja çevirir.
 * Express hataları `{ error: { code, message } }` gövdesiyle gelir.
 */
export function getApiErrorMessage(error: unknown, fallback = 'Bir hata oluştu, lütfen tekrar deneyin.'): string {
  if (typeof error !== 'object' || error === null) return fallback
  const data: unknown = 'data' in error ? error.data : undefined
  if (typeof data === 'object' && data !== null && 'error' in data) {
    const body: unknown = data.error
    if (typeof body === 'object' && body !== null && 'message' in body && typeof body.message === 'string') {
      return body.message
    }
  }
  if ('statusCode' in error && error.statusCode === undefined) return 'Sunucuya ulaşılamadı. Bağlantınızı kontrol edin.'
  return fallback
}

/** Giriş sonrası yönlendirme adresi yalnızca site içi bir yol olabilir (açık yönlendirme engeli) */
export function safeRedirect(value: unknown, fallback = '/'): string {
  if (typeof value !== 'string') return fallback
  return value.startsWith('/') && !value.startsWith('//') ? value : fallback
}
