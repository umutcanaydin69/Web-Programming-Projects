import { storeToRefs } from 'pinia'
import type { CartItem, Favorite } from '~/types'
import { isCartItem, mergeCartItems } from '~/stores/cart'
import { isFavorite, mergeFavorites } from '~/stores/favorites'
import type { CloudList, CloudSync } from '~/utils/cloud-sync'

/** Çıkışta Firestore'a en fazla bu kadar beklenir (çevrimdışıyken yazma isteği hiç sonuçlanmaz) */
const FLUSH_TIMEOUT_MS = 3000

/**
 * Sepet ve favorileri girişli kullanıcının Firestore belgeleriyle eşitler (kurallar: utils/cloud-sync.ts).
 * Depodan geri yükleme bitmeden başlamaz; misafirde Firestore SDK'sı hiç yüklenmez.
 */
export default defineNuxtPlugin(() => {
  const auth = useAuthStore()
  const cart = useCartStore()
  const favorites = useFavoritesStore()
  const { getDocument, setDocument } = useFirestore()
  let syncs: CloudSync[] = []

  function createSyncs(): CloudSync[] {
    return [
      createCloudSync<CartItem>({
        name: 'Sepet',
        storageKey: 'kitapklon:cart-sync',
        items: storeToRefs(cart).items,
        maxItems: 100,
        isItem: isCartItem,
        merge: mergeCartItems,
        load: (uid) => getDocument<CloudList<unknown>>('carts', uid),
        save: (uid, data) => setDocument('carts', uid, data),
      }),
      createCloudSync<Favorite>({
        name: 'Favoriler',
        storageKey: 'kitapklon:favorites-sync',
        items: storeToRefs(favorites).items,
        maxItems: 500,
        isItem: isFavorite,
        merge: mergeFavorites,
        load: (uid) => getDocument<CloudList<unknown>>('favorites', uid),
        save: (uid, data) => setDocument('favorites', uid, data),
      }),
    ]
  }

  async function flush(): Promise<void> {
    const timeout = new Promise<void>((resolve) => setTimeout(resolve, FLUSH_TIMEOUT_MS))
    await Promise.race([Promise.all(syncs.map((s) => s.flush())), timeout])
  }

  watch(
    () => ({ restored: cart.restored && favorites.restored, verified: auth.verified, uid: auth.user?.uid ?? null }),
    ({ restored, verified, uid }) => {
      // Oturum henüz bilinmiyorsa (veya Firebase yüklenemediyse) yerel veriye dokunulmaz
      if (!restored || !verified) return
      if (syncs.length === 0) syncs = createSyncs()
      for (const sync of syncs) sync.setUser(uid)
    },
    { immediate: true },
  )

  window.addEventListener('online', () => void flush())

  return { provide: { userData: { flush } } }
})
