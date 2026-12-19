/** Bildirim göstermenin kısa yolu: `const toast = useToast(); toast.success('Kaydedildi')` */
export function useToast() {
  const ui = useUiStore()
  return {
    success: (message: string, title?: string) => ui.showToast({ type: 'success', message, title }),
    error: (message: string, title = 'Hata') => ui.showToast({ type: 'error', message, title, duration: 6000 }),
    info: (message: string, title?: string) => ui.showToast({ type: 'info', message, title }),
    warning: (message: string, title?: string) => ui.showToast({ type: 'warning', message, title }),
    dismiss: (id: number) => ui.dismissToast(id),
  }
}
