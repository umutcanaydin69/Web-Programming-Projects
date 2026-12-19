import type { UseFetchOptions } from 'nuxt/app'

/**
 * Express API'den SSR uyumlu veri çekme. `useFetch` ile aynı imza, baseURL otomatik.
 * Örnek: `const { data } = await useApi<ApiResponse<Banner[]>>('/banners')`
 */
export function useApi<T>(url: string | (() => string), options: UseFetchOptions<T> = {}) {
  return useFetch(url, {
    ...options,
    $fetch: useNuxtApp().$api as typeof $fetch,
  })
}
