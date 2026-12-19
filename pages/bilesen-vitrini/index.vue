<script setup lang="ts">
import type { SelectOption } from '~/types'
import { ICONS, type IconName } from '~/utils/icons'

// Geliştirme ve sunum için bileşen kataloğu: tüm atomları durum ve varyantlarıyla gösterir.
useSeoMeta({ title: 'Bileşen Vitrini', robots: 'noindex, nofollow' })

const iconNames = Object.keys(ICONS) as IconName[]

const email = ref('')
const password = ref('gizli-sifre')
const search = ref('')
const note = ref('')
const sort = ref('')
const sortSmall = ref('recommended')
const remember = ref(true)
const terms = ref(false)
const shipping = ref('standard')
const myRating = ref(0)
const loading = ref(false)
const tags = ref(['Kuzey Yıldızı Yayınları', 'Stokta olanlar', '100 – 200 TL'])
const variant = ref('karton')

const sortOptions: SelectOption[] = [
  { value: 'recommended', label: 'Önerilen' },
  { value: 'price-asc', label: 'Fiyat: Artan' },
  { value: 'price-desc', label: 'Fiyat: Azalan' },
  { value: 'newest', label: 'En Yeniler' },
]

function fakeSubmit(): void {
  loading.value = true
  setTimeout(() => (loading.value = false), 1500)
}
</script>

<template>
  <div class="showcase">
    <AppHeading :level="1" variant="section">Bileşen Vitrini · Atomlar</AppHeading>
    <p class="showcase__intro">Adım 4: 18 atom bileşeni. Her atom yalnızca prop/emit/v-model ile çalışır; store veya API kullanmaz.</p>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">AppButton</AppHeading>
      <div class="showcase__row">
        <AppButton>Birincil</AppButton>
        <AppButton variant="outline">Çerçeveli</AppButton>
        <AppButton variant="ghost">Hayalet</AppButton>
        <AppButton variant="success">Başarılı</AppButton>
        <AppButton variant="light" icon-left="heart" aria-label="Favoriler" />
        <AppButton disabled>Pasif</AppButton>
        <AppButton :loading="loading" @click="fakeSubmit">{{ loading ? 'Gönderiliyor' : 'Yükleniyor durumunu dene' }}</AppButton>
        <AppButton to="/" variant="outline" icon-left="home">Bağlantı butonu</AppButton>
      </div>
      <div class="showcase__row">
        <AppButton size="sm">Küçük</AppButton>
        <AppButton size="md">Orta</AppButton>
        <AppButton size="lg" uppercase icon-left="cart">Sepete ekle</AppButton>
      </div>
      <AppButton block uppercase size="lg">Tam genişlik · Giriş yap</AppButton>
    </section>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">AppInput · AppTextarea · AppSelect</AppHeading>
      <div class="showcase__grid">
        <AppInput v-model="search" type="search" icon="search" placeholder="Yazar, kitap adı veya ISBN ara" />
        <AppInput v-model="email" type="email" placeholder="E-posta adresiniz" autocomplete="email" aria-label="E-posta" />
        <AppInput v-model="password" type="password" placeholder="Şifre" aria-label="Şifre" />
        <AppInput model-value="hatali@" invalid placeholder="Hatalı alan" aria-label="Hatalı örnek" />
        <AppInput size="sm" placeholder="Küçük input (filtre araması)" aria-label="Küçük örnek" />
        <AppInput disabled placeholder="Pasif alan" aria-label="Pasif örnek" />
        <AppSelect v-model="sort" :options="sortOptions" placeholder="Sıralama seçin" aria-label="Sıralama" />
        <AppSelect v-model="sortSmall" :options="sortOptions" size="sm" aria-label="Sıralama (küçük)" />
      </div>
      <AppTextarea v-model="note" placeholder="Yorumunuz" :maxlength="300" show-count aria-label="Yorum" />
      <p class="showcase__state">Değerler → arama: "{{ search }}", e-posta: "{{ email }}", sıralama: "{{ sort }}"</p>
    </section>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">AppCheckbox · AppRadio</AppHeading>
      <div class="showcase__row">
        <AppCheckbox v-model="remember" label="Beni hatırla" />
        <AppCheckbox v-model="terms" invalid>Üyelik sözleşmesini okudum</AppCheckbox>
        <AppCheckbox :model-value="true" disabled label="Pasif" />
      </div>
      <div class="showcase__row">
        <AppRadio v-model="shipping" name="shipping" value="standard" label="Standart kargo" />
        <AppRadio v-model="shipping" name="shipping" value="express" label="Hızlı kargo" />
        <AppRadio v-model="shipping" name="shipping" value="store" label="Mağazadan teslim" disabled />
      </div>
      <p class="showcase__state">remember: {{ remember }}, terms: {{ terms }}, kargo: {{ shipping }}</p>
    </section>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">AppPrice · AppRating · AppBadge</AppHeading>
      <div class="showcase__row">
        <AppPrice :value="619.9" variant="old" size="sm" />
        <AppPrice :value="371.94" />
        <AppPrice :value="371.94" size="xl" />
        <AppPrice :value="371.94" variant="primary" size="lg" />
        <AppPrice :value="371.94" variant="success" size="lg" />
        <span class="showcase__red"><AppPrice :value="1234.5" variant="inverse" /></span>
      </div>
      <div class="showcase__row">
        <AppRating :model-value="4.3" size="sm" />
        <AppRating :model-value="3.5" color="gold" show-value :count="12" />
        <AppRating :model-value="5" size="lg" color="gold" />
        <span>Puan verin:</span>
        <AppRating v-model="myRating" interactive size="lg" color="gold" />
        <span class="showcase__state">seçilen: {{ myRating }}</span>
      </div>
      <div class="showcase__row">
        <AppBadge>%40</AppBadge>
        <AppBadge variant="success">Kargo bedava</AppBadge>
        <AppBadge variant="neutral">Tükendi</AppBadge>
        <AppBadge variant="warning" size="sm">Son 3 ürün</AppBadge>
        <AppBadge variant="dark" size="sm">Yeni</AppBadge>
        <AppBadge :count="3" label="Sepette 3 ürün" />
        <AppBadge :count="120" label="Sepette 120 ürün" />
      </div>
    </section>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">AppTag</AppHeading>
      <div class="showcase__row">
        <AppTag v-for="t in tags" :key="t" :label="t" removable @remove="tags = tags.filter((x) => x !== t)" />
        <AppButton v-if="tags.length < 3" size="sm" variant="ghost" @click="tags = ['Kuzey Yıldızı Yayınları', 'Stokta olanlar', '100 – 200 TL']">
          Sıfırla
        </AppButton>
      </div>
      <div class="showcase__row">
        <AppTag label="Karton Kapak" selectable :active="variant === 'karton'" @select="variant = 'karton'" />
        <AppTag label="Ciltli" selectable :active="variant === 'ciltli'" @select="variant = 'ciltli'" />
        <AppTag label="Lacivert" swatch="#1d3557" selectable :active="variant === 'lacivert'" @select="variant = 'lacivert'" />
        <AppTag label="Pembe" swatch="#e5989b" selectable disabled />
      </div>
    </section>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">AppImage · AppSkeleton · AppSpinner</AppHeading>
      <div class="showcase__row showcase__row--top">
        <div class="showcase__cover"><AppImage src="/images/products/kirmizi-kis-1.svg" alt="Kırmızı Kış kapağı" ratio="2 / 3" /></div>
        <div class="showcase__cover"><AppImage src="/images/olmayan-gorsel.svg" alt="Bozuk görsel örneği" ratio="2 / 3" /></div>
        <div class="showcase__banner"><AppImage src="/images/banners/banner-1.svg" alt="" ratio="3 / 1" fit="cover" rounded /></div>
      </div>
      <div class="showcase__row showcase__row--top">
        <div class="showcase__cover"><AppSkeleton height="210px" radius="var(--radius-lg)" /></div>
        <div class="showcase__skeleton-text">
          <AppSkeleton variant="circle" width="48px" />
          <AppSkeleton variant="text" :lines="3" />
        </div>
        <AppSpinner size="sm" />
        <AppSpinner />
        <span class="showcase__red-text"><AppSpinner size="lg" /></span>
      </div>
    </section>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">AppLink · AppLogo · AppDivider · AppHeading</AppHeading>
      <div class="showcase__row">
        <AppLink to="/">Varsayılan</AppLink>
        <AppLink to="/" variant="primary">Kırmızı</AppLink>
        <AppLink to="/" variant="muted">Gri</AppLink>
        <AppLink to="/" variant="underline">Altı çizili</AppLink>
        <AppLink to="/" strong>Elif Karaçam</AppLink>
      </div>
      <div class="showcase__row">
        <AppLogo />
        <AppLogo :show-slogan="false" />
        <AppLogo compact />
      </div>
      <div class="showcase__row">
        <span>EDEBİYAT</span><AppDivider vertical accent /><span>ÇOCUK</span><AppDivider vertical accent /><span>TARİH</span>
      </div>
      <AppDivider label="veya" />
      <AppHeading :level="3" variant="section" align="center">Çok Satanlar</AppHeading>
      <AppHeading :level="4" uppercase>Kategoriler</AppHeading>
    </section>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">AppIcon ({{ iconNames.length }} ikon)</AppHeading>
      <ul class="showcase__icons">
        <li v-for="name in iconNames" :key="name">
          <AppIcon :name="name" :size="24" />
          <span>{{ name }}</span>
        </li>
        <li><AppIcon name="heart" :size="24" filled class="showcase__red-text" /><span>heart (filled)</span></li>
      </ul>
    </section>
  </div>
</template>

<style scoped lang="scss">
.showcase {
  padding: var(--space-8) 0 var(--space-10);

  &__intro {
    margin-bottom: var(--space-6);
    color: var(--color-text-muted);
  }

  &__section {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    padding: var(--space-6) 0;
    border-top: 1px solid var(--color-border);
  }

  &__row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);

    &--top {
      align-items: flex-start;
    }
  }

  &__grid {
    display: grid;
    gap: var(--space-3);
    @include tablet {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  &__state {
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
  }

  &__red {
    padding: var(--space-2) var(--space-4);
    border-radius: var(--radius-sm);
    background: var(--color-primary);
  }

  &__red-text {
    color: var(--color-primary);
  }

  &__cover {
    width: 140px;
  }

  &__banner {
    flex: 1;
    min-width: 260px;
  }

  &__skeleton-text {
    display: flex;
    gap: var(--space-3);
    width: 260px;
  }

  &__icons {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
    gap: var(--space-2);

    li {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-1);
      padding: var(--space-3);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      font-size: var(--font-size-xs);
      color: var(--color-text-muted);

      svg {
        color: var(--color-text-strong);
      }
    }
  }
}
</style>
