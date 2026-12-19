/** Firebase (Firestore) tarafındaki kullanıcıya özel veri tipleri */

export interface User {
  uid: string
  email: string
  displayName: string
  phone?: string
  createdAt: string
}

export interface CartItem {
  productId: string
  slug: string
  title: string
  image: string
  price: number
  listPrice: number
  variantId?: string
  variantLabel?: string
  quantity: number
  /** Eklendiği andaki stok (miktar sınırı için) */
  stock: number
}

export interface Cart {
  items: CartItem[]
  couponCode?: string
  updatedAt: string
}

export interface Favorite {
  productId: string
  slug: string
  title: string
  image: string
  price: number
  addedAt: string
}

export interface Address {
  id: string
  title: string
  fullName: string
  phone: string
  city: string
  district: string
  line: string
  postalCode: string
  isDefault: boolean
}

export type ShippingMethodId = 'standard' | 'express' | 'store-pickup'

export interface ShippingMethod {
  id: ShippingMethodId
  label: string
  description: string
  fee: number
  estimatedDays: string
}

export type PaymentMethodId = 'card' | 'transfer' | 'cash-on-delivery'

export interface PaymentMethod {
  id: PaymentMethodId
  label: string
  description: string
}

/** Ödeme formunun dışarı verdiği tek bilgi; kart numarası formdan çıkmaz */
export interface PaymentChoice {
  method: PaymentMethodId
  cardLast4?: string
}

export type OrderStatus = 'pending' | 'preparing' | 'shipped' | 'delivered' | 'cancelled'

export interface OrderStatusEntry {
  status: OrderStatus
  at: string
}

export interface Order {
  id: string
  userId: string
  items: CartItem[]
  address: Address
  shippingMethod: ShippingMethod
  paymentMethod: PaymentMethodId
  /** Yalnızca mağazadan teslimde */
  pickupStore?: string
  /** Yalnızca son 4 hane saklanır, kart bilgisi asla saklanmaz */
  cardLast4?: string
  /** Ürünlerin indirimli toplamı */
  subtotal: number
  shippingFee: number
  /** Liste fiyatına göre kazanç (bilgi amaçlı; subtotal'dan zaten düşülmüş) */
  discount: number
  total: number
  status: OrderStatus
  statusHistory: OrderStatusEntry[]
  createdAt: string
}

export interface Review {
  id: string
  productId: string
  productSlug: string
  productTitle: string
  userId: string
  userName: string
  rating: number
  title: string
  comment: string
  createdAt: string
}

/** Ödeme akışının adımları (`/odeme/adres` → `/odeme/kargo` → `/odeme/odeme`) */
export type CheckoutStep = 'adres' | 'kargo' | 'odeme'
