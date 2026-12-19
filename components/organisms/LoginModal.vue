<script setup lang="ts">
/**
 * Giriş modalı. `ui.openLogin(redirect)` ile açılır; korumalı bir bağlantıya tıklayan misafir için
 * bunu `auth` middleware'i yapar. Girişten sonra `redirect` varsa oraya gidilir, yoksa sayfada kalınır.
 */
const ui = useUiStore()
const toast = useToast()

const open = computed({
  get: () => ui.loginModal !== null,
  set: (value: boolean) => {
    if (!value) ui.closeOverlays()
  },
})
const route = useRoute()
/** Kayıt sayfasından dönüş adresi: hedef yoksa şu anki sayfa */
const registerTo = computed(() => ({ path: '/uye-ol', query: { redirect: ui.loginModal?.redirect ?? route.fullPath } }))

async function onSuccess(): Promise<void> {
  const redirect = ui.loginModal?.redirect
  ui.closeOverlays()
  toast.success('Tekrar hoş geldiniz!')
  if (redirect) await navigateTo(safeRedirect(redirect, '/hesabim'))
}
</script>

<template>
  <ModalDialog v-model:open="open" title="Giriş Yap" width="440px">
    <p v-if="ui.loginModal?.redirect" class="login-modal__note">Devam etmek için hesabınıza giriş yapın.</p>
    <LoginForm @success="onSuccess" />
    <p class="login-modal__register">
      Hesabınız yok mu? <AppLink :to="registerTo" variant="underline">Üye olun</AppLink>
    </p>
  </ModalDialog>
</template>

<style scoped lang="scss">
.login-modal {
  &__note {
    margin-bottom: var(--space-3);
  }

  &__register {
    margin-top: var(--space-4);
    text-align: center;
  }
}
</style>
