/** Arayüz bileşenlerinin paylaştığı tipler */

import type { Product } from './catalog.js'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export type ColorVariant = 'primary' | 'success' | 'neutral' | 'warning' | 'dark'

export type ToastType = 'success' | 'error' | 'info' | 'warning'

/** ui store'daki bildirim kaydı */
export interface ToastMessage {
  id: number
  type: ToastType
  title?: string
  message: string
  /** Otomatik kapanma süresi (ms); 0 ise kullanıcı kapatana kadar kalır */
  duration: number
}

/** Filtre kenar çubuğunun seçili değerleri (URL sorgusundan okunur) */
export interface ActiveFilters {
  publishers: string[]
  authors: string[]
  minPrice?: number
  maxPrice?: number
  inStock: boolean
}

export type ReviewSort = 'newest' | 'rating-desc' | 'rating-asc'

/** Ana sayfa sekmeli vitrininin bir sekmesi */
export interface ShowcaseTab {
  key: string
  label: string
  products: Product[]
  /** "Tümünü gör" bağlantısı */
  to: string
}
