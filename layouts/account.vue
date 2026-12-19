<script setup lang="ts">
// Hesabım alanı: sitenin header/footer'ı + solda hesap menüsü, sağda içerik.
// Kullanıcı adı ve çıkış AccountSidebar içinde auth store'dan okunur.
</script>

<template>
  <div class="layout-account">
    <a href="#main" class="skip-link">İçeriğe geç</a>
    <AppHeader />
    <div class="container layout-account__body">
      <AccountSidebar class="layout-account__sidebar" />
      <main id="main" class="layout-account__main">
        <slot />
      </main>
    </div>
    <AppFooter />
    <MobileTabBar />
    <MiniCartDrawer />
    <ScrollToTopButton />
    <ToastContainer />
  </div>
</template>

<style scoped lang="scss">
.layout-account {
  display: flex;
  flex-direction: column;
  min-height: 100vh;

  &__body {
    display: grid;
    flex: 1;
    // minmax(0, …): kaydırılan mobil menü sütunu ekrandan geniş yapmasın
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-4);
    padding-top: var(--space-6);

    @include tablet {
      grid-template-columns: 240px minmax(0, 1fr);
      align-items: start;
      gap: var(--space-6);
    }
  }

  &__sidebar {
    @include tablet {
      position: sticky;
      top: 100px;
    }
  }

  &__main {
    min-width: 0;
  }
}
</style>
