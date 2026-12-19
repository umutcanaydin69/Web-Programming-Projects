<script setup lang="ts">
import type { IconName } from '~/utils/icons'

/** Mobilde ekranın altına sabitlenen sekme çubuğu (masaüstünde gizli). */
interface Props {
  /** Adım 7'de cart store'dan okunacak */
  cartCount?: number
}

withDefaults(defineProps<Props>(), { cartCount: 0 })

const tabs: Array<{ to: string; label: string; icon: IconName; exact?: boolean }> = [
  { to: '/', label: 'Anasayfa', icon: 'home', exact: true },
  { to: '/hesabim/siparislerim', label: 'Siparişlerim', icon: 'package' },
  { to: '/hesabim/favorilerim', label: 'Favoriler', icon: 'heart' },
  { to: '/sepet', label: 'Sepet', icon: 'cart' },
  { to: '/hesabim', label: 'Hesabım', icon: 'user', exact: true },
]
</script>

<template>
  <nav class="mobile-tab-bar" aria-label="Hızlı erişim">
    <NuxtLink
      v-for="tab in tabs"
      :key="tab.to"
      :to="tab.to"
      class="mobile-tab-bar__item"
      :active-class="tab.exact ? '' : 'mobile-tab-bar__item--active'"
      exact-active-class="mobile-tab-bar__item--active"
    >
      <span class="mobile-tab-bar__icon">
        <AppIcon :name="tab.icon" :size="22" />
        <AppBadge
          v-if="tab.to === '/sepet' && cartCount"
          class="mobile-tab-bar__badge"
          size="sm"
          :count="cartCount"
          :label="`Sepette ${cartCount} ürün`"
        />
      </span>
      {{ tab.label }}
    </NuxtLink>
  </nav>
</template>

<style scoped lang="scss">
.mobile-tab-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: var(--z-header);
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  height: var(--mobile-tabbar-height);
  padding-bottom: env(safe-area-inset-bottom);
  background: var(--color-bg);
  box-shadow: 0 -2px 8px rgb(0 0 0 / 8%);

  @include tablet {
    display: none;
  }

  &__item {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    font-size: 10px;
    font-weight: var(--font-weight-medium);
    color: var(--color-text);

    &--active {
      background: var(--color-bg-muted);
    }
  }

  &__icon {
    position: relative;
    color: var(--color-primary);
  }

  &__badge {
    position: absolute;
    top: -6px;
    right: -10px;
  }
}
</style>
