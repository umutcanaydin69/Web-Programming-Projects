import type { Ref } from 'vue'
import type { ApiResponse, SearchSuggestions } from '~/types'

/**
 * Arama kutusu önerileri: yazma durduktan 300 ms sonra istek atar,
 * 2 karakterden kısa aramada istek atmaz, geç gelen eski yanıtı yok sayar.
 */
export function useSearchSuggestions(query: Ref<string>, delay = 300) {
  const { $api } = useNuxtApp()
  const term = useDebounce(() => query.value.trim(), delay)
  const suggestions = ref<SearchSuggestions | null>(null)
  const searching = ref(false)
  let requestNo = 0

  // Kutu temizlenince öneriler hemen kapansın (gecikme beklenmeden)
  watch(query, (q) => {
    if (q.trim().length < 2) {
      requestNo++
      suggestions.value = null
      searching.value = false
    }
  })

  watch(term, async (q) => {
    if (q.length < 2) return
    const no = ++requestNo
    searching.value = true
    try {
      const res = await $api<ApiResponse<SearchSuggestions>>('/search/suggestions', { query: { q } })
      if (no === requestNo) suggestions.value = res.data
    } catch {
      if (no === requestNo) suggestions.value = null
    } finally {
      if (no === requestNo) searching.value = false
    }
  })

  return { suggestions: computed(() => suggestions.value), searching: computed(() => searching.value) }
}
