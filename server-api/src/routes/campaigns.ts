import { Router } from 'express'
import type { ApiResponse, Campaign, CampaignSummary, ProductListResponse } from '../../../types/index.js'
import { db } from '../data/store.js'
import { listProducts } from '../services/products.js'
import { findBySlug, queryEnum } from '../utils/query.js'

export const campaignsRouter = Router()

// Kampanyanın aktif olup olmadığı isteğin geldiği günün tarihine göre hesaplanır.
const today = (): string => new Date().toISOString().slice(0, 10)
const isActive = (c: Campaign): boolean => c.startsAt <= today() && today() <= c.endsAt

export function toSummary({ productIds, ...rest }: Campaign): CampaignSummary {
  return { ...rest, productCount: productIds.length }
}

const STATUSES = ['active', 'ended', 'all'] as const

/** GET /api/campaigns — ?status=active|ended|all (varsayılan active) */
campaignsRouter.get('/', (req, res) => {
  const status = queryEnum(req.query.status, 'status', STATUSES) ?? 'active'
  const list = db.campaigns
    .filter((c) => status === 'all' || (status === 'active' ? isActive(c) : c.endsAt < today()))
    .sort((a, b) => a.endsAt.localeCompare(b.endsAt))
  const body: ApiResponse<CampaignSummary[]> = { data: list.map(toSummary) }
  res.json(body)
})

/** GET /api/campaigns/:slug */
campaignsRouter.get('/:slug', (req, res) => {
  const body: ApiResponse<CampaignSummary> = { data: toSummary(findBySlug(db.campaigns, req.params.slug, 'Kampanya')) }
  res.json(body)
})

/** GET /api/campaigns/:slug/products — kampanya ürünleri, /api/products ile aynı filtre/sıralama/sayfalama */
campaignsRouter.get('/:slug/products', (req, res) => {
  const campaign = findBySlug(db.campaigns, req.params.slug, 'Kampanya')
  const ids = new Set(campaign.productIds)
  const body: ProductListResponse = listProducts(db.products.filter((p) => ids.has(p.id)), req.query)
  res.json(body)
})
