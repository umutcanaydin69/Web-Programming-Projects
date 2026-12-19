import { Router } from 'express'
import type { ApiResponse, Author, Product, ProductListResponse, Publisher } from '../../../types/index.js'
import { db } from '../data/store.js'
import { listProducts } from '../services/products.js'
import { findBySlug, normalizeText, queryEnum, queryString } from '../utils/query.js'

const SORTS = ['name', 'popular'] as const

/**
 * Yayınevi ve yazar uçları aynı kalıbı paylaşır:
 * GET /         ?letter=A (baş harf), ?q= (ad araması), ?sort=name|popular
 * GET /:slug    tek kayıt
 * GET /:slug/products  kaydın ürünleri; /api/products ile aynı filtre/sıralama/sayfalama.
 *   (Facet'ler yalnızca bu kaydın ürünlerinden hesaplanır; /api/products?publisher= ile tüm katalog üzerinden hesaplanırdı.)
 */
function directoryRouter<T extends Publisher | Author>(
  list: readonly T[],
  label: string,
  owns: (product: Product, slug: string) => boolean,
): Router {
  const router = Router()

  router.get('/', (req, res) => {
    const letter = queryString(req.query.letter)
    const q = queryString(req.query.q)
    const sort = queryEnum(req.query.sort, 'sort', SORTS) ?? 'name'
    const items = list
      .filter((x) => !letter || x.name.toLocaleUpperCase('tr-TR').startsWith(letter.toLocaleUpperCase('tr-TR')))
      .filter((x) => !q || normalizeText(x.name).includes(normalizeText(q)))
      .sort((a, b) => (sort === 'popular' ? b.productCount - a.productCount : a.name.localeCompare(b.name, 'tr')))
    const body: ApiResponse<T[]> = { data: items }
    res.json(body)
  })

  router.get('/:slug', (req, res) => {
    const body: ApiResponse<T> = { data: findBySlug(list, req.params.slug, label) }
    res.json(body)
  })

  router.get('/:slug/products', (req, res) => {
    const item = findBySlug(list, req.params.slug, label)
    const body: ProductListResponse = listProducts(db.products.filter((p) => owns(p, item.slug)), req.query)
    res.json(body)
  })

  return router
}

export const publishersRouter = directoryRouter(db.publishers, 'Yayınevi', (p, slug) => p.publisher.slug === slug)
export const authorsRouter = directoryRouter(db.authors, 'Yazar', (p, slug) => p.authors.some((a) => a.slug === slug))
