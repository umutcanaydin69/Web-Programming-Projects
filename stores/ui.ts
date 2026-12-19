import { defineStore } from 'pinia'
import type { ToastMessage, ToastType } from '~/types'

/**
 * Arayüz durumu: çekmeceler, menüler ve bildirimler.
 * Birbirinden uzak bileşenler (ör. ürün kartı → mini sepet) aynı paneli açıp kapatabilsin diye store'dadır.
 */
export const useUiStore = defineStore('ui', () => {
  const megaMenuOpen = ref(false)
  const mobileMenuOpen = ref(false)
  const miniCartOpen = ref(false)
  const toasts = ref<ToastMessage[]>([])
  let nextToastId = 1

  /** Aynı anda yalnızca bir panel açık olsun */
  function closeOverlays(): void {
    megaMenuOpen.value = false
    mobileMenuOpen.value = false
    miniCartOpen.value = false
  }

  function openMiniCart(): void {
    closeOverlays()
    miniCartOpen.value = true
  }

  function openMobileMenu(): void {
    closeOverlays()
    mobileMenuOpen.value = true
  }

  function toggleMegaMenu(force?: boolean): void {
    const next = force ?? !megaMenuOpen.value
    if (next) closeOverlays()
    megaMenuOpen.value = next
  }

  function showToast(input: { type?: ToastType; title?: string; message: string; duration?: number }): number {
    const id = nextToastId++
    toasts.value.push({ id, type: input.type ?? 'info', title: input.title, message: input.message, duration: input.duration ?? 4000 })
    // En fazla 4 bildirim üst üste gösterilir
    if (toasts.value.length > 4) toasts.value.shift()
    return id
  }

  function dismissToast(id: number): void {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  return {
    megaMenuOpen,
    mobileMenuOpen,
    miniCartOpen,
    toasts,
    closeOverlays,
    openMiniCart,
    openMobileMenu,
    toggleMegaMenu,
    showToast,
    dismissToast,
  }
})
