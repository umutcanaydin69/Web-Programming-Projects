import type { FirebaseApp } from 'firebase/app'
import type { Auth } from 'firebase/auth'
import type { Firestore } from 'firebase/firestore'

/**
 * Firebase'in projedeki tek giriş noktası (yalnızca tarayıcıda çalışır).
 *
 * SDK büyük olduğu için `import()` ile ayrı parçalara bölünür ve sayfanın açılışını bekletmez:
 * Auth hemen arka planda, Firestore ilk gerektiğinde yüklenir. Composable'lar SDK'yı doğrudan import etmez;
 * `const { auth, sdk } = await useNuxtApp().$firebase.auth()` ile hem bağlantıyı hem fonksiyonları alır.
 */
type AuthSdk = typeof import('firebase/auth')
type FirestoreSdk = typeof import('firebase/firestore')

export interface FirebaseServices {
  auth: () => Promise<{ auth: Auth; sdk: AuthSdk }>
  firestore: () => Promise<{ db: Firestore; sdk: FirestoreSdk }>
}

/** Başarısız yükleme (ör. bağlantı koptu) önbellekte kalmaz, sonraki çağrı yeniden dener */
function once<T>(load: () => Promise<T>): () => Promise<T> {
  let cached: Promise<T> | null = null
  return () => {
    cached ??= load().catch((error: unknown) => {
      cached = null
      throw error
    })
    return cached
  }
}

export default defineNuxtPlugin(() => {
  const { emulatorHost, ...config } = useRuntimeConfig().public.firebase
  // Yerel Firebase emülatörü yalnızca geliştirmede kullanılabilir (npm run dev:emulator)
  const emulator = import.meta.dev ? emulatorHost : ''
  const store = useAuthStore()

  const app = once<FirebaseApp>(async () => {
    if (!config.apiKey || !config.projectId) throw new Error('firebase/not-configured')
    const { initializeApp } = await import('firebase/app')
    return initializeApp(config)
  })

  const services: FirebaseServices = {
    auth: once(async () => {
      const [firebaseApp, sdk] = await Promise.all([app(), import('firebase/auth')])
      const auth = sdk.getAuth(firebaseApp)
      auth.languageCode = 'tr' // şifre sıfırlama e-postası Türkçe gitsin
      if (emulator) sdk.connectAuthEmulator(auth, `http://${emulator}:9099`, { disableWarnings: true })
      return { auth, sdk }
    }),
    firestore: once(async () => {
      const [firebaseApp, sdk] = await Promise.all([app(), import('firebase/firestore')])
      const db = sdk.getFirestore(firebaseApp)
      if (emulator) sdk.connectFirestoreEmulator(db, emulator, 8080)
      return { db, sdk }
    }),
  }

  // İlk oturum kontrolü: sonuç gelince middleware'lerin beklediği `ready` açılır.
  // Firebase yüklenemezse site misafir olarak çalışmaya devam eder.
  services
    .auth()
    .then(({ auth, sdk }) => {
      sdk.onAuthStateChanged(auth, (user) => {
        store.setUser(user ? toAppUser(user) : null)
        store.markReady()
      })
    })
    .catch((error: unknown) => {
      console.warn('[firebase] Oturum servisi başlatılamadı:', getFirebaseErrorMessage(error))
      store.markReady(false)
    })

  return { provide: { firebase: services } }
})
