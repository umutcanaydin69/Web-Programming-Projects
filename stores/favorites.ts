import { defineStore } from 'pinia'
import type { Favorite, Product } from '~/types'

const STORAGE_KEY = 'kitapklon:favorites'

export const isFavorite = (v: unknown): v is Favorite =>
  isRecord(v) && typeof v.productId === 'string' && typeof v.slug === 'string' && typeof v.title === 'string' && typeof v.addedAt === 'string'

/** Misafir favorilerini hesaptakilerle birleştirir; en son eklenen üstte kalır. */
export function mergeFavorites(local: Favorite[], remote: Favorite[]): Favorite[] {
  const saved = new Set(remote.map((f) => f.productId))
  return [...local.filter((f) => !saved.has(f.productId)), ...remote].sort((a, b) => b.addedAt.localeCompare(a.addedAt))
}

/** Favori ürünler. localStorage'da saklanır; girişli kullanıcıda Firestore `favorites` belgesine eşitlenir. */
export const useFavoritesStore = defineStore('favorites', () => {
  const items = ref<Favorite[]>([])
  const restored = ref(false)

  const ids = computed(() => new Set(items.value.map((f) => f.productId)))
  const count = computed(() => items.value.length)

  function has(productId: string): boolean {
    return ids.value.has(productId)
  }

  /** Ekliyse çıkarır, değilse ekler. Dönen değer: işlem sonrası favoride mi */
  function toggle(product: Product): boolean {
    if (has(product.id)) {
      remove(product.id)
      return false
    }
    items.value.unshift({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      image: product.images[0] ?? '/images/placeholder.svg',
      price: product.price,
      addedAt: new Date().toISOString(),
    })
    return true
  }

  function remove(productId: string): void {
    items.value = items.value.filter((f) => f.productId !== productId)
  }

  function restore(): void {
    if (restored.value) return
    const saved = readStorage(STORAGE_KEY, isArrayOf(isFavorite))
    if (saved) items.value = saved
    restored.value = true
  }

  watch(
    items,
    (value) => {
      if (restored.value) writeStorage(STORAGE_KEY, value)
    },
    { deep: true },
  )

  return { items, restored, ids, count, has, toggle, remove, restore }
})
