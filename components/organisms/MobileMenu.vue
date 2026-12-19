<script setup lang="ts">
import type { CategoryNode } from '~/types'

/** Mobil hamburger menü: soldan kayan çekmece, BÜYÜK HARF kategoriler ve açılır alt kategoriler. */
interface Props {
  categories: CategoryNode[]
}

defineProps<Props>()

const ui = useUiStore()
const auth = useAuthStore()
const expanded = ref<string | null>(null)

function toggle(slug: string): void {
  expanded.value = expanded.value === slug ? null : slug
}

// Menü her açılışta kapalı alt kategorilerle başlar
watch(() => ui.mobileMenuOpen, () => (expanded.value = null))

const accountLinks = [
  { to: '/hesabim', label: 'Hesabım', icon: 'user' },
  { to: '/hesabim/siparislerim', label: 'Siparişlerim', icon: 'package' },
  { to: '/hesabim/favorilerim', label: 'Favorilerim', icon: 'heart' },
] as const

const extraLinks = [
  { to: '/cok-satanlar', label: 'Çok Satanlar', icon: 'star' },
  { to: '/kampanyalar', label: 'Kampanyalar', icon: 'gift' },
  { to: '/yayinevleri', label: 'Yayınevleri', icon: 'store' },
  { to: '/yazarlar', label: 'Yazarlar', icon: 'book' },
] as const
</script>

<template>
  <SideDrawer v-model:open="ui.mobileMenuOpen" title="Menü" side="left" width="340px">
    <div class="mobile-menu__account">
      <template v-if="auth.isLoggedIn">
        <p class="mobile-menu__hello">Merhaba, <strong>{{ auth.displayName }}</strong></p>
        <ul class="mobile-menu__account-links">
          <li v-for="link in accountLinks" :key="link.to">
            <NuxtLink :to="link.to" class="mobile-menu__account-link" @click="ui.closeOverlays()">
              <AppIcon :name="link.icon" :size="20" />
              {{ link.label }}
            </NuxtLink>
          </li>
        </ul>
      </template>
      <div v-else class="mobile-menu__guest">
        <AppButton icon-left="user" block @click="ui.openLogin()">Giriş Yap</AppButton>
        <AppButton to="/uye-ol" variant="outline" block @click="ui.closeOverlays()">Üye Ol</AppButton>
      </div>
    </div>

    <nav aria-label="Mobil menü">
      <ul class="mobile-menu__list">
        <li v-for="c in categories" :key="c.id" class="mobile-menu__row">
          <div class="mobile-menu__head">
            <NuxtLink :to="`/kategori/${c.slug}`" class="mobile-menu__link" active-class="mobile-menu__link--active" @click="ui.closeOverlays()">
              {{ c.name }}
            </NuxtLink>
            <button
              v-if="c.children.length"
              type="button"
              class="mobile-menu__toggle"
              :aria-expanded="expanded === c.slug"
              :aria-label="`${c.name} alt kategorileri`"
              @click="toggle(c.slug)"
            >
              <AppIcon :name="expanded === c.slug ? 'chevron-down' : 'chevron-right'" :size="18" />
            </button>
          </div>
          <ul v-if="expanded === c.slug" class="mobile-menu__children">
            <li v-for="child in c.children" :key="child.id">
              <NuxtLink :to="`/kategori/${child.slug}`" class="mobile-menu__child" active-class="mobile-menu__child--active" @click="ui.closeOverlays()">
                {{ child.name }}
              </NuxtLink>
            </li>
          </ul>
        </li>
      </ul>

      <ul class="mobile-menu__extra">
        <li v-for="link in extraLinks" :key="link.to">
          <NuxtLink :to="link.to" class="mobile-menu__extra-link" @click="ui.closeOverlays()">
            <AppIcon :name="link.icon" :size="18" />
            {{ link.label }}
          </NuxtLink>
        </li>
      </ul>
    </nav>
  </SideDrawer>
</template>

<style scoped lang="scss">
.mobile-menu {
  &__account {
    padding-bottom: var(--space-4);
    border-bottom: 1px solid var(--color-border);
  }

  &__guest,
  &__account-links {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-2);
  }

  &__account-links {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  &__hello {
    margin-bottom: var(--space-3);
    overflow-wrap: anywhere;
  }

  &__account-link {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-1);
    padding: var(--space-2) 0;
    border-radius: var(--radius-md);
    background: var(--color-bg-soft);
    font-size: var(--font-size-sm);

    :deep(svg) {
      color: var(--color-primary);
    }
  }

  &__row {
    border-bottom: 1px solid var(--color-border);
  }

  &__head {
    display: flex;
    align-items: center;
  }

  &__link {
    flex: 1;
    padding: var(--space-3) 0;
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-semibold);
    text-transform: uppercase;
    color: var(--color-text-dark);

    &--active {
      color: var(--color-primary);
    }
  }

  &__toggle {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border: 0;
    background: transparent;
    color: var(--color-primary);
  }

  &__children {
    padding: 0 0 var(--space-3) var(--space-3);
  }

  &__child {
    display: block;
    padding: var(--space-2) 0;
    color: var(--color-text);

    &--active {
      color: var(--color-primary);
      font-weight: var(--font-weight-semibold);
    }
  }

  &__extra {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    margin-top: var(--space-4);
  }

  &__extra-link {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-2) 0;
    color: var(--color-primary);
    font-weight: var(--font-weight-medium);
  }
}
</style>
