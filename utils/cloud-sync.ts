import type { Ref } from 'vue'

/** Firestore'da kullanıcı başına tek belge olarak duran liste (`carts/{uid}`, `favorites/{uid}`) */
export interface CloudList<T> {
  items: T[]
  updatedAt: string
}

interface SyncMeta {
  /** Yerel listenin sahibi; null ise liste misafire ait */
  owner: string | null
  /** Firestore'a henüz yazılamamış değişiklik var mı */
  pending: boolean
}

export interface CloudSyncOptions<T> {
  /** Uyarılarda görünen ad */
  name: string
  storageKey: string
  items: Ref<T[]>
  /** firestore.rules'taki üst sınır */
  maxItems: number
  isItem: (value: unknown) => value is T
  /** Misafir listesi ile hesaptaki liste; tekrar çalıştırılınca aynı sonucu vermeli */
  merge: (local: T[], remote: T[]) => T[]
  load: (uid: string) => Promise<CloudList<unknown> | null>
  save: (uid: string, data: CloudList<T>) => Promise<void>
}

export interface CloudSync {
  /** Oturum değişince çağrılır; null = çıkış yapıldı */
  setUser: (uid: string | null) => void
  /** Bekleyen değişikliği hemen yazar (çıkış öncesi, bağlantı geri gelince) */
  flush: () => Promise<void>
}

const SAVE_DELAY_MS = 600

const isSyncMeta = (v: unknown): v is SyncMeta =>
  isRecord(v) && (v.owner === null || typeof v.owner === 'string') && typeof v.pending === 'boolean'

/**
 * Yerel listeyi girişli kullanıcının Firestore belgesiyle eşitler. Yerel liste her zaman çalışır; Firestore yedektir.
 *
 * - Misafir listesi varken giriş: iki liste birleştirilir.
 * - Aynı kullanıcı sayfayı yeniledi: hesaptaki liste geçerlidir; yazılamamış değişiklik varsa yerel liste geçerlidir.
 * - Çıkış veya başka kullanıcı: yerel liste silinir.
 *
 * Yerel liste depodan geri yüklendikten SONRA kurulmalıdır.
 */
export function createCloudSync<T>(options: CloudSyncOptions<T>): CloudSync {
  const { items, storageKey, maxItems } = options
  let meta = readStorage(storageKey, isSyncMeta) ?? { owner: null, pending: false }
  let uid: string | null = null
  let loaded = false
  /** Her yerel değişiklikte artar: yazma sürerken yeni değişiklik geldi mi anlaşılır */
  let version = 0
  let applying = false
  let timer: ReturnType<typeof setTimeout> | undefined
  let queue: Promise<void> = Promise.resolve()

  function setMeta(next: SyncMeta): void {
    meta = next
    writeStorage(storageKey, meta)
  }

  /** Listeyi "kullanıcı değişikliği" saymadan değiştirir */
  function apply(next: T[]): void {
    applying = true
    items.value = next
    applying = false
  }

  async function pull(user: string): Promise<void> {
    const saved = await options.load(user)
    if (uid !== user) return
    const remote = saved && Array.isArray(saved.items) ? saved.items.filter(options.isItem) : []
    if (meta.owner === null) {
      const hasLocal = items.value.length > 0
      setMeta({ owner: user, pending: hasLocal })
      if (hasLocal) version++
      apply(hasLocal ? options.merge(items.value, remote) : remote)
    } else if (!meta.pending) {
      apply(remote)
    }
    loaded = true
  }

  async function run(): Promise<void> {
    const user = uid
    if (!user) return
    try {
      if (!loaded) await pull(user)
      if (uid !== user || !meta.pending) return
      const sent = version
      // JSON turu `undefined` alanları atar; Firestore bunları kabul etmez
      const payload = JSON.parse(JSON.stringify(items.value.slice(0, maxItems))) as T[]
      await options.save(user, { items: payload, updatedAt: new Date().toISOString() })
      if (uid === user && sent === version) setMeta({ owner: user, pending: false })
    } catch (error) {
      // Değişiklik yerelde ve "pending" olarak durur; sonraki değişiklikte veya açılışta yeniden denenir
      console.warn(`[firebase] ${options.name} eşitlenemedi:`, firebaseErrorCode(error) ?? error)
    }
  }

  /** İşlemler sırayla çalışır: eski bir yazma yenisinin üstüne geçemez */
  function flush(): Promise<void> {
    clearTimeout(timer)
    queue = queue.then(run)
    return queue
  }

  function setUser(next: string | null): void {
    if (next === uid && next !== null) return
    clearTimeout(timer)
    // Hesaba ulaşılamadığı için sahibi yazılamamış liste de bu oturumun kullanıcısına aittir
    const owner = meta.owner ?? uid
    uid = next
    loaded = false
    // Liste başka birine aitse (çıkış yapıldı veya hesap değişti) bu tarayıcıda kalmamalı
    if (owner !== null && owner !== next) {
      apply([])
      setMeta({ owner: next, pending: false })
    }
    if (next) void flush()
  }

  watch(
    items,
    () => {
      if (applying) return
      version++
      if (meta.owner !== null) setMeta({ owner: meta.owner, pending: true })
      if (!uid) return
      clearTimeout(timer)
      timer = setTimeout(() => void flush(), SAVE_DELAY_MS)
    },
    { deep: true, flush: 'sync' },
  )

  return { setUser, flush }
}
