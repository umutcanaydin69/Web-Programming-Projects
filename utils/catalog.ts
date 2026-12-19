import type { ProductSort, SelectOption } from '~/types'

/** Sıralama seçeneklerinin Türkçe etiketleri (API'deki ProductSort değerleriyle birebir) */
export const PRODUCT_SORT_LABELS: Record<ProductSort, string> = {
  recommended: 'Önerilen',
  bestseller: 'Çok Satanlar',
  newest: 'En Yeniler',
  'price-asc': 'Fiyat: Düşükten Yükseğe',
  'price-desc': 'Fiyat: Yüksekten Düşüğe',
  discount: 'İndirim Oranı',
  rating: 'En Yüksek Puan',
  'name-asc': 'Ada Göre (A-Z)',
}

export const PRODUCT_SORT_OPTIONS: SelectOption[] = Object.entries(PRODUCT_SORT_LABELS).map(([value, label]) => ({
  value,
  label,
}))

export function isProductSort(value: unknown): value is ProductSort {
  return typeof value === 'string' && value in PRODUCT_SORT_LABELS
}
