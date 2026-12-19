<script setup lang="ts">
/**
 * ui store'daki bildirimleri sağ üstte (mobilde altta) üst üste gösterir.
 * Her bildirimin zamanlayıcısını burada yönetir; fare veya klavye odağı bildirimdeyken süre durur,
 * ayrılınca kaldığı yerden devam eder.
 */
interface Timer {
  handle?: ReturnType<typeof setTimeout>
  startedAt: number
  remaining: number
}

const ui = useUiStore()
const timers = new Map<number, Timer>()
const paused = ref(false)

function start(id: number, timer: Timer): void {
  timer.startedAt = Date.now()
  timer.handle = setTimeout(() => ui.dismissToast(id), timer.remaining)
}

function pauseAll(): void {
  if (paused.value) return
  paused.value = true
  for (const timer of timers.values()) {
    clearTimeout(timer.handle)
    timer.remaining -= Date.now() - timer.startedAt
  }
}

function resumeAll(): void {
  if (!paused.value) return
  paused.value = false
  timers.forEach((timer, id) => start(id, timer))
}

/** Store'daki listeyle eşitler: yeni bildirime zamanlayıcı kurar, kapananınkini siler */
function sync(): void {
  const ids = new Set(ui.toasts.map((t) => t.id))
  for (const [id, timer] of timers) {
    if (ids.has(id)) continue
    clearTimeout(timer.handle)
    timers.delete(id)
  }
  // Son bildirim fare üzerindeyken kapatılırsa "ayrıldı" olayı gelmeyebilir; sonrakiler takılı kalmasın
  if (ids.size === 0) paused.value = false
  for (const { id, duration } of ui.toasts) {
    if (duration <= 0 || timers.has(id)) continue
    const timer: Timer = { startedAt: Date.now(), remaining: duration }
    timers.set(id, timer)
    if (!paused.value) start(id, timer)
  }
}

// Zamanlayıcılar yalnızca tarayıcıda kurulur
onMounted(() => watch(() => ui.toasts.map((t) => t.id), sync, { immediate: true }))
onBeforeUnmount(() => timers.forEach((timer) => clearTimeout(timer.handle)))
</script>

<template>
  <div class="toast-container" aria-live="polite" @mouseenter="pauseAll" @mouseleave="resumeAll" @focusin="pauseAll" @focusout="resumeAll">
    <TransitionGroup name="toast">
      <ToastItem
        v-for="t in ui.toasts"
        :key="t.id"
        :type="t.type"
        :title="t.title"
        :message="t.message"
        :duration="t.duration"
        :paused="paused"
        @close="ui.dismissToast(t.id)"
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
.toast-leave-active,
.toast-move {
  transition:
    opacity 0.25s,
    transform 0.25s;
}

// Kapanan bildirim akıştan çıkar, diğerleri yerine kayarak geçer
.toast-leave-active {
  position: absolute;
  width: 100%;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(24px);

  @include tablet {
    transform: translateX(24px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .toast-enter-active,
  .toast-leave-active,
  .toast-move {
    transition: none;
  }
}
</style>
