/**
 * API duman testi: çalışan API'ye (npm run api) istek atar, durum kodlarını ve yanıt biçimini kontrol eder.
 * Çalıştırma: npm run api:test
 */
const BASE = process.env.API_BASE ?? 'http://localhost:3001/api'

interface Check {
  path: string
  status: number
  /** Verilirse istek bu JSON gövdesiyle POST edilir */
  post?: unknown
  /** Yanıt gövdesi üzerinde ek doğrulama; hata mesajı döndürürse test başarısız olur */
  verify?: (body: unknown) => string | undefined
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null
const dataOf = (b: unknown): unknown => (isRecord(b) ? b.data : undefined)
const arr = (b: unknown): unknown[] => {
  const d = dataOf(b)
  return Array.isArray(d) ? d : []
}
const meta = (b: unknown): Record<string, unknown> => (isRecord(b) && isRecord(b.meta) ? b.meta : {})
const field = (item: unknown, key: string): unknown => (isRecord(item) ? item[key] : undefined)
const errorCode = (b: unknown): unknown => (isRecord(b) && isRecord(b.error) ? b.error.code : undefined)

const isSorted = (nums: number[], dir: 'asc' | 'desc'): boolean =>
  nums.every((n, i) => i === 0 || (dir === 'asc' ? (nums[i - 1] ?? n) <= n : (nums[i - 1] ?? n) >= n))
const prices = (b: unknown): number[] => arr(b).map((p) => Number(field(p, 'price')))

const contact = { name: 'Deneme Kişi', email: 'deneme@ornek.example', subject: 'siparis', message: 'Siparişim ne zaman kargoya verilir?' }

const checks: Check[] = [
  { path: '/health', status: 200 },
  { path: '/home', status: 200, verify: (b) => (Array.isArray(field(dataOf(b), 'bestSellers')) ? undefined : 'bestSellers yok') },
  { path: '/banners', status: 200, verify: (b) => (arr(b).length >= 3 ? undefined : 'banner sayısı az') },
  { path: '/products', status: 200, verify: (b) => (Number(meta(b).total) >= 100 ? undefined : 'ürün sayısı 100\'den az') },
  { path: '/products?category=edebiyat&sort=price-asc&limit=10', status: 200, verify: (b) => (isSorted(prices(b), 'asc') ? undefined : 'fiyat artan sıralı değil') },
  { path: '/products?sort=price-desc&page=2&limit=5', status: 200, verify: (b) => (meta(b).page === 2 && arr(b).length === 5 && isSorted(prices(b), 'desc') ? undefined : 'sayfalama/sıralama hatalı') },
  { path: '/products?minPrice=100&maxPrice=200', status: 200, verify: (b) => (prices(b).every((p) => p >= 100 && p <= 200) ? undefined : 'fiyat aralığı dışı ürün var') },
  { path: '/products?inStock=true&limit=60', status: 200, verify: (b) => (arr(b).every((p) => Number(field(p, 'stock')) > 0) ? undefined : 'stokta olmayan ürün döndü') },
  {
    path: '/products?publisher=ada-cocuk-yayinlari,defterhane&limit=60',
    status: 200,
    verify: (b) => {
      const slugs = new Set(arr(b).map((p) => String(field(field(p, 'publisher'), 'slug'))))
      return slugs.size === 2 && slugs.has('ada-cocuk-yayinlari') && slugs.has('defterhane') ? undefined : 'çoklu yayınevi filtresi hatalı'
    },
  },
  { path: '/products?q=kpss', status: 200, verify: (b) => (arr(b).length > 0 ? undefined : 'arama sonuç vermedi') },
  { path: '/products?sort=yanlis', status: 400, verify: (b) => (errorCode(b) === 'BAD_REQUEST' ? undefined : 'hata gövdesi hatalı') },
  { path: '/products?minPrice=500&maxPrice=100', status: 400 },
  { path: '/products?page=0', status: 400 },
  { path: '/products/olmayan-urun', status: 404, verify: (b) => (errorCode(b) === 'NOT_FOUND' ? undefined : 'hata gövdesi hatalı') },
  { path: '/categories', status: 200, verify: (b) => (arr(b).length >= 10 ? undefined : 'ana kategori sayısı 10\'dan az') },
  { path: '/categories?flat=true', status: 200 },
  { path: '/categories/roman', status: 200, verify: (b) => (Array.isArray(field(dataOf(b), 'breadcrumb')) ? undefined : 'breadcrumb yok') },
  { path: '/categories/olmayan', status: 404 },
  { path: '/publishers', status: 200, verify: (b) => (arr(b).length >= 8 ? undefined : 'yayınevi sayısı 8\'den az') },
  { path: '/publishers?sort=popular', status: 200 },
  { path: '/authors?letter=E', status: 200 },
  {
    path: '/publishers/defterhane/products?sort=price-asc',
    status: 200,
    verify: (b) => {
      const pubs = field(field(b, 'facets'), 'publishers')
      return Array.isArray(pubs) && pubs.length === 1 ? undefined : 'yayınevi facet\'i yalnızca bu yayınevini içermeli'
    },
  },
  { path: '/publishers/olmayan/products', status: 404 },
  { path: '/campaigns', status: 200 },
  { path: '/campaigns?status=all', status: 200 },
  { path: '/campaigns?status=hepsi', status: 400 },
  { path: '/search?q=a', status: 400 },
  { path: '/search?q=roman&sort=newest', status: 200 },
  { path: '/search/suggestions?q=coc', status: 200 },
  { path: '/contact', post: contact, status: 201, verify: (b) => (/^KK-\d{6}$/.test(String(field(dataOf(b), 'ticketNo'))) ? undefined : 'talep numarası hatalı') },
  { path: '/contact', post: { ...contact, email: 'hatali' }, status: 400, verify: (b) => (errorCode(b) === 'BAD_REQUEST' ? undefined : 'hata gövdesi hatalı') },
  { path: '/contact', post: { ...contact, message: 'kısa' }, status: 400 },
  { path: '/olmayan-uc', status: 404 },
]

async function getJson(path: string, post?: unknown): Promise<{ status: number; body: unknown }> {
  const init: RequestInit | undefined =
    post === undefined ? undefined : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(post) }
  const res = await fetch(BASE + path, init)
  return { status: res.status, body: (await res.json()) as unknown }
}

let failed = 0
// Örnek veriden bir slug alıp detay uçlarını da dene
const first = arr((await getJson('/products?limit=1')).body)[0]
const slug = String(field(first, 'slug'))
const productId = String(field(first, 'id'))
const campaignSlug = String(field(arr((await getJson('/campaigns?status=all')).body)[0], 'slug'))
const publisherSlug = String(field(arr((await getJson('/publishers')).body)[0], 'slug'))
const authorSlug = String(field(arr((await getJson('/authors')).body)[0], 'slug'))
checks.push(
  { path: `/products?ids=${productId},olmayan`, status: 200, verify: (b) => (arr(b).length === 1 ? undefined : 'yalnızca istenen ürün dönmeli') },
  { path: `/products/${slug}`, status: 200 },
  { path: `/products/${slug}/similar`, status: 200 },
  { path: `/products/${slug}/reviews?sort=rating-desc`, status: 200 },
  { path: `/campaigns/${campaignSlug}`, status: 200 },
  { path: `/campaigns/${campaignSlug}/products?sort=discount`, status: 200 },
  { path: `/publishers/${publisherSlug}`, status: 200 },
  { path: `/authors/${authorSlug}`, status: 200 },
  { path: `/authors/${authorSlug}/products`, status: 200 },
)

for (const c of checks) {
  const { status, body } = await getJson(c.path, c.post)
  const problem = status !== c.status ? `durum ${status}, beklenen ${c.status}` : c.verify?.(body)
  if (problem) failed++
  console.log(`${problem ? 'HATA' : 'OK  '} ${c.post ? 'POST ' : ''}${c.path}${problem ? ` → ${problem}` : ''}`)
}
console.log(`\n${checks.length - failed}/${checks.length} kontrol geçti`)
process.exit(failed ? 1 : 0)
