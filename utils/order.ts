import type { ColorVariant, Order, OrderStatus, PaymentMethod } from '~/types'

export const ORDER_STATUSES: Record<OrderStatus, { label: string; variant: ColorVariant }> = {
  pending: { label: 'Sipariş alındı', variant: 'dark' },
  preparing: { label: 'Hazırlanıyor', variant: 'warning' },
  shipped: { label: 'Kargoda', variant: 'warning' },
  delivered: { label: 'Teslim edildi', variant: 'success' },
  cancelled: { label: 'İptal edildi', variant: 'neutral' },
}

/** Güvenlik kurallarındaki koşulla aynı: yalnızca hazırlanmamış sipariş */
export const isCancellable = (order: Order): boolean => order.status === 'pending'

export const PAYMENT_METHODS: PaymentMethod[] = [
  { id: 'card', label: 'Kredi / Banka Kartı', description: 'Tek çekim (simülasyon, gerçek ödeme alınmaz)' },
  { id: 'transfer', label: 'Havale / EFT', description: 'Simülasyon, gerçek ödeme alınmaz' },
  { id: 'cash-on-delivery', label: 'Kapıda Ödeme', description: 'Teslimatta nakit veya kartla ödeyin' },
]

/** Karışan karakterler (0/O, 1/I) yok: müşteri numarayı telefonda okuyabilsin */
const ID_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'

/** Okunabilir sipariş numarası: "SP-261219-K7M2QX". Firestore belge kimliği olarak da kullanılır. */
export function createOrderId(now: Date = new Date()): string {
  const date = now.toISOString().slice(2, 10).replace(/-/g, '')
  const random = [...crypto.getRandomValues(new Uint8Array(6))].map((b) => ID_ALPHABET[b % ID_ALPHABET.length]).join('')
  return `SP-${date}-${random}`
}
