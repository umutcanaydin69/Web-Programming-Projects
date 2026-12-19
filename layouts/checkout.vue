<script setup lang="ts">
// Ödeme akışı: sade header (logo + güvenli ödeme), adım göstergesi ve içerik. Menü/footer yok, odak ödemede.
const route = useRoute()

const steps = [
  { label: 'Adres', to: '/odeme/adres' },
  { label: 'Kargo', to: '/odeme/kargo' },
  { label: 'Ödeme', to: '/odeme/odeme' },
]
// Mevcut adım rotadan bulunur; bilinmeyen rotada ilk adım sayılır
const current = computed(() => Math.max(0, steps.findIndex((s) => route.path.startsWith(s.to))))
</script>

<template>
  <div class="layout-checkout">
    <header class="layout-checkout__header">
      <div class="container layout-checkout__bar">
        <AppLogo :show-slogan="false" />
        <span class="layout-checkout__secure"><AppIcon name="check" :size="18" /> Güvenli Ödeme</span>
      </div>
    </header>
    <div class="container layout-checkout__steps">
      <StepIndicator :steps="steps" :current="current" />
    </div>
    <main id="main" class="container layout-checkout__main">
      <slot />
    </main>
    <footer class="layout-checkout__footer">
      <AppLink to="/sepet" variant="muted"><AppIcon name="chevron-left" :size="14" /> Sepete dön</AppLink>
    </footer>
    <ToastContainer />
  </div>
</template>

<style scoped lang="scss">
.layout-checkout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--color-bg-soft);

  &__header {
    background: var(--color-bg);
    box-shadow: 0 1px 0 var(--color-border);
  }

  &__bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 64px;
  }

  &__secure {
    display: flex;
    align-items: center;
    gap: var(--space-1);
    color: var(--color-success-dark);
    font-weight: var(--font-weight-semibold);
  }

  &__steps {
    padding-top: var(--space-6);
    padding-bottom: var(--space-4);
  }

  &__main {
    flex: 1;
    padding-bottom: var(--space-8);
  }

  &__footer {
    padding: var(--space-4);
    text-align: center;
  }
}
</style>
