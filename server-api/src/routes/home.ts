import { Router } from 'express'
import type { ApiResponse, Banner, HomeData } from '../../../types/index.js'
import { db } from '../data/store.js'
import { sortProducts } from '../services/products.js'
import { toSummary } from './campaigns.js'

export const bannersRouter = Router()
export const homeRouter = Router()

/** GET /api/banners — ana sayfa slider */
bannersRouter.get('/', (_req, res) => {
  const body: ApiResponse<Banner[]> = { data: db.banners }
  res.json(body)
})

/** GET /api/home — ana sayfa vitrin bölümlerini tek istekte döner */
homeRouter.get('/', (_req, res) => {
  const today = new Date().toISOString().slice(0, 10)
  const inStock = db.products.filter((p) => p.stock > 0)
  const body: ApiResponse<HomeData> = {
    data: {
      banners: db.banners,
      bestSellers: sortProducts(inStock, 'bestseller').slice(0, 12),
      newArrivals: sortProducts(inStock, 'newest').slice(0, 12),
      discounted: sortProducts(inStock, 'discount').slice(0, 12),
      featuredCategories: db.categories.filter((c) => c.parentId === null),
      campaigns: db.campaigns.filter((c) => c.startsAt <= today && today <= c.endsAt).map(toSummary),
      featuredPublishers: [...db.publishers].sort((a, b) => b.productCount - a.productCount).slice(0, 8),
    },
  }
  res.json(body)
})
