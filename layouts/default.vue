<template>
  <div class="layout-default">
    <a href="#main" class="skip-link">İçeriğe geç</a>
    <AppHeader />
    <main id="main" class="layout-default__main container">
      <slot />
    </main>
    <AppFooter />
    <MobileTabBar />
    <MiniCartDrawer />
    <ScrollToTopButton />
    <ToastContainer />
  </div>
</template>

<style scoped lang="scss">
.layout-default {
  display: flex;
  flex-direction: column;
  min-height: 100vh;

  &__main {
    flex: 1;
  }
}
</style>
