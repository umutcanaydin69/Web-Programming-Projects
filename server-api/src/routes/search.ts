import { Router } from 'express'
import type { ApiResponse, EntityRef, ProductListResponse, SearchSuggestions } from '../../../types/index.js'
import { db } from '../data/store.js'
import { ApiError } from '../middleware/errors.js'
import { listProducts, matchesQuery, sortProducts } from '../services/products.js'
import { normalizeText, queryString } from '../utils/query.js'

export const searchRouter = Router()

function requireQuery(value: unknown): string {
  const q = queryString(value)
  if (!q || q.length < 2) throw new ApiError(400, 'BAD_REQUEST', 'Arama için en az 2 karakter girin ("q")')
  return q
}

/** GET /api/search?q= — /api/products ile aynı filtre/sıralama/sayfalama, q zorunlu */
searchRouter.get('/', (req, res) => {
  requireQuery(req.query.q)
  const body: ProductListResponse = listProducts(db.products, req.query)
  res.json(body)
})

/** GET /api/search/suggestions?q= — arama kutusu açılır önerileri */
searchRouter.get('/suggestions', (req, res) => {
  const q = normalizeText(requireQuery(req.query.q))
  const byName = <T extends EntityRef>(list: readonly T[]): EntityRef[] =>
    list
      .filter((x) => normalizeText(x.name).includes(q))
      .slice(0, 3)
      .map(({ id, slug, name }) => ({ id, slug, name }))

  const products = sortProducts(db.products.filter((p) => matchesQuery(p, q)), 'bestseller')
    .slice(0, 5)
    .map(({ id, slug, title, images, price }) => ({ id, slug, title, images, price }))

  const body: ApiResponse<SearchSuggestions> = {
    data: { products, authors: byName(db.authors), publishers: byName(db.publishers), categories: byName(db.categories) },
  }
  res.json(body)
})
