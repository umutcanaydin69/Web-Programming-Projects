import type { MaybeRefOrGetter } from 'vue'
import type { ProductFilters, ProductListResponse } from '~/types'

/**
 * `GET /api/products` için reaktif liste: filtre değişince otomatik yeniden çeker (SSR uyumlu).
 * Kategori, arama, yayınevi ve yazar sayfaları bunu kullanır.
 */
export function useProducts(filters: MaybeRefOrGetter<ProductFilters>, options: { key?: string; path?: string } = {}) {
  // undefined / boş değerler sorguya yazılmaz; boolean'lar "true" olur
  const query = computed(() => {
    const out: Record<string, string | number> = {}
    for (const [k, v] of Object.entries(toValue(filters))) {
      if (v === undefined || v === '' || v === false) continue
      out[k] = typeof v === 'boolean' ? 'true' : v
    }
    return out
  })

  const { data, pending, error, refresh, status } = useApi<ProductListResponse>(options.path ?? '/products', {
    query,
    key: options.key,
  })

  return {
    products: computed(() => data.value?.data ?? []),
    meta: computed(() => data.value?.meta),
    facets: computed(() => data.value?.facets),
    pending,
    status,
    error,
    refresh,
  }
}
