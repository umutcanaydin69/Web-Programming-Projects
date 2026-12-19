import type { Ref } from 'vue'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

// Tüm çekmece ve modallar ortak sayılır: biri kapanırken diğeri açılınca (ör. hızlı önizleme → mini sepet)
// kaydırma kilidi bozulmaz ve odak en baştaki düğmeye döner. Yalnızca tarayıcıda değişir.
let openCount = 0
let returnTarget: HTMLElement | null = null

function lockPage(): void {
  if (openCount++ > 0) return
  returnTarget = document.activeElement instanceof HTMLElement ? document.activeElement : null
  // Kaydırma çubuğu kaybolunca sayfa yana kaymasın
  const scrollbar = window.innerWidth - document.documentElement.clientWidth
  document.body.style.overflow = 'hidden'
  if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`
}

function unlockPage(): void {
  if (--openCount > 0) return
  document.body.style.overflow = ''
  document.body.style.paddingRight = ''
  if (returnTarget?.isConnected) returnTarget.focus()
  returnTarget = null
}

/**
 * Çekmece ve modalların ortak davranışı: açılınca odak panele geçer, Tab panelin içinde döner,
 * Esc kapatır, sayfa kaydırması kilitlenir, kapanınca odak açan düğmeye döner.
 */
export function useDialog(open: Ref<boolean>, panel: Ref<HTMLElement | null>) {
  let active = false

  function close(): void {
    open.value = false
  }

  function onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && !event.defaultPrevented) {
      close()
      return
    }
    if (event.key !== 'Tab' || !panel.value) return
    const items = [...panel.value.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null)
    const first = items[0]
    const last = items[items.length - 1]
    if (!first || !last) return
    const current = document.activeElement
    // Odaktaki düğme devre dışı kalınca odak sayfaya düşebilir; o zaman da panele geri alınır
    const outside = !panel.value.contains(current) || current === panel.value
    if (event.shiftKey && (current === first || outside)) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && (current === last || outside)) {
      event.preventDefault()
      first.focus()
    }
  }

  function activate(): void {
    if (active) return
    active = true
    lockPage()
    document.addEventListener('keydown', onKeydown)
  }

  function deactivate(): void {
    if (!active) return
    active = false
    document.removeEventListener('keydown', onKeydown)
    unlockPage()
  }

  watch(open, async (isOpen) => {
    if (!import.meta.client) return
    if (!isOpen) {
      deactivate()
      return
    }
    activate()
    await nextTick()
    panel.value?.focus()
  })
  onBeforeUnmount(deactivate)

  return { close }
}
