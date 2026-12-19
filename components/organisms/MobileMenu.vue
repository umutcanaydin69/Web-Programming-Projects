<script setup lang="ts">
import type { CategoryNode } from '~/types'

/** Mobil hamburger menü: soldan kayan çekmece, BÜYÜK HARF kategoriler ve açılır alt kategoriler. */
interface Props {
  categories: CategoryNode[]
}

defineProps<Props>()

const ui = useUiStore()
const expanded = ref<string | null>(null)

function toggle(slug: string): void {
  expanded.value = expanded.value === slug ? null : slug
}

const extraLinks = [
  { to: '/cok-satanlar', label: 'Çok Satanlar', icon: 'star' },
  { to: '/kampanyalar', label: 'Kampanyalar', icon: 'gift' },
  { to: '/yayinevleri', label: 'Yayınevleri', icon: 'store' },
  { to: '/yazarlar', label: 'Yazarlar', icon: 'book' },
  { to: '/giris', label: 'Giriş Yap / Üye Ol', icon: 'user' },
] as const
</script>

<template>
  <SideDrawer v-model:open="ui.mobileMenuOpen" title="Menü" side="left" width="340px">
    <nav aria-label="Mobil menü">
      <ul class="mobile-menu__list">
        <li v-for="c in categories" :key="c.id" class="mobile-menu__row">
          <div class="mobile-menu__head">
            <NuxtLink :to="`/kategori/${c.slug}`" class="mobile-menu__link" @click="ui.closeOverlays()">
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
              <NuxtLink :to="`/kategori/${child.slug}`" class="mobile-menu__child" @click="ui.closeOverlays()">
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
