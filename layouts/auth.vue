<script setup lang="ts">
// Giriş, kayıt ve şifre sıfırlama: dikkat dağıtmayan, ortalanmış tek kutu düzeni.
</script>

<template>
  <div class="layout-auth">
    <header class="layout-auth__header">
      <div class="container layout-auth__bar">
        <AppLogo />
        <AppLink to="/" variant="primary">
          <AppIcon name="chevron-left" :size="16" /> Alışverişe dön
        </AppLink>
      </div>
    </header>
    <main id="main" class="layout-auth__main">
      <div class="layout-auth__box">
        <slot />
      </div>
    </main>
    <footer class="layout-auth__footer">© {{ new Date().getFullYear() }} BKM Kitap Klon · Eğitim amaçlı ön yüz klonu</footer>
    <ToastContainer />
  </div>
</template>

<style scoped lang="scss">
.layout-auth {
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

  &__main {
    display: flex;
    flex: 1;
    align-items: flex-start;
    justify-content: center;
    padding: var(--space-6) var(--space-4);

    @include tablet {
      padding-top: var(--space-10);
    }
  }

  &__box {
    width: 100%;
    max-width: 480px;
    padding: var(--space-6) var(--space-4);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-bg);

    @include tablet {
      padding: var(--space-8);
    }
  }

  &__footer {
    padding: var(--space-4);
    color: var(--color-text-muted);
    font-size: var(--font-size-xs);
    text-align: center;
  }
}
</style>
