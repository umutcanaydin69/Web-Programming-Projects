import type { Order, PaymentChoice } from '~/types'

/** Siparişler (Firestore `orders`). */
export function useOrders() {
  const auth = useAuthStore()
  const cart = useCartStore()
  const checkout = useCheckoutStore()
  const { getDocument, writeNow } = useFirestore()

  /** Sipariş yoksa veya başkasına aitse null: kurallar ikisini de "yetki yok" diye yanıtlar */
  async function getOrder(id: string): Promise<Order | null> {
    try {
      return await getDocument<Order>('orders', id)
    } catch (error) {
      if (firebaseErrorCode(error) === 'permission-denied') return null
      throw error
    }
  }

  /**
   * Sepet ve ödeme taslağından sipariş oluşturur.
   * `id` çağırandan gelir ve yeniden denemede değişmez: yanıtı kaybolan bir istek ikinci sipariş açamaz.
   */
  async function placeOrder(id: string, payment: PaymentChoice): Promise<void> {
    const { address, shippingMethod, shippingFee, total, pickupStore } = checkout
    if (!auth.user || !address || !shippingMethod || cart.isEmpty) throw new Error('Sipariş bilgileri eksik')

    const now = new Date().toISOString()
    const order: Order = {
      id,
      userId: auth.user.uid,
      items: cart.items,
      address,
      shippingMethod: { ...shippingMethod, fee: shippingFee },
      pickupStore: pickupStore ? `${pickupStore.name} (${pickupStore.city})` : undefined,
      paymentMethod: payment.method,
      cardLast4: payment.cardLast4,
      subtotal: cart.subtotal,
      shippingFee,
      discount: cart.savings,
      total,
      status: 'pending',
      statusHistory: [{ status: 'pending', at: now }],
      createdAt: now,
    }
    try {
      await writeNow([{ name: 'orders', id, data: order }])
    } catch (error) {
      // Önceki deneme aslında ulaşmış olabilir; o zaman kurallar aynı belgeyi yeniden yazdırmaz
      if (!(await getOrder(id).catch(() => null))) throw error
    }
  }

  return { getOrder, placeOrder }
}
