/**
 * Giriş zorunlu sayfalar (`/hesabim/**`, `/odeme/**`). Girişsiz kullanıcı giriş sayfasına gider,
 * giriş sonrası geldiği sayfaya dönebilsin diye adres `redirect` sorgusunda taşınır.
 */
export default defineNuxtRouteMiddleware(async (to) => {
  // Oturum yalnızca tarayıcıda bilinir; bu sayfalar zaten CSR (routeRules)
  if (import.meta.server) return
  const auth = useAuthStore()
  await auth.waitUntilReady()
  if (!auth.isLoggedIn) {
    return navigateTo({ path: '/giris', query: { redirect: to.fullPath } })
  }
})
