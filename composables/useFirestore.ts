/** Firestore'daki koleksiyonlar; erişim kuralları `firestore.rules` dosyasında. */
export type CollectionName = 'users' | 'carts' | 'favorites' | 'addresses' | 'orders' | 'reviews'

export interface DocumentWrite {
  name: CollectionName
  id: string
  /** null: belge silinir */
  data: object | null
}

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

  /** Bir alanı verilen değere eşit olan belgeler. Bağlantı yoksa boş liste değil hata döner. */
  async function listWhere<T extends object>(name: CollectionName, field: string, value: string): Promise<T[]> {
    const { db, sdk } = await $firebase.firestore()
    const snapshot = await sdk.getDocsFromServer(sdk.query(sdk.collection(db, name), sdk.where(field, '==', value)))
    return snapshot.docs.map((d) => d.data() as T)
  }

  /** `userId` alanı bu kullanıcı olan belgeler */
  function listOwned<T extends object>(name: CollectionName, uid: string): Promise<T[]> {
    return listWhere<T>(name, 'userId', uid)
  }

  async function newId(name: CollectionName): Promise<string> {
    const { db, sdk } = await $firebase.firestore()
    return sdk.doc(sdk.collection(db, name)).id
  }

  /**
   * Belgeleri ya hep ya hiç yazar (`data: null` siler). `setDocument`'ın aksine çevrimdışıyken sıraya almaz, hata verir:
   * kullanıcı "sipariş verilemedi" gördükten sonra sipariş arkadan oluşmasın.
   */
  async function writeNow(writes: DocumentWrite[]): Promise<void> {
    const { db, sdk } = await $firebase.firestore()
    await sdk.runTransaction(db, async (transaction) => {
      for (const { name, id, data } of writes) {
        if (data === null) {
          transaction.delete(sdk.doc(db, name, id))
          continue
        }
        // JSON turu `undefined` alanları atar; Firestore bunları kabul etmez
        transaction.set(sdk.doc(db, name, id), JSON.parse(JSON.stringify(data)) as object)
      }
    })
  }

  return { getDocument, setDocument, listWhere, listOwned, newId, writeNow }
}
