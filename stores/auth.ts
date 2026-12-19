import { defineStore } from 'pinia'
import type { User } from '~/types'

/**
 * Oturum durumu. Firebase Auth bağlantısı Adım 12'de `plugins/firebase.client.ts` içinde kurulacak;
 * eklenti kullanıcıyı `setUser` ile yazar ve ilk kontrol bitince `markReady` çağırır.
 * Middleware'ler `waitUntilReady` ile bu ilk kontrolü bekler (yenilemede girişli kullanıcı atılmasın diye).
 */
export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const ready = ref(false)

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

  function markReady(): void {
    ready.value = true
    resolveReady?.()
  }

  function waitUntilReady(): Promise<void> {
    return ready.value ? Promise.resolve() : readyPromise
  }

  /** Adım 12'de Firebase signOut da çağrılacak */
  async function logout(): Promise<void> {
    user.value = null
  }

  return { user, ready, isLoggedIn, displayName, initials, setUser, markReady, waitUntilReady, logout }
})
