import type { Order, PaymentChoice } from '~/types'

/** Siparişler (Firestore `orders`). */
export function useOrders() {
  const auth = useAuthStore()
  const cart = useCartStore()
  const checkout = useCheckoutStore()
  const { getDocument, listOwned, writeNow } = useFirestore()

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

  /** En yeni sipariş başta */
  async function listOrders(): Promise<Order[]> {
    if (!auth.user) throw new Error('Oturum kapalı')
    const orders = await listOwned<Order>('orders', auth.user.uid)
    return orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }

  /**
   * Hazırlanmaya başlamamış siparişi iptal eder. Sayfa açıkken durum değişmiş olabilir:
   * belge yeniden okunur, son sözü yine de güvenlik kuralları söyler.
   */
  async function cancelOrder(id: string): Promise<Order> {
    const order = await getOrder(id)
    if (!order || !isCancellable(order)) throw new Error('Sipariş iptal edilemez')
    const cancelled: Order = {
      ...order,
      status: 'cancelled',
      statusHistory: [...order.statusHistory, { status: 'cancelled', at: new Date().toISOString() }],
    }
    await writeNow([{ name: 'orders', id, data: cancelled }])
    return cancelled
  }

  return { getOrder, listOrders, placeOrder, cancelOrder }
}
