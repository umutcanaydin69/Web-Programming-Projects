import type { Ref, WatchSource } from 'vue'

/**
 * Kaynak değer değiştikten `delay` ms sonra güncellenen ref döndürür.
 * Örnek: arama kutusu yazıldıkça değil, yazma durunca istek atmak için.
 */
export function useDebounce<T>(source: WatchSource<T>, delay = 300): Readonly<Ref<T>> {
  const initial = typeof source === 'function' ? source() : source.value
  const debounced = ref(initial) as Ref<T>
  let timer: ReturnType<typeof setTimeout> | undefined

  watch(source, (value) => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      debounced.value = value
    }, delay)
  })

  onScopeDispose(() => clearTimeout(timer))

  return readonly(debounced) as Readonly<Ref<T>>
}
