<script setup lang="ts">
import type { IconName } from '~/utils/icons'

/**
 * Site alt bölümü: 4 bağlantı sütunu, sosyal medya, iletişim ve ödeme yöntemleri.
 * Mobilde sütunlar açılır-kapanır (<details>) olur. İletişim bilgileri kurmacadır.
 */
interface FooterColumn {
  title: string
  links: Array<{ to: string; label: string }>
}

const columns: FooterColumn[] = [
  {
    title: 'Kategoriler',
    links: [
      { to: '/kategori/edebiyat', label: 'Edebiyat' },
      { to: '/kategori/cocuk', label: 'Çocuk' },
      { to: '/kategori/egitim', label: 'Eğitim' },
      { to: '/kategori/tarih', label: 'Tarih' },
      { to: '/kategori/kirtasiye', label: 'Kırtasiye' },
      { to: '/kategoriler', label: 'Tüm Kategoriler' },
    ],
  },
  {
    title: 'Önemli Bilgiler',
    links: [
      { to: '/hakkimizda', label: 'Hakkımızda' },
      { to: '/gizlilik-politikasi', label: 'Gizlilik Politikası' },
      { to: '/kullanim-kosullari', label: 'Kullanım Koşulları' },
      { to: '/iade-degisim', label: 'İade ve Değişim' },
    ],
  },
  {
    title: 'Hızlı Erişim',
    links: [
      { to: '/kampanyalar', label: 'Kampanyalar' },
      { to: '/cok-satanlar', label: 'Çok Satanlar' },
      { to: '/yayinevleri', label: 'Yayınevleri' },
      { to: '/yazarlar', label: 'Yazarlar' },
      { to: '/magazalarimiz', label: 'Mağazalarımız' },
      { to: '/yardim', label: 'Yardım' },
    ],
  },
  {
    title: 'Üye',
    links: [
      { to: '/giris', label: 'Giriş Yap' },
      { to: '/uye-ol', label: 'Üye Ol' },
      { to: '/hesabim/siparislerim', label: 'Siparişlerim' },
      { to: '/hesabim/favorilerim', label: 'Favorilerim' },
      { to: '/iletisim', label: 'İletişim' },
    ],
  },
]

// Gerçek hesaplar değil: bağlantılar örnek amaçlıdır ve hiçbir yere gitmez
const socials: Array<{ icon: IconName; label: string }> = [
  { icon: 'instagram', label: 'Instagram' },
  { icon: 'x', label: 'X' },
  { icon: 'facebook', label: 'Facebook' },
  { icon: 'youtube', label: 'YouTube' },
]

const payments = ['Kredi Kartı', 'Banka Kartı', 'Havale / EFT', 'Kapıda Ödeme']
const year = new Date().getFullYear()
</script>

<template>
  <footer class="app-footer">
    <div class="container app-footer__grid">
      <details v-for="col in columns" :key="col.title" class="app-footer__col" open>
        <summary class="app-footer__title">
          {{ col.title }}
          <AppIcon class="app-footer__chevron" name="chevron-down" :size="16" />
        </summary>
        <ul class="app-footer__links">
          <li v-for="link in col.links" :key="link.to">
            <NuxtLink :to="link.to" class="app-footer__link">{{ link.label }}</NuxtLink>
          </li>
        </ul>
      </details>

      <div class="app-footer__contact">
        <AppLogo />
        <ul class="app-footer__socials" aria-label="Sosyal medya">
          <li v-for="s in socials" :key="s.icon">
            <span class="app-footer__social" role="img" :aria-label="`${s.label} (örnek)`">
              <AppIcon :name="s.icon" :size="18" />
            </span>
          </li>
        </ul>
        <p class="app-footer__line"><AppIcon name="mail" :size="16" /> destek@bkmkitapklon.example</p>
        <p class="app-footer__line"><AppIcon name="phone" :size="16" /> 0 (850) 000 00 00 · Hafta içi 09:00–18:00</p>
        <ul class="app-footer__payments" aria-label="Ödeme yöntemleri">
          <li v-for="p in payments" :key="p" class="app-footer__payment">{{ p }}</li>
        </ul>
      </div>
    </div>

    <div class="app-footer__bottom">
      <p class="container">
        © {{ year }} BKM Kitap Klon · Eğitim amaçlı ön yüz klonudur; bkmkitap.com ile bir bağlantısı yoktur. Ürün,
        yazar ve yayınevi adları kurmacadır.
      </p>
    </div>
  </footer>
</template>

<style scoped lang="scss">
.app-footer {
  margin-top: var(--space-10);
  background: var(--color-bg-soft);
  // Mobilde alt sekme çubuğu içeriği örtmesin
  padding-bottom: var(--mobile-tabbar-height);

  @include tablet {
    padding-bottom: 0;
  }

  &__grid {
    display: grid;
    gap: 0;
    padding-top: var(--space-6);
    padding-bottom: var(--space-6);

    @include tablet {
      grid-template-columns: repeat(2, 1fr);
      gap: var(--space-6);
    }

    @include desktop {
      grid-template-columns: repeat(4, 1fr) 1.4fr;
      padding-top: var(--space-10);
      padding-bottom: var(--space-8);
    }
  }

  &__col {
    border-bottom: 1px solid var(--color-border-strong);

    @include tablet {
      border-bottom: 0;
    }
  }

  &__title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--space-3) 0;
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-bold);
    text-transform: uppercase;
    color: var(--color-text-strong);
    list-style: none;
    cursor: pointer;

    &::-webkit-details-marker {
      display: none;
    }

    @include tablet {
      cursor: default;
      pointer-events: none;
    }
  }

  &__chevron {
    color: var(--color-primary);
    transition: transform 0.2s;

    @include tablet {
      display: none;
    }
  }

  &__col:not([open]) &__chevron {
    transform: rotate(-90deg);
  }

  &__links {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    padding-bottom: var(--space-3);
  }

  &__link:hover {
    color: var(--color-primary);
  }

  &__contact {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding-top: var(--space-6);

    @include tablet {
      padding-top: 0;
    }
  }

  &__socials {
    display: flex;
    gap: var(--space-2);
  }

  &__social {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: var(--color-primary);
    color: #fff;
  }

  &__line {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    color: var(--color-text);

    :deep(svg) {
      color: var(--color-primary);
      flex-shrink: 0;
    }
  }

  &__payments {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  &__payment {
    padding: var(--space-1) var(--space-2);
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-sm);
    background: var(--color-bg);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-medium);
  }

  &__bottom {
    padding: var(--space-4) 0;
    border-top: 1px solid var(--color-border-strong);
    color: var(--color-text-muted);
    font-size: var(--font-size-xs);
    text-align: center;
  }
}
</style>
