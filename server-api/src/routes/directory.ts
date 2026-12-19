import { Router } from 'express'
import type { ApiResponse, Author, Publisher } from '../../../types/index.js'
import { db } from '../data/store.js'
import { findBySlug, normalizeText, queryEnum, queryString } from '../utils/query.js'

const SORTS = ['name', 'popular'] as const

/**
 * Yayınevi ve yazar uçları aynı kalıbı paylaşır:
 * GET /         ?letter=A (baş harf), ?q= (ad araması), ?sort=name|popular
 * GET /:slug    tek kayıt. Ürünleri: /api/products?publisher=slug veya ?author=slug
 */
function directoryRouter<T extends Publisher | Author>(list: readonly T[], label: string): Router {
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

  return router
}

export const publishersRouter = directoryRouter(db.publishers, 'Yayınevi')
export const authorsRouter = directoryRouter(db.authors, 'Yazar')
