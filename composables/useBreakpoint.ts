/**
 * Ekran kırılımı (SCSS mixin'leriyle aynı değerler: tablet 768, masaüstü 1200).
 * Sunucuda ekran bilinmez; değer bağlandıktan (mount) sonra doğru olur.
 * Bu yüzden yerleşim için CSS, yalnızca davranış farkı (ör. çekmece mi açılır menü mü) için bu kullanılır.
 */
export type Breakpoint = 'mobile' | 'tablet' | 'desktop'

export const BREAKPOINTS = { tablet: 768, desktop: 1200 } as const

export function useBreakpoint() {
  const current = ref<Breakpoint>('desktop')

  function update(): void {
    const w = window.innerWidth
    current.value = w >= BREAKPOINTS.desktop ? 'desktop' : w >= BREAKPOINTS.tablet ? 'tablet' : 'mobile'
  }

  onMounted(() => {
    update()
    window.addEventListener('resize', update, { passive: true })
  })
  onBeforeUnmount(() => window.removeEventListener('resize', update))

  return {
    current: readonly(current),
    isMobile: computed(() => current.value === 'mobile'),
    isTablet: computed(() => current.value === 'tablet'),
    isDesktop: computed(() => current.value === 'desktop'),
  }
}
