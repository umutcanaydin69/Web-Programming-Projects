/** Oturumu düşmüş kullanıcı korumalı sayfada bırakılmaz */
const hasAuth = (middleware: unknown): boolean => [middleware].flat().includes('auth')

/**
 * Giriş zorunlu sayfalar (`/hesabim/**`, `/odeme/**`). Sitede gezen misafir bulunduğu sayfada kalır ve
 * giriş modalı açılır; adresi doğrudan açan (veya giriş sayfalarından gelen) `/giris`e gider.
 * İkisinde de gidilmek istenen adres `redirect` ile taşınır.
 */
export default defineNuxtRouteMiddleware(async (to, from) => {
  // Oturum yalnızca tarayıcıda bilinir; bu sayfalar zaten CSR (routeRules)
  if (import.meta.server) return
  const auth = useAuthStore()
  await auth.waitUntilReady()
  if (auth.isLoggedIn) return

  // İlk yüklemede altta gösterilecek bir sayfa yoktur (`from` boştur)
  const canStay = from.matched.length > 0 && from.meta.layout !== 'auth' && !hasAuth(from.meta.middleware)
  if (!canStay) return navigateTo({ path: '/giris', query: { redirect: to.fullPath } })
  useUiStore().openLogin(to.fullPath)
  return abortNavigation()
})
