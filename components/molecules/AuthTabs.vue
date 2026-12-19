<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

/** Giriş / kayıt sayfalarının üst sekmeleri. Ayrı sayfalar olduğu için düğme değil bağlantıdır. */
interface Props {
  loginTo: RouteLocationRaw
  registerTo: RouteLocationRaw
}

defineProps<Props>()
</script>

<template>
  <nav class="auth-tabs" aria-label="Giriş ve kayıt">
    <NuxtLink :to="loginTo" class="auth-tabs__link" active-class="auth-tabs__link--active">Üye Girişi</NuxtLink>
    <NuxtLink :to="registerTo" class="auth-tabs__link" active-class="auth-tabs__link--active">Üye Kayıt</NuxtLink>
  </nav>
</template>

<style scoped lang="scss">
.auth-tabs {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  margin-bottom: var(--space-6);
  border-bottom: 1px solid var(--color-border-strong);

  &__link {
    padding: var(--space-3);
    margin-bottom: -1px;
    border-bottom: 3px solid transparent;
    font-size: var(--font-size-md);
    font-weight: var(--font-weight-semibold);
    text-align: center;
    text-transform: uppercase;

    &:hover,
    &--active {
      color: var(--color-primary);
    }

    &--active {
      border-bottom-color: var(--color-primary);
    }

    &:focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: -2px;
    }
  }
}
</style>
