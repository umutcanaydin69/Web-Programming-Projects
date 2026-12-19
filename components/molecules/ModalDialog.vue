<script setup lang="ts">
/** Ortada açılan modal (mobilde alttan). Odak, Esc ve kaydırma kilidi `useDialog`'dadır. */
interface Props {
  title: string
  /** En fazla genişlik (CSS) */
  width?: string
  /** false: karartılmış alana dokununca kapanmaz (doldurulan form yanlışlıkla silinmesin) */
  closeOnOverlay?: boolean
}

const props = withDefaults(defineProps<Props>(), { width: '480px', closeOnOverlay: true })

const open = defineModel<boolean>('open', { default: false })
const titleId = `modal-title-${useId()}`
const panel = ref<HTMLElement | null>(null)
const { close } = useDialog(open, panel)
</script>

<template>
  <Teleport to="#teleports">
    <Transition name="modal">
      <div v-if="open" class="modal">
        <div class="modal__overlay" aria-hidden="true" @click="props.closeOnOverlay && close()" />
        <section
          ref="panel"
          class="modal__panel"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="titleId"
          tabindex="-1"
          :style="{ '--modal-width': props.width }"
        >
          <header class="modal__header">
            <h2 :id="titleId" class="modal__title">{{ props.title }}</h2>
            <button type="button" class="modal__close" aria-label="Kapat" @click="close">
              <AppIcon name="close" :size="22" />
            </button>
          </header>
          <div class="modal__body"><slot /></div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="scss">
.modal {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal);
  display: flex;
  align-items: flex-end;
  justify-content: center;

  @include tablet {
    align-items: center;
    padding: var(--space-6);
  }

  &__overlay {
    position: absolute;
    inset: 0;
    background: var(--color-overlay);
  }

  &__panel {
    position: relative;
    display: flex;
    flex-direction: column;
    width: 100%;
    max-height: 92vh;
    max-height: 92dvh;
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
    background: var(--color-bg);
    outline: none;

    @include tablet {
      max-width: var(--modal-width);
      max-height: 100%;
      border-radius: var(--radius-lg);
    }
  }

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-3) var(--space-3) var(--space-5);
    border-bottom: 1px solid var(--color-border);
  }

  &__title {
    font-size: var(--font-size-lg);
  }

  &__close {
    display: grid;
    flex-shrink: 0;
    place-items: center;
    width: 40px;
    height: 40px;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--color-primary);

    &:hover {
      background: var(--color-primary-soft);
    }
  }

  &__body {
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: var(--space-5);
  }
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;

  .modal__panel {
    transition: transform 0.2s ease;
  }
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;

  .modal__panel {
    transform: translateY(24px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .modal-enter-active,
  .modal-leave-active,
  .modal-enter-active .modal__panel,
  .modal-leave-active .modal__panel {
    transition: none;
  }
}
</style>
