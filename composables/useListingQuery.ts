import type { LocationQueryRaw, LocationQueryValue } from 'vue-router'
import type { ActiveFilters, ProductFilters, ProductSort } from '~/types'

type QueryValue = LocationQueryValue | LocationQueryValue[] | undefined

/** Sorgudaki tek değeri okur (?a=1&a=2 gibi dizi gelirse ilkini alır) */
function first(value: QueryValue): string | undefined {
  const v = Array.isArray(value) ? value[0] : value
  return typeof v === 'string' && v.trim() !== '' ? v.trim() : undefined
}

function positiveNumber(value: QueryValue): number | undefined {
  const n = Number(first(value))
  return Number.isFinite(n) && n >= 0 ? n : undefined
}

const list = (value: QueryValue): string[] => first(value)?.split(',').filter(Boolean) ?? []

/**
 * Listeleme sayfalarının (kategori, arama, çok satanlar) filtre/sıralama/sayfa durumu.
 * Tek doğruluk kaynağı URL sorgusudur: paylaşılabilir bağlantı, geri tuşu ve SSR aynı sonucu verir.
 * Filtre veya sıralama değişince sayfa 1'e döner.
 */
export function useListingQuery(options: { defaultSort?: ProductSort } = {}) {
  const route = useRoute()
  const defaultSort = options.defaultSort ?? 'recommended'

  const filters = computed<ActiveFilters>(() => {
    const q = route.query
    const f: ActiveFilters = { publishers: list(q.publisher), authors: list(q.author), inStock: first(q.inStock) === 'true' }
    const minPrice = positiveNumber(q.minPrice)
    const maxPrice = positiveNumber(q.maxPrice)
    if (minPrice !== undefined) f.minPrice = minPrice
    if (maxPrice !== undefined) f.maxPrice = maxPrice
    return f
  })

  const sort = computed<ProductSort>(() => {
    const s = first(route.query.sort)
    return isProductSort(s) ? s : defaultSort
  })

  const page = computed(() => {
    const p = Math.floor(Number(first(route.query.page)))
    return Number.isFinite(p) && p >= 1 ? p : 1
  })

  /** Arama terimi ve arama sayfasındaki kategori daraltması */
  const q = computed(() => first(route.query.q) ?? '')
  const category = computed(() => first(route.query.category))

  /** `useProducts`'a verilecek API filtreleri (bağlam filtreleri `extra` ile eklenir) */
  function toApiFilters(extra: ProductFilters = {}): ProductFilters {
    const f = filters.value
    return {
      publisher: f.publishers.join(',') || undefined,
      author: f.authors.join(',') || undefined,
      minPrice: f.minPrice,
      maxPrice: f.maxPrice,
      inStock: f.inStock || undefined,
      sort: sort.value,
      page: page.value,
      ...extra,
    }
  }

  /** Mevcut sorguyu koruyarak değiştirir; undefined/boş değerler sorgudan silinir */
  function buildQuery(patch: Record<string, string | number | undefined>): LocationQueryRaw {
    const next: LocationQueryRaw = { ...route.query }
    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined || value === '') delete next[key]
      else next[key] = String(value)
    }
    if (next.sort === defaultSort) delete next.sort
    if (next.page === '1') delete next.page
    return next
  }

  async function applyFilters(f: ActiveFilters): Promise<void> {
    await navigateTo({
      query: buildQuery({
        publisher: f.publishers.join(','),
        author: f.authors.join(','),
        minPrice: f.minPrice,
        maxPrice: f.maxPrice,
        inStock: f.inStock ? 'true' : undefined,
        page: undefined,
      }),
    })
  }

  async function setSort(value: ProductSort): Promise<void> {
    await navigateTo({ query: buildQuery({ sort: value, page: undefined }) })
  }

  /** Sayfalama bağlantısı: gerçek <a href> olduğu için arama motorları sayfaları gezebilir */
  function pageLink(p: number) {
    return { query: buildQuery({ page: p }) }
  }

  return { filters, sort, page, q, category, toApiFilters, applyFilters, setSort, pageLink }
}
