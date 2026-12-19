/**
 * Oturumun ilk kontrolü. Adım 12'de buraya Firebase `onAuthStateChanged` gelecek
 * (kullanıcı varsa setUser, ilk yanıtta markReady). Firebase henüz bağlı değilken misafir olarak hazır işaretlenir.
 */
export default defineNuxtPlugin(() => {
  useAuthStore().markReady()
})
