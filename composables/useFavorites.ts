import type { Product } from '~/types'

/** Favori ekle/çıkar + bildirim. Ürün kartı, ürün detay ve hesap sayfası ortak kullanır. */
export function useFavorites() {
  const favorites = useFavoritesStore()
  const toast = useToast()

  function toggleFavorite(product: Product): void {
    const added = favorites.toggle(product)
    if (added) toast.success(`"${product.title}" favorilerinize eklendi.`)
    else toast.info(`"${product.title}" favorilerden çıkarıldı.`)
  }

  return { favorites, isFavorite: (id: string) => favorites.has(id), toggleFavorite }
}
