import type { Product, ProductVariant } from '~/types'
import { MAX_QUANTITY_PER_ITEM } from '~/stores/cart'

/**
 * Sepet işlemlerinin arayüz tarafı: store'u günceller, kullanıcıya bildirim gösterir, mini sepeti açar.
 * Store yalnızca veriyi tutar; "ne gösterilecek" kararı burada verilir.
 */
export function useCart() {
  const cart = useCartStore()
  const ui = useUiStore()
  const toast = useToast()

  function addToCart(product: Product, options: { quantity?: number; variant?: ProductVariant; openDrawer?: boolean } = {}): boolean {
    const { quantity = 1, variant, openDrawer = true } = options
    const stock = variant ? variant.stock : product.stock
    if (stock <= 0) {
      toast.error(`"${product.title}" şu anda stokta yok.`, 'Tükendi')
      return false
    }

    const result = cart.add(product, quantity, variant)
    if (result.added === 0) {
      toast.warning(`Bu üründen sepetinize en fazla ${Math.min(stock, MAX_QUANTITY_PER_ITEM)} adet ekleyebilirsiniz.`, 'Adet sınırı')
      return false
    }

    if (result.limited) toast.warning(`Stok sınırı nedeniyle ${result.added} adet eklendi.`, 'Sepete eklendi')
    else toast.success(`"${product.title}" sepetinize eklendi.`, 'Sepete eklendi')
    if (openDrawer) ui.openMiniCart()
    return true
  }

  function updateQuantity(productId: string, variantId: string | undefined, quantity: number): void {
    cart.setQuantity(productId, variantId, quantity)
  }

  function removeFromCart(productId: string, variantId?: string): void {
    const line = cart.items.find((i) => i.productId === productId && i.variantId === variantId)
    cart.remove(productId, variantId)
    if (line) toast.info(`"${line.title}" sepetten çıkarıldı.`)
  }

  function clearCart(): void {
    cart.clear()
    toast.info('Sepetiniz boşaltıldı.')
  }

  return { cart, addToCart, updateQuantity, removeFromCart, clearCart }
}
