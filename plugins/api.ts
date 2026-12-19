/**
 * Express API için önceden ayarlanmış `$fetch` örneği: `useNuxtApp().$api('/products')`.
 * baseURL tek yerden (runtimeConfig) gelir; useApi composable'ı da bunu kullanır.
 */
export default defineNuxtPlugin(() => {
  const { apiBase } = useRuntimeConfig().public
  const api = $fetch.create({ baseURL: apiBase })
  return { provide: { api } }
})
