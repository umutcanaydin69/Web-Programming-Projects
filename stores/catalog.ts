import { defineStore } from 'pinia'
import type { ApiResponse, CategoryNode, Product } from '~/types'

const RECENT_KEY = 'kitapklon:recently-viewed'
const RECENT_LIMIT = 12

type RecentProduct = Pick<Product, 'id' | 'slug' | 'title' | 'images' | 'price'>

const isRecent = (v: unknown): v is RecentProduct =>
  isRecord(v) && typeof v.id === 'string' && typeof v.slug === 'string' && Array.isArray(v.images)

/**
 * Katalog: kategori ağacı (header, mega menü, mobil menü, breadcrumb) ve son bakılan ürünler.
 * Ağaç sunucuda bir kez çekilir; Pinia durumu SSR yükü ile istemciye aktarılır, ikinci istek atılmaz.
 */
export const useCatalogStore = defineStore('catalog', () => {
  const categories = ref<CategoryNode[]>([])
  const recentlyViewed = ref<RecentProduct[]>([])
  let loading: Promise<CategoryNode[]> | null = null

  /** slug → düğüm ve slug → üst düğüm eşlemeleri */
  const index = computed(() => {
    const bySlug = new Map<string, CategoryNode>()
    const parentOf = new Map<string, string>()
    const walk = (nodes: CategoryNode[], parent?: string) => {
      for (const node of nodes) {
        bySlug.set(node.slug, node)
        if (parent) parentOf.set(node.slug, parent)
        walk(node.children, node.slug)
      }
    }
    walk(categories.value)
    return { bySlug, parentOf }
  })

  async function ensureCategories(): Promise<CategoryNode[]> {
    if (categories.value.length) return categories.value
    loading ??= useNuxtApp()
      .$api<ApiResponse<CategoryNode[]>>('/categories')
      .then((res) => (categories.value = res.data))
      .finally(() => (loading = null))
    return loading
  }

  function findCategory(slug: string): CategoryNode | undefined {
    return index.value.bySlug.get(slug)
  }

  /** Kökten verilen kategoriye kadar yol (breadcrumb için) */
  function categoryPath(slug: string): CategoryNode[] {
    const path: CategoryNode[] = []
    let current: string | undefined = slug
    while (current) {
      const node = index.value.bySlug.get(current)
      if (!node) break
      path.unshift(node)
      current = index.value.parentOf.get(current)
    }
    return path
  }

  function addRecentlyViewed(product: Product): void {
    const entry: RecentProduct = { id: product.id, slug: product.slug, title: product.title, images: product.images.slice(0, 1), price: product.price }
    recentlyViewed.value = [entry, ...recentlyViewed.value.filter((p) => p.id !== product.id)].slice(0, RECENT_LIMIT)
    writeStorage(RECENT_KEY, recentlyViewed.value)
  }

  function restore(): void {
    recentlyViewed.value = readStorage(RECENT_KEY, isArrayOf(isRecent)) ?? []
  }

  return { categories, recentlyViewed, ensureCategories, findCategory, categoryPath, addRecentlyViewed, restore }
})
