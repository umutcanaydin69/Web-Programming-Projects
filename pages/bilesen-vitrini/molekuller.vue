<script setup lang="ts">
import type { Address, CartItem, FacetOption, ProductSort, Review, SearchSuggestions } from '~/types'

// Bileşen vitrini · Moleküller. Veriler örnek sabitlerdir; gerçek veri bağlantısı organism/sayfa katmanında yapılacak.
useSeoMeta({ title: 'Bileşen Vitrini · Moleküller', robots: 'noindex, nofollow' })

// --- FormField ---
const email = ref('')
const emailError = computed(() =>
  email.value && !/^\S+@\S+\.\S+$/.test(email.value) ? 'Geçerli bir e-posta adresi girin.' : undefined,
)

// --- SearchBar (öneriler normalde API'den, debounce ile gelir) ---
const query = ref('')
const submitted = ref('')
const demoSuggestions: SearchSuggestions = {
  products: [
    { id: 'p-002', slug: 'kirmizi-kis', title: 'Kırmızı Kış', images: ['/images/products/kirmizi-kis-1.svg'], price: 526.92 },
    { id: 'p-001', slug: 'eski-mektuplar', title: 'Eski Mektuplar', images: ['/images/products/eski-mektuplar-1.svg'], price: 71.44 },
  ],
  authors: [{ id: 'aut-1', slug: 'elif-karacam', name: 'Elif Karaçam' }],
  publishers: [{ id: 'pub-1', slug: 'kuzey-yildizi-yayinlari', name: 'Kuzey Yıldızı Yayınları' }],
  categories: [{ id: 'cat-2', slug: 'roman', name: 'Roman' }],
}
const suggestions = computed(() => (query.value.trim().length >= 2 ? demoSuggestions : null))

// --- TabSwitcher ---
const homeTab = ref('popular')
const authTab = ref('login')
const campaignTab = ref('all')

// --- QuantitySelector + CartLineItem ---
const qty = ref(1)
const cartItem = ref<CartItem>({
  productId: 'p-002',
  slug: 'kirmizi-kis',
  title: 'Kırmızı Kış',
  image: '/images/products/kirmizi-kis-1.svg',
  price: 526.92,
  listPrice: 619.9,
  variantLabel: 'Karton Kapak',
  quantity: 2,
  stock: 5,
})
const removed = ref(false)

// --- Listeleme ---
const sort = ref<ProductSort>('recommended')
const page = ref(4)
const publisherOptions: FacetOption[] = [
  { slug: 'kuzey-yildizi-yayinlari', name: 'Kuzey Yıldızı Yayınları', count: 14 },
  { slug: 'mavi-kalem-yayinevi', name: 'Mavi Kalem Yayınevi', count: 11 },
  { slug: 'cinaralti-kitap', name: 'Çınaraltı Kitap', count: 9 },
  { slug: 'pergel-yayincilik', name: 'Pergel Yayıncılık', count: 8 },
  { slug: 'ada-cocuk-yayinlari', name: 'Ada Çocuk Yayınları', count: 15 },
  { slug: 'sarmasik-yayinlari', name: 'Sarmaşık Yayınları', count: 7 },
  { slug: 'basamak-akademi-yayinlari', name: 'Basamak Akademi Yayınları', count: 18 },
  { slug: 'rota-kitap', name: 'Rota Kitap', count: 6 },
  { slug: 'defterhane', name: 'Defterhane', count: 9 },
  { slug: 'oyun-atolyesi', name: 'Oyun Atölyesi', count: 7 },
]
const selectedPublishers = ref<string[]>(['ada-cocuk-yayinlari'])
const priceRange = ref<{ min?: number; max?: number }>({})

// --- Ürün detayı ---
const specs = [
  { label: 'Tür', value: 'Roman' },
  { label: 'Kapak', value: 'Karton Kapak' },
  { label: 'Sayfa sayısı', value: 312 },
  { label: 'ISBN', value: '9786051234567' },
  { label: 'Basım yılı', value: 2026 },
  { label: 'Kâğıt', value: '2. Hamur' },
]
const review: Review = {
  id: 'r-demo',
  productId: 'p-002',
  productSlug: 'kirmizi-kis',
  productTitle: 'Kırmızı Kış',
  userId: 'demo',
  userName: 'Ayşe Yılmaz',
  rating: 4,
  title: 'Akıcı ve sürükleyici',
  comment: 'Elime aldığım gibi bitirdim, karakterler çok iyi işlenmiş.',
  createdAt: '2026-11-02',
}
const vote = ref<'up' | 'down' | null>(null)
const votes = computed(() => ({ likes: 12 + (vote.value === 'up' ? 1 : 0), dislikes: 1 + (vote.value === 'down' ? 1 : 0) }))
function onVote(direction: 'up' | 'down'): void {
  vote.value = vote.value === direction ? null : direction
}

// --- Hesap / ödeme ---
const addresses: Address[] = [
  { id: 'a1', title: 'Ev', fullName: 'Ayşe Yılmaz', phone: '0555 000 00 00', city: 'İstanbul', district: 'Kadıköy', line: 'Örnek Mah. Deneme Sok. No: 1 D: 2', postalCode: '34710', isDefault: true },
  { id: 'a2', title: 'İş', fullName: 'Ayşe Yılmaz', phone: '0555 000 00 00', city: 'Ankara', district: 'Çankaya', line: 'Kurmaca Cad. No: 10 Kat: 3', postalCode: '06690', isDefault: false },
]
const selectedAddress = ref('a1')
const lastAction = ref('')
const step = ref(1)
const checkoutSteps = [
  { label: 'Adres', to: '/bilesen-vitrini/molekuller' },
  { label: 'Kargo', to: '/bilesen-vitrini/molekuller' },
  { label: 'Ödeme' },
]
const toasts = ref([
  { id: 1, type: 'success' as const, title: 'Sepete eklendi', message: 'Kırmızı Kış sepetinize eklendi.' },
  { id: 2, type: 'error' as const, title: 'Hata', message: 'Stokta yeterli ürün yok.' },
  { id: 3, type: 'info' as const, title: undefined, message: 'Kargo ücretsiz olmasına 120 TL kaldı.' },
  { id: 4, type: 'warning' as const, title: 'Dikkat', message: 'Oturumunuzun süresi dolmak üzere.' },
])
</script>

<template>
  <div class="showcase">
    <p class="showcase__intro">
      22 molekül. Atomları birleştirir, yalnızca prop/emit/v-model ile konuşur; store veya API çağırmaz.
    </p>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">FormField · SearchBar</AppHeading>
      <div class="showcase__grid">
        <FormField v-slot="{ id, describedBy, invalid }" label="E-posta" required :error="emailError" hint="Sipariş bilgileri bu adrese gönderilir.">
          <AppInput :id="id" v-model="email" type="email" :aria-describedby="describedBy" :invalid="invalid" placeholder="ornek@eposta.com" />
        </FormField>
        <FormField v-slot="{ id, describedBy, invalid }" label="Şifre" error="Şifre en az 8 karakter olmalı.">
          <AppInput :id="id" type="password" model-value="1234" :aria-describedby="describedBy" :invalid="invalid" />
        </FormField>
      </div>
      <SearchBar v-model="query" :suggestions="suggestions" @submit="submitted = $event" />
      <p class="showcase__state">"ki" yazın; ok tuşları ve Enter çalışır. Gönderilen: "{{ submitted }}"</p>
    </section>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">TabSwitcher</AppHeading>
      <TabSwitcher
        v-model="homeTab"
        :tabs="[
          { key: 'popular', label: 'İlgi Görenler' },
          { key: 'new', label: 'Yeni Çıkanlar' },
          { key: 'edu', label: 'Eğitim Kitapları' },
        ]"
        label="Vitrin sekmeleri"
      />
      <div class="showcase__narrow">
        <TabSwitcher
          v-model="authTab"
          variant="underline"
          :tabs="[
            { key: 'login', label: 'Üye Girişi' },
            { key: 'register', label: 'Üye Kayıt' },
          ]"
          label="Giriş veya kayıt"
        />
      </div>
      <TabSwitcher
        v-model="campaignTab"
        variant="card"
        :tabs="[
          { key: 'all', label: 'Tüm Kampanyalar', icon: 'gift' },
          { key: 'books', label: 'Kitap', icon: 'book' },
          { key: 'stationery', label: 'Kırtasiye', icon: 'edit' },
          { key: 'stores', label: 'Mağaza', icon: 'store' },
        ]"
        label="Kampanya türleri"
      />
      <p class="showcase__state">Seçili: {{ homeTab }} · {{ authTab }} · {{ campaignTab }} (sekmede ← → tuşları çalışır)</p>
    </section>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">ProductPrice · DiscountBox · QuantitySelector</AppHeading>
      <div class="showcase__row showcase__row--top">
        <div class="showcase__card"><ProductPrice :price="371.94" :list-price="619.9" :discount-rate="40" /></div>
        <div class="showcase__card"><ProductPrice :price="209.9" :list-price="209.9" :discount-rate="0" /></div>
        <ProductPrice :price="371.94" :list-price="619.9" :discount-rate="40" layout="detail" />
        <DiscountBox :price="371.94" :list-price="619.9" :discount-rate="40" :points="37" />
        <ProductPrice :price="371.94" :list-price="619.9" :discount-rate="40" layout="inline" />
      </div>
      <div class="showcase__row">
        <QuantitySelector v-model="qty" :max="5" label="Örnek ürün adedi" />
        <QuantitySelector v-model="qty" :max="5" size="sm" />
        <span class="showcase__state">adet: {{ qty }} (en fazla 5)</span>
      </div>
    </section>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">CartLineItem</AppHeading>
      <div class="showcase__grid">
        <div>
          <CartLineItem
            v-if="!removed"
            :item="cartItem"
            @update:quantity="cartItem.quantity = $event"
            @remove="removed = true"
          />
          <AppButton v-else variant="ghost" size="sm" @click="removed = false">Geri al</AppButton>
        </div>
        <div class="showcase__drawer">
          <CartLineItem :item="cartItem" compact @update:quantity="cartItem.quantity = $event" />
          <CartLineItem :item="cartItem" compact readonly />
        </div>
      </div>
    </section>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">Breadcrumb · SortSelect · PaginationNav</AppHeading>
      <Breadcrumb :items="[{ label: 'Edebiyat', to: '/kategori/edebiyat' }, { label: 'Roman', to: '/kategori/roman' }, { label: 'Kırmızı Kış' }]" />
      <div class="showcase__row">
        <SortSelect v-model="sort" />
        <span class="showcase__state">sort={{ sort }}</span>
      </div>
      <PaginationNav v-model:page="page" :total-pages="12" />
      <p class="showcase__state">Düğme modu, sayfa: {{ page }}. Bağlantı modu (SSR/SEO): ↓</p>
      <PaginationNav :page="2" :total-pages="5" :link-for="(p) => ({ query: { page: p } })" />
    </section>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">FilterGroup · PriceRangeFilter · CategoryTile</AppHeading>
      <div class="showcase__row showcase__row--top">
        <div class="showcase__sidebar">
          <FilterGroup v-model="selectedPublishers" title="Yayınevi" :options="publisherOptions" :visible-count="5" />
          <FilterGroup :model-value="[]" title="Yazar" :options="publisherOptions.slice(0, 3)" :open="false" />
          <div class="showcase__price">
            <strong>Fiyat</strong>
            <PriceRangeFilter :bounds="{ min: 45, max: 890 }" @apply="priceRange = $event" />
          </div>
          <p class="showcase__state">Seçili: {{ selectedPublishers.join(', ') || '—' }} · Fiyat: {{ priceRange }}</p>
        </div>
        <div class="showcase__tiles">
          <CategoryTile :category="{ slug: 'edebiyat', name: 'Edebiyat', image: '/images/categories/edebiyat.svg', productCount: 28 }" />
          <CategoryTile :category="{ slug: 'cocuk', name: 'Çocuk', image: '/images/categories/cocuk.svg', productCount: 15 }" />
          <CategoryTile compact :category="{ slug: 'roman', name: 'Roman', image: '', productCount: 12 }" />
        </div>
      </div>
    </section>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">SpecTable · RatingSummary · ReviewItem</AppHeading>
      <SpecTable title="Ürün Özellikleri" :rows="specs" />
      <RatingSummary :average="4.3" :count="18" :distribution="{ 5: 10, 4: 5, 3: 2, 2: 1, 1: 0 }" />
      <ReviewItem :review="review" :likes="votes.likes" :dislikes="votes.dislikes" :my-vote="vote" @vote="onVote" />
    </section>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">AddressCard · StepIndicator</AppHeading>
      <div class="showcase__grid">
        <AddressCard
          v-for="a in addresses"
          :key="a.id"
          :address="a"
          selectable
          name="demo-address"
          :selected="selectedAddress === a.id"
          @select="selectedAddress = $event"
        />
      </div>
      <AddressCard
        :address="addresses[1]!"
        editable
        @edit="lastAction = `düzenle: ${$event}`"
        @remove="lastAction = `sil: ${$event}`"
        @set-default="lastAction = `varsayılan: ${$event}`"
      />
      <p class="showcase__state">Seçili adres: {{ selectedAddress }} · Son işlem: {{ lastAction || '—' }}</p>
      <StepIndicator :steps="checkoutSteps" :current="step" />
      <div class="showcase__row">
        <AppButton size="sm" variant="outline" :disabled="step === 0" @click="step--">Geri</AppButton>
        <AppButton size="sm" :disabled="step === 2" @click="step++">İleri</AppButton>
      </div>
    </section>

    <section class="showcase__section">
      <AppHeading :level="2" size="md">ToastItem · EmptyState</AppHeading>
      <div class="showcase__toasts">
        <ToastItem
          v-for="t in toasts"
          :key="t.id"
          :type="t.type"
          :title="t.title"
          :message="t.message"
          @close="toasts = toasts.filter((x) => x.id !== t.id)"
        />
      </div>
      <EmptyState
        icon="cart"
        title="Sepetiniz boş"
        description="Sepetinizde ürün bulunmuyor. Hemen alışverişe başlayın."
        action-label="Alışverişe başla"
        action-to="/"
      />
    </section>
  </div>
</template>

<style scoped lang="scss">
.showcase {
  padding-bottom: var(--space-10);

  &__intro {
    margin: var(--space-4) 0 var(--space-6);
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
    gap: var(--space-4);

    &--top {
      align-items: flex-start;
    }
  }

  &__grid {
    display: grid;
    gap: var(--space-4);
    @include tablet {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  &__narrow {
    max-width: 420px;
  }

  &__card {
    width: 200px;
    padding: var(--space-4);
    border-radius: var(--radius-card);
    box-shadow: var(--shadow-card);
  }

  &__drawer {
    max-width: var(--drawer-width);
    padding: 0 var(--space-4);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
  }

  &__sidebar {
    width: 100%;
    @include tablet {
      width: 260px;
    }
  }

  &__price {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    padding: var(--space-3) 0;
  }

  &__tiles {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: var(--space-3);
    flex: 1;
    min-width: 260px;
    align-self: flex-start;
  }

  &__toasts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
  }

  &__state {
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
  }
}
</style>
