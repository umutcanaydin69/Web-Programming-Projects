<script setup lang="ts">
/**
 * Yandan açılan çekmece (mini sepet, mobil menü, mobil filtre paneli).
 * Erişilebilirlik: role="dialog", Esc ile kapanır, Tab odağı panelin içinde döner,
 * kapanınca odak açan düğmeye geri verilir. Açıkken sayfa kaydırması kilitlenir.
 */
interface Props {
  title: string
  side?: 'left' | 'right'
  /** CSS genişliği; mobilde en fazla ekranın %90'ı */
  width?: string
  /** Kapat (X) düğmesinin yeri. Mini sepette solda, mobil menüde sağda */
  closePosition?: 'left' | 'right'
}

const props = withDefaults(defineProps<Props>(), {
  side: 'right',
  width: 'var(--drawer-width)',
  closePosition: 'right',
})

const open = defineModel<boolean>('open', { default: false })

const titleId = `drawer-title-${useId()}`
const panel = ref<HTMLElement | null>(null)
let lastFocused: HTMLElement | null = null

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'

function close(): void {
  open.value = false
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.stopPropagation()
    close()
    return
  }
  if (event.key !== 'Tab' || !panel.value) return
  const items = [...panel.value.querySelectorAll<HTMLElement>(FOCUSABLE)]
  const first = items[0]
  const last = items[items.length - 1]
  if (!first || !last) return
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

watch(open, async (isOpen) => {
  if (!import.meta.client) return
  document.body.style.overflow = isOpen ? 'hidden' : ''
  if (isOpen) {
    lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    await nextTick()
    panel.value?.focus()
  } else {
    lastFocused?.focus()
    lastFocused = null
  }
})

onBeforeUnmount(() => {
  if (import.meta.client) document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="#teleports">
    <Transition name="side-drawer">
      <div v-if="open" class="side-drawer" :class="`side-drawer--${props.side}`" @keydown="onKeydown">
        <div class="side-drawer__overlay" aria-hidden="true" @click="close" />
        <aside
          ref="panel"
          class="side-drawer__panel"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="titleId"
          tabindex="-1"
          :style="{ '--side-drawer-width': props.width }"
        >
          <header class="side-drawer__header" :class="`side-drawer__header--close-${props.closePosition}`">
            <button type="button" class="side-drawer__close" aria-label="Kapat" @click="close">
              <AppIcon name="close" :size="22" />
            </button>
            <div :id="titleId" class="side-drawer__title">
              <slot name="title">{{ props.title }}</slot>
            </div>
          </header>
          <div class="side-drawer__body">
            <slot />
          </div>
          <footer v-if="$slots.footer" class="side-drawer__footer">
            <slot name="footer" />
          </footer>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="scss">
.side-drawer {
  position: fixed;
  inset: 0;
  z-index: var(--z-drawer);

  &__overlay {
    position: absolute;
    inset: 0;
    background: var(--color-overlay);
  }

  &__panel {
    position: absolute;
    top: 0;
    bottom: 0;
    display: flex;
    flex-direction: column;
    width: min(var(--side-drawer-width), 90vw);
    background: var(--color-bg);
    box-shadow: var(--shadow-drawer);
    outline: none;
  }

  &--right &__panel {
    right: 0;
  }

  &--left &__panel {
    left: 0;
  }

  &__header {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 64px;
    padding: var(--space-3) 56px;
    border-bottom: 1px solid var(--color-border);
  }

  &__title {
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-strong);
    text-align: center;
  }

  &__close {
    position: absolute;
    top: 50%;
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--color-primary);
    transform: translateY(-50%);

    &:hover {
      background: var(--color-primary-soft);
    }
  }

  &__header--close-left &__close {
    left: var(--space-3);
  }

  &__header--close-right &__close {
    right: var(--space-3);
  }

  &__body {
    flex: 1;
    overflow-y: auto;
    padding: var(--space-4);
  }

  &__footer {
    padding: var(--space-4);
    border-top: 1px solid var(--color-border);
  }
}

// Geçiş: arka plan solar, panel kenardan kayar
.side-drawer-enter-active,
.side-drawer-leave-active {
  transition: opacity 0.25s ease;

  .side-drawer__panel {
    transition: transform 0.25s ease;
  }
}

.side-drawer-enter-from,
.side-drawer-leave-to {
  opacity: 0;

  &.side-drawer--right .side-drawer__panel {
    transform: translateX(100%);
  }

  &.side-drawer--left .side-drawer__panel {
    transform: translateX(-100%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .side-drawer-enter-active,
  .side-drawer-leave-active,
  .side-drawer-enter-active .side-drawer__panel,
  .side-drawer-leave-active .side-drawer__panel {
    transition: none;
  }
}
</style>
