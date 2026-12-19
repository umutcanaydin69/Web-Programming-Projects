import { Router } from 'express'
import type { ApiResponse, Category, CategoryDetail, CategoryNode, EntityRef } from '../../../types/index.js'
import { db } from '../data/store.js'
import { findBySlug, queryBoolean } from '../utils/query.js'

export const categoriesRouter = Router()

function buildTree(parentId: string | null): CategoryNode[] {
  return db.categories.filter((c) => c.parentId === parentId).map((c) => ({ ...c, children: buildTree(c.id) }))
}

/** GET /api/categories — ağaç (mega menü); ?flat=true ile düz liste */
categoriesRouter.get('/', (req, res) => {
  const flat = queryBoolean(req.query.flat, 'flat') ?? false
  const body: ApiResponse<CategoryNode[] | Category[]> = { data: flat ? db.categories : buildTree(null) }
  res.json(body)
})

/** GET /api/categories/:slug — kategori + breadcrumb + alt kategoriler. Ürünler: /api/products?category=slug */
categoriesRouter.get('/:slug', (req, res) => {
  const category = findBySlug(db.categories, req.params.slug, 'Kategori')
  const breadcrumb: EntityRef[] = []
  let current: Category | undefined = category
  while (current) {
    breadcrumb.unshift({ id: current.id, slug: current.slug, name: current.name })
    const parentId: string | null = current.parentId
    current = db.categories.find((c) => c.id === parentId)
  }
  const body: ApiResponse<CategoryDetail> = {
    data: { ...category, breadcrumb, children: db.categories.filter((c) => c.parentId === category.id) },
  }
  res.json(body)
})
