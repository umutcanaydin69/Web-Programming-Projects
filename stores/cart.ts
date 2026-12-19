import { defineStore } from 'pinia'
import type { CartItem, Product, ProductVariant } from '~/types'

const STORAGE_KEY = 'kitapklon:cart'
/** Bu tutar ve üstü siparişlerde standart kargo ücretsiz */
export const FREE_SHIPPING_THRESHOLD = 300
/** Tek üründen sepete eklenebilecek en fazla adet */
export const MAX_QUANTITY_PER_ITEM = 10

export const isCartItem = (v: unknown): v is CartItem =>
  isRecord(v) &&
  typeof v.productId === 'string' &&
  typeof v.slug === 'string' &&
  typeof v.title === 'string' &&
  typeof v.price === 'number' &&
  typeof v.listPrice === 'number' &&
  typeof v.quantity === 'number' &&
  typeof v.stock === 'number'

/** Aynı ürünün farklı varyantları (ciltli / karton kapak) ayrı satırdır */
export const cartLineKey = (productId: string, variantId?: string): string => `${productId}:${variantId ?? ''}`

/**
 * Misafir sepetini hesaptaki sepetle birleştirir. Aynı satır ikisinde de varsa adetler toplanmaz, büyük olan alınır:
 * yarıda kalıp tekrarlanan bir birleştirme adetleri katlamasın.
 */
export function mergeCartItems(local: CartItem[], remote: CartItem[]): CartItem[] {
  const merged = new Map(remote.map((i) => [cartLineKey(i.productId, i.variantId), i]))
  const added: CartItem[] = []
  for (const item of local) {
    const key = cartLineKey(item.productId, item.variantId)
    const saved = merged.get(key)
    // Yerel satır daha yeni eklendiği için fiyat ve stok bilgisi ondan alınır
    if (saved) merged.set(key, { ...item, quantity: Math.max(item.quantity, saved.quantity) })
    else added.push(item)
  }
  return [...added, ...merged.values()]
}

export interface AddToCartResult {
  /** Gerçekte eklenen adet (stok/üst sınır nedeniyle istenenden az olabilir) */
  added: number
  limited: boolean
}

/**
 * Sepet. localStorage'da saklanır; girişli kullanıcıda ayrıca Firestore `carts` belgesine eşitlenir
 * (plugins/user-data-sync.client.ts).
 * Fiyat hesapları (ara toplam, kazanç, ücretsiz kargoya kalan) burada tek yerden yapılır.
 */
export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])
  /** Tarayıcı deposundan okundu mu? (okunmadan yazılırsa eski sepet silinirdi) */
  const restored = ref(false)

  const count = computed(() => items.value.reduce((sum, i) => sum + i.quantity, 0))
  const isEmpty = computed(() => items.value.length === 0)
  const subtotal = computed(() => roundPrice(items.value.reduce((sum, i) => sum + i.price * i.quantity, 0)))
  const listTotal = computed(() => roundPrice(items.value.reduce((sum, i) => sum + i.listPrice * i.quantity, 0)))
  const savings = computed(() => roundPrice(listTotal.value - subtotal.value))
  const remainingForFreeShipping = computed(() => roundPrice(Math.max(FREE_SHIPPING_THRESHOLD - subtotal.value, 0)))

  function findLine(productId: string, variantId?: string): CartItem | undefined {
    const key = cartLineKey(productId, variantId)
    return items.value.find((i) => cartLineKey(i.productId, i.variantId) === key)
  }

  function quantityOf(productId: string, variantId?: string): number {
    return findLine(productId, variantId)?.quantity ?? 0
  }

  function maxFor(stock: number): number {
    return Math.min(stock, MAX_QUANTITY_PER_ITEM)
  }

  function add(product: Product, quantity = 1, variant?: ProductVariant): AddToCartResult {
    const stock = variant ? variant.stock : product.stock
    const existing = findLine(product.id, variant?.id)
    const current = existing?.quantity ?? 0
    const target = Math.min(current + quantity, maxFor(stock))
    const added = Math.max(target - current, 0)
    if (added === 0) return { added: 0, limited: true }

    if (existing) {
      existing.quantity = target
      existing.stock = stock
    } else {
      const delta = variant?.priceDelta ?? 0
      items.value.unshift({
        productId: product.id,
        slug: product.slug,
        title: product.title,
        image: product.images[0] ?? '/images/placeholder.svg',
        price: roundPrice(product.price + delta),
        listPrice: roundPrice(product.listPrice + delta),
        variantId: variant?.id,
        variantLabel: variant?.label,
        quantity: target,
        stock,
      })
    }
    return { added, limited: added < quantity }
  }

  function setQuantity(productId: string, variantId: string | undefined, quantity: number): void {
    const line = findLine(productId, variantId)
    if (!line) return
    if (quantity <= 0) return remove(productId, variantId)
    line.quantity = Math.min(Math.floor(quantity), maxFor(line.stock))
  }

  function remove(productId: string, variantId?: string): void {
    const key = cartLineKey(productId, variantId)
    items.value = items.value.filter((i) => cartLineKey(i.productId, i.variantId) !== key)
  }

  function clear(): void {
    items.value = []
  }

  /** İstemcide bir kez çağrılır (plugins/persisted-state.client.ts) */
  function restore(): void {
    if (restored.value) return
    const saved = readStorage(STORAGE_KEY, isArrayOf(isCartItem))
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

  return {
    items,
    restored,
    count,
    isEmpty,
    subtotal,
    listTotal,
    savings,
    remainingForFreeShipping,
    quantityOf,
    add,
    setQuantity,
    remove,
    clear,
    restore,
  }
})
