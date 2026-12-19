import type { User } from '~/types'

export interface LoginInput {
  email: string
  password: string
  /** false ise oturum tarayıcı sekmesi kapanınca biter */
  remember: boolean
}

export interface RegisterInput {
  displayName: string
  email: string
  password: string
}

export interface ProfileInput {
  displayName: string
  /** Boş bırakılabilir */
  phone: string
}

/**
 * Oturum işlemleri (Firebase Auth) ve `users` profil belgesi.
 * Oturum durumunun kendisi `auth` store'undadır; hatalar çağırana fırlatılır (getFirebaseErrorMessage ile gösterilir).
 */
export function useAuth() {
  const { $firebase, $userData } = useNuxtApp()
  const store = useAuthStore()
  const checkout = useCheckoutStore()
  const { getDocument, setDocument, writeNow } = useFirestore()

  /**
   * Profil belgesi yoksa oluşturur. Oturum bundan bağımsızdır: yazılamazsa giriş bozulmaz,
   * bir sonraki girişte yeniden denenir.
   */
  async function ensureProfile(user: User): Promise<void> {
    try {
      if (!(await getDocument<User>('users', user.uid))) await setDocument<User>('users', user.uid, user)
    } catch (error) {
      console.warn('[firebase] Profil kaydedilemedi:', firebaseErrorCode(error) ?? error)
    }
  }

  async function login({ email, password, remember }: LoginInput): Promise<void> {
    const { auth, sdk } = await $firebase.auth()
    await sdk.setPersistence(auth, remember ? sdk.browserLocalPersistence : sdk.browserSessionPersistence)
    const { user } = await sdk.signInWithEmailAndPassword(auth, email.trim(), password)
    // onAuthStateChanged da yazar; yönlendirmeden önce store'un dolu olması garanti edilir
    const profile = toAppUser(user)
    store.setUser(profile)
    void ensureProfile(profile)
  }

  async function register({ displayName, email, password }: RegisterInput): Promise<void> {
    const { auth, sdk } = await $firebase.auth()
    await sdk.setPersistence(auth, sdk.browserLocalPersistence)
    const name = displayName.trim()
    const { user } = await sdk.createUserWithEmailAndPassword(auth, email.trim(), password)
    // Hesap açıldıktan sonra ad yazılamazsa kayıt başarısız sayılmaz (tekrar denemede "hesap zaten var" derdi)
    await sdk.updateProfile(user, { displayName: name }).catch(() => undefined)
    const profile: User = { ...toAppUser(user), displayName: name }
    store.setUser(profile)
    void ensureProfile(profile)
  }

  /** Hesap yoksa da hata vermez: hangi adreslerin kayıtlı olduğu öğrenilemesin */
  async function resetPassword(email: string): Promise<void> {
    const { auth, sdk } = await $firebase.auth()
    try {
      await sdk.sendPasswordResetEmail(auth, email.trim())
    } catch (error) {
      if (firebaseErrorCode(error) !== 'auth/user-not-found') throw error
    }
  }

  function requireUser(): User {
    if (!store.user) throw new Error('Oturum kapalı')
    return store.user
  }

  /** Telefon yalnızca profil belgesindedir; belge henüz oluşmadıysa oturumdaki bilgiler döner */
  async function getProfile(): Promise<User> {
    const user = requireUser()
    return (await getDocument<User>('users', user.uid)) ?? user
  }

  /** Ad hem profil belgesine hem Firebase hesabına yazılır (header oturumdaki adı gösterir). */
  async function updateProfile({ displayName, phone }: ProfileInput): Promise<User> {
    const { auth, sdk } = await $firebase.auth()
    if (!auth.currentUser) throw new Error('Oturum kapalı')
    const current = await getProfile()
    const profile: User = {
      uid: current.uid,
      email: current.email,
      displayName: displayName.trim(),
      phone: phone.trim() ? formatPhone(phone) : undefined,
      createdAt: current.createdAt,
    }
    await writeNow([{ name: 'users', id: profile.uid, data: profile }])
    await sdk.updateProfile(auth.currentUser, { displayName: profile.displayName })
    store.setUser({ ...requireUser(), displayName: profile.displayName })
    return profile
  }

  /** Firebase şifre değişikliğinden önce yeni giriş ister; mevcut şifreyle yeniden doğrulanır. */
  async function changePassword(currentPassword: string, nextPassword: string): Promise<void> {
    const { auth, sdk } = await $firebase.auth()
    const user = auth.currentUser
    if (!user?.email) throw new Error('Oturum kapalı')
    await sdk.reauthenticateWithCredential(user, sdk.EmailAuthProvider.credential(user.email, currentPassword))
    await sdk.updatePassword(user, nextPassword)
  }

  async function logout(): Promise<void> {
    const { auth, sdk } = await $firebase.auth()
    await $userData.flush() // son sepet/favori değişiklikleri oturum kapanmadan yazılsın
    await sdk.signOut(auth)
    store.setUser(null) // yerel sepet ve favoriler bunun üzerine temizlenir (plugins/user-data-sync.client.ts)
    checkout.reset() // taslaktaki adres sonraki kullanıcıya kalmasın
  }

  return { login, register, resetPassword, getProfile, updateProfile, changePassword, logout }
}
