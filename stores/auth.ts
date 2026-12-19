import { defineStore } from 'pinia'
import type { User } from '~/types'

/**
 * Oturum durumu. `plugins/firebase.client.ts` kullanıcıyı `setUser` ile yazar ve ilk kontrol bitince
 * `markReady` çağırır. Giriş, kayıt ve çıkış işlemleri `useAuth` composable'ındadır.
 * Middleware'ler `waitUntilReady` ile bu ilk kontrolü bekler (yenilemede girişli kullanıcı atılmasın diye).
 */
export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const ready = ref(false)
  /** Oturum servisi yanıt verdi mi? false iken `user === null` "çıkış yapılmış" anlamına gelmez */
  const verified = ref(false)

  const isLoggedIn = computed(() => user.value !== null)
  const displayName = computed(() => user.value?.displayName || user.value?.email.split('@')[0] || 'Misafir')
  const initials = computed(() =>
    displayName.value
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toLocaleUpperCase('tr-TR'))
      .join(''),
  )

  let resolveReady: (() => void) | null = null
  const readyPromise = new Promise<void>((resolve) => {
    resolveReady = resolve
  })

  function setUser(next: User | null): void {
    user.value = next
  }

  function markReady(isVerified = true): void {
    verified.value = isVerified
    ready.value = true
    resolveReady?.()
  }

  function waitUntilReady(): Promise<void> {
    return ready.value ? Promise.resolve() : readyPromise
  }

  return { user, ready, verified, isLoggedIn, displayName, initials, setUser, markReady, waitUntilReady }
})
