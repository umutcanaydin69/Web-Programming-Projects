import { Router } from 'express'
import type { ApiResponse, PaginatedResponse, Product, ProductListResponse, Review } from '../../../types/index.js'
import { db } from '../data/store.js'
import { listProducts } from '../services/products.js'
import { findBySlug, paginate, queryEnum, queryInt } from '../utils/query.js'

export const productsRouter = Router()

/** GET /api/products — filtre (category, publisher, author, type, minPrice, maxPrice, inStock, q), sort, page, limit */
productsRouter.get('/', (req, res) => {
  const body: ProductListResponse = listProducts(db.products, req.query)
  res.json(body)
})

/** GET /api/products/:slug */
productsRouter.get('/:slug', (req, res) => {
  const body: ApiResponse<Product> = { data: findBySlug(db.products, req.params.slug, 'Ürün') }
  res.json(body)
})

/** GET /api/products/:slug/similar — önce aynı alt kategori, sonra aynı ana kategori */
productsRouter.get('/:slug/similar', (req, res) => {
  const product = findBySlug(db.products, req.params.slug, 'Ürün')
  const limit = queryInt(req.query.limit, 'limit', { min: 1, max: 24, fallback: 12 })
  const others = db.products.filter((p) => p.id !== product.id)
  const sameLeaf = others.filter((p) => p.category.id === product.category.id)
  const sameTop = others.filter((p) => p.category.id !== product.category.id && p.categoryPath[0] === product.categoryPath[0])
  const body: ApiResponse<Product[]> = {
    data: [...sameLeaf, ...sameTop].sort((a, b) => b.salesCount - a.salesCount).slice(0, limit),
  }
  res.json(body)
})

const REVIEW_SORTS = ['newest', 'rating-desc', 'rating-asc'] as const

/** GET /api/products/:slug/reviews — örnek yorumlar, sort + sayfalama */
productsRouter.get('/:slug/reviews', (req, res) => {
  const product = findBySlug(db.products, req.params.slug, 'Ürün')
  const sort = queryEnum(req.query.sort, 'sort', REVIEW_SORTS) ?? 'newest'
  const page = queryInt(req.query.page, 'page', { min: 1, max: 1000, fallback: 1 })
  const limit = queryInt(req.query.limit, 'limit', { min: 1, max: 50, fallback: 10 })
  const list = db.reviews
    .filter((r) => r.productId === product.id)
    .sort((a, b) =>
      sort === 'rating-desc' ? b.rating - a.rating : sort === 'rating-asc' ? a.rating - b.rating : b.createdAt.localeCompare(a.createdAt),
    )
  const body: PaginatedResponse<Review> = paginate(list, page, limit)
  res.json(body)
})
