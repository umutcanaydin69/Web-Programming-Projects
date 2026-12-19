<script setup lang="ts">
/**
 * ui store'daki bildirimleri sağ üstte (mobilde altta) üst üste gösterir.
 * Her bildirimin otomatik kapanma zamanlayıcısını burada yönetir; fare üzerindeyken süre durur.
 */
const ui = useUiStore()
const timers = new Map<number, ReturnType<typeof setTimeout>>()
const paused = ref(false)

function schedule(id: number, duration: number): void {
  if (duration <= 0 || timers.has(id)) return
  timers.set(
    id,
    setTimeout(() => {
      timers.delete(id)
      ui.dismissToast(id)
    }, duration),
  )
}

function pauseAll(): void {
  paused.value = true
  timers.forEach(clearTimeout)
  timers.clear()
}

function resumeAll(): void {
  paused.value = false
  ui.toasts.forEach((t) => schedule(t.id, t.duration))
}

function close(id: number): void {
  clearTimeout(timers.get(id))
  timers.delete(id)
  ui.dismissToast(id)
}

// Zamanlayıcılar yalnızca tarayıcıda kurulur
onMounted(() => {
  watch(
    () => ui.toasts.map((t) => t.id),
    () => {
      if (!paused.value) ui.toasts.forEach((t) => schedule(t.id, t.duration))
    },
    { immediate: true },
  )
})
onBeforeUnmount(() => timers.forEach(clearTimeout))
</script>

<template>
  <div class="toast-container" aria-live="polite" @mouseenter="pauseAll" @mouseleave="resumeAll">
    <TransitionGroup name="toast">
      <ToastItem
        v-for="t in ui.toasts"
        :key="t.id"
        :type="t.type"
        :title="t.title"
        :message="t.message"
        @close="close(t.id)"
      />
    </TransitionGroup>
  </div>
</template>

<style scoped lang="scss">
.toast-container {
  position: fixed;
  left: var(--space-3);
  right: var(--space-3);
  bottom: calc(var(--mobile-tabbar-height) + var(--space-3));
  z-index: var(--z-toast);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  pointer-events: none;

  > :deep(*) {
    pointer-events: auto;
  }

  @include tablet {
    left: auto;
    // Yapışkan header'ın altında görünsün
    top: 96px;
    bottom: auto;
    right: var(--space-4);
    width: 360px;
  }
}

.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.25s,
    transform 0.25s;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(24px);
}
</style>
