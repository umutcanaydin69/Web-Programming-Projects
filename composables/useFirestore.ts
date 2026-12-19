/** Firestore'daki koleksiyonlar; erişim kuralları `firestore.rules` dosyasında. */
export type CollectionName = 'users' | 'carts' | 'favorites' | 'addresses' | 'orders' | 'reviews'

/**
 * Firestore belge işlemleri. SDK ilk çağrıda yüklenir.
 * Dönen veri tipi çağırana aittir: `getDocument<Cart>('carts', uid)`.
 */
export function useFirestore() {
  const { $firebase } = useNuxtApp()

  async function getDocument<T extends object>(name: CollectionName, id: string): Promise<T | null> {
    const { db, sdk } = await $firebase.firestore()
    const snapshot = await sdk.getDoc(sdk.doc(db, name, id))
    return snapshot.exists() ? (snapshot.data() as T) : null
  }

  async function setDocument<T extends object>(name: CollectionName, id: string, data: T): Promise<void> {
    const { db, sdk } = await $firebase.firestore()
    await sdk.setDoc(sdk.doc(db, name, id), data)
  }

  return { getDocument, setDocument }
}
