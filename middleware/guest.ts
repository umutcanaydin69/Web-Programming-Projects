/** Yalnızca misafirlerin göreceği sayfalar (giriş, üye ol, şifremi unuttum). Girişliyse yönlendirir. */
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  const auth = useAuthStore()
  await auth.waitUntilReady()
  if (auth.isLoggedIn) {
    return navigateTo(safeRedirect(to.query.redirect, '/hesabim'))
  }
})
