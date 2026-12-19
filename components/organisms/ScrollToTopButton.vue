<script setup lang="ts">
/** Sağ altta beliren kırmızı "yukarı çık" düğmesi. Sayfa 400px aşağı kaydırılınca görünür. */
const visible = ref(false)

function onScroll(): void {
  visible.value = window.scrollY > 400
}

function toTop(): void {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <Transition name="scroll-top">
    <button v-show="visible" type="button" class="scroll-top" aria-label="Sayfanın başına dön" @click="toTop">
      <AppIcon name="arrow-up" :size="22" />
    </button>
  </Transition>
</template>

<style scoped lang="scss">
.scroll-top {
  position: fixed;
  right: var(--space-4);
  // Mobilde alt sekme çubuğunun üstünde dursun
  bottom: calc(var(--mobile-tabbar-height) + var(--space-4));
  z-index: var(--z-header);
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border: 0;
  border-radius: 50%;
  background: var(--color-primary);
  box-shadow: var(--shadow-card);
  color: #fff;

  &:hover {
    background: var(--color-primary-dark);
  }

  @include tablet {
    // Ürün detaydaki sabit "Sepete Ekle" çubuğunun üstünde kalsın
    bottom: 88px;
    right: var(--space-6);
  }
}

.scroll-top-enter-active,
.scroll-top-leave-active {
  transition:
    opacity 0.2s,
    transform 0.2s;
}

.scroll-top-enter-from,
.scroll-top-leave-to {
  opacity: 0;
  transform: translateY(12px);
}
</style>
