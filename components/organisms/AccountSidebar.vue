<script setup lang="ts">
import type { IconName } from '~/utils/icons'

/** "Hesabım" alanının sol menüsü. Mobilde yatay kaydırılan sekmelere dönüşür. */
const auth = useAuthStore()
const { logout } = useAuth()
const toast = useToast()

async function onLogout(): Promise<void> {
  try {
    await logout()
  } catch (error) {
    toast.error(getFirebaseErrorMessage(error, 'Çıkış yapılamadı, lütfen tekrar deneyin.'))
    return
  }
  toast.info('Hesabınızdan çıkış yapıldı.')
  await navigateTo('/')
}

const links: Array<{ to: string; label: string; icon: IconName; exact?: boolean }> = [
  { to: '/hesabim', label: 'Profilim', icon: 'user', exact: true },
  { to: '/hesabim/siparislerim', label: 'Siparişlerim', icon: 'package' },
  { to: '/hesabim/adreslerim', label: 'Adreslerim', icon: 'map-pin' },
  { to: '/hesabim/favorilerim', label: 'Favorilerim', icon: 'heart' },
  { to: '/hesabim/yorumlarim', label: 'Yorumlarım', icon: 'comment' },
]
</script>

<template>
  <aside class="account-sidebar">
    <div class="account-sidebar__user">
      <span class="account-sidebar__avatar" aria-hidden="true">{{ auth.initials || 'M' }}</span>
      <span class="account-sidebar__identity">
        <strong class="account-sidebar__name">{{ auth.displayName }}</strong>
        <span v-if="auth.user" class="account-sidebar__email">{{ auth.user.email }}</span>
      </span>
    </div>
    <nav aria-label="Hesap menüsü">
      <ul class="account-sidebar__list">
        <li v-for="link in links" :key="link.to">
          <NuxtLink
            :to="link.to"
            class="account-sidebar__link"
            :active-class="link.exact ? undefined : 'account-sidebar__link--active'"
            exact-active-class="account-sidebar__link--active"
          >
            <AppIcon :name="link.icon" :size="18" />
            {{ link.label }}
          </NuxtLink>
        </li>
        <li>
          <button type="button" class="account-sidebar__link account-sidebar__logout" @click="onLogout">
            <AppIcon name="logout" :size="18" />
            Çıkış Yap
          </button>
        </li>
      </ul>
    </nav>
  </aside>
</template>

<style scoped lang="scss">
.account-sidebar {
  @include tablet {
    padding: var(--space-4);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-header-btn);
  }

  &__user {
    display: none;

    @include tablet {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding-bottom: var(--space-4);
      margin-bottom: var(--space-2);
      border-bottom: 1px solid var(--color-border);
    }
  }

  &__avatar {
    display: grid;
    flex-shrink: 0;
    place-items: center;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: var(--color-primary);
    color: #fff;
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-bold);
  }

  // Uzun e-posta kartı taşırmasın, "…" ile kesilsin
  &__identity {
    min-width: 0;
  }

  &__name {
    display: block;
    color: var(--color-text-strong);
  }

  &__email {
    display: block;
    overflow: hidden;
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
    text-overflow: ellipsis;
  }

  // Mobil: yatay kaydırılan sekmeler
  &__list {
    display: flex;
    gap: var(--space-2);
    overflow-x: auto;
    padding-bottom: var(--space-2);

    @include tablet {
      flex-direction: column;
      gap: 2px;
      overflow: visible;
      padding-bottom: 0;
    }
  }

  &__link {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    width: 100%;
    padding: var(--space-2) var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: transparent;
    font: inherit;
    color: var(--color-text);
    white-space: nowrap;

    @include tablet {
      border-color: transparent;
    }

    :deep(svg) {
      color: var(--color-primary);
    }

    &:hover,
    &--active {
      background: var(--color-primary-soft);
      color: var(--color-primary);
    }

    &--active {
      font-weight: var(--font-weight-semibold);
    }
  }

  &__logout {
    color: var(--color-text-muted);
  }
}
</style>
