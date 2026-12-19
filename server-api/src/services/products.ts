import type {
  FacetOption,
  Product,
  ProductFacets,
  ProductFilters,
  ProductListResponse,
  ProductSort,
  ProductType,
} from '../../../types/index.js'
import { ApiError } from '../middleware/errors.js'
import { normalizeText, paginate, queryBoolean, queryEnum, queryInt, queryNumber, queryString } from '../utils/query.js'

export const PRODUCT_SORTS: readonly ProductSort[] = [
  'recommended', 'bestseller', 'newest', 'price-asc', 'price-desc', 'discount', 'rating', 'name-asc',
]
const PRODUCT_TYPES: readonly ProductType[] = ['book', 'stationery', 'hobby']

/** Sorgu parametrelerini doğrular; geçersiz değerde 400 fırlatır. */
export function parseProductFilters(query: Record<string, unknown>): Required<Pick<ProductFilters, 'sort' | 'page' | 'limit'>> & ProductFilters {
  const filters: Required<Pick<ProductFilters, 'sort' | 'page' | 'limit'>> & ProductFilters = {
    sort: queryEnum(query.sort, 'sort', PRODUCT_SORTS) ?? 'recommended',
    page: queryInt(query.page, 'page', { min: 1, max: 1000, fallback: 1 }),
    limit: queryInt(query.limit, 'limit', { min: 1, max: 60, fallback: 24 }),
  }
  const ids = queryString(query.ids)
  const category = queryString(query.category)
  const publisher = queryString(query.publisher)
  const author = queryString(query.author)
  const type = queryEnum(query.type, 'type', PRODUCT_TYPES)
  const minPrice = queryNumber(query.minPrice, 'minPrice')
  const maxPrice = queryNumber(query.maxPrice, 'maxPrice')
  const inStock = queryBoolean(query.inStock, 'inStock')
  const q = queryString(query.q)

  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    throw new ApiError(400, 'BAD_REQUEST', '"minPrice", "maxPrice" değerinden büyük olamaz')
  }
  if (ids) filters.ids = ids
  if (category) filters.category = category
  if (publisher) filters.publisher = publisher
  if (author) filters.author = author
  if (type) filters.type = type
  if (minPrice !== undefined) filters.minPrice = minPrice
  if (maxPrice !== undefined) filters.maxPrice = maxPrice
  if (inStock !== undefined) filters.inStock = inStock
  if (q) filters.q = q
  return filters
}

/** Başlık, yazar, yayınevi, kategori ve ISBN'de arar (Türkçe karakter duyarsız). */
export function matchesQuery(p: Product, q: string): boolean {
  const haystack = normalizeText(
    [p.title, p.publisher.name, p.category.name, ...p.authors.map((a) => a.name), p.bookDetails?.isbn ?? ''].join(' '),
  )
  return normalizeText(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term))
}

/** Bağlam filtreleri: sonuç kümesini belirler, facet'ler bunun üzerinden hesaplanır. */
function applyContextFilters(list: readonly Product[], f: ProductFilters): Product[] {
  const ids = splitList(f.ids)
  return list.filter(
    (p) =>
      (ids.length === 0 || ids.includes(p.id)) &&
      (!f.category || p.categoryPath.includes(f.category)) &&
      (!f.type || p.type === f.type) &&
      (!f.q || matchesQuery(p, f.q)),
  )
}

/** "a,b" → ['a', 'b']; filtre kenar çubuğundaki çoklu seçim için */
const splitList = (value: string | undefined): string[] =>
  value ? value.split(',').map((s) => s.trim()).filter(Boolean) : []

/** Kullanıcının kenar çubuğundan seçtiği daraltma filtreleri (yayınevi/yazar virgülle çoklu seçilebilir) */
function applyRefineFilters(list: readonly Product[], f: ProductFilters): Product[] {
  const publishers = splitList(f.publisher)
  const authors = splitList(f.author)
  return list.filter(
    (p) =>
      (publishers.length === 0 || publishers.includes(p.publisher.slug)) &&
      (authors.length === 0 || p.authors.some((a) => authors.includes(a.slug))) &&
      (f.minPrice === undefined || p.price >= f.minPrice) &&
      (f.maxPrice === undefined || p.price <= f.maxPrice) &&
      (!f.inStock || p.stock > 0),
  )
}

const recommendedScore = (p: Product): number =>
  p.salesCount / 5000 + p.rating / 5 + p.discountRate / 100 + (p.stock > 0 ? 1 : 0)

export function sortProducts(list: readonly Product[], sort: ProductSort): Product[] {
  const copy = [...list]
  const compare: Record<ProductSort, (a: Product, b: Product) => number> = {
    recommended: (a, b) => recommendedScore(b) - recommendedScore(a),
    bestseller: (a, b) => b.salesCount - a.salesCount,
    newest: (a, b) => b.publishedAt.localeCompare(a.publishedAt),
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    discount: (a, b) => b.discountRate - a.discountRate,
    rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
    'name-asc': (a, b) => a.title.localeCompare(b.title, 'tr'),
  }
  return copy.sort(compare[sort])
}

function countBy(list: readonly Product[], refs: (p: Product) => Array<{ slug: string; name: string }>): FacetOption[] {
  const map = new Map<string, FacetOption>()
  for (const p of list) {
    for (const r of refs(p)) {
      const entry = map.get(r.slug) ?? { slug: r.slug, name: r.name, count: 0 }
      entry.count++
      map.set(r.slug, entry)
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'tr'))
}

function buildFacets(list: readonly Product[]): ProductFacets {
  const prices = list.map((p) => p.price)
  return {
    categories: countBy(list, (p) => [p.category]),
    publishers: countBy(list, (p) => [p.publisher]),
    authors: countBy(list, (p) => p.authors),
    price: {
      min: prices.length ? Math.floor(Math.min(...prices)) : 0,
      max: prices.length ? Math.ceil(Math.max(...prices)) : 0,
    },
  }
}

/** Filtre → facet → daraltma → sıralama → sayfalama hattı */
export function listProducts(base: readonly Product[], query: Record<string, unknown>): ProductListResponse {
  const f = parseProductFilters(query)
  const context = applyContextFilters(base, f)
  const refined = applyRefineFilters(context, f)
  return { ...paginate(sortProducts(refined, f.sort), f.page, f.limit), facets: buildFacets(context) }
}
