# BKM Kitap Ön Yüz Klonu: Proje Planı (Taslak)

> Kaynak: `proje_gereksinimleri.pdf` (Web Programlama Dönem Projesi)
> Yığın: Nuxt 3 · Vue 3 (`<script setup lang="ts">`) · TypeScript strict · Pinia · Express (yerel JSON) · Firebase Auth + Firestore · Atomic Design

---

## 0. Başlamadan önce netleştirilecekler

| Konu | Durum / Not |
|---|---|
| Hedef site onayı (bkmkitap.com) | ✅ Onaylandı |
| Teslim tarihi | **Cuma 25 Aralık 2026** (23 Aralık'tan uzatıldı) (bkz. Bölüm 7, sıkıştırılmış takvim) |
| Bireysel / grup | Bireysel |
| Video süresi | PDF **3–5 dk** diyor, sen **7,5 dk** dedin. Hoca son sözü söyler; plan 7,5 dk'ya göre yazıldı, 5 dk'lık kısaltma da var |
| Nuxt sürümü | PDF **Nuxt 3** istiyor. Güncel sürüm Nuxt 4; gereksinime uymak için Nuxt 3 kullanılacak (hoca izin verirse 4'e geçmek kolay) |
| Firebase hesabı | Firebase projesini **sen** oluşturacaksın; anahtarlar yalnızca `.env` dosyasına girecek, bana verilmeyecek |
| GitHub deposu | Sen oluşturacaksın; hocaya erişim verilecek |

**Telif kuralı:** BKM logosu, ürün fotoğrafları, metinleri kopyalanmaz. Logo yerine kendi metin logomuz, ürünlerde yer tutucu kapak görselleri, yapay zekayla üretilmiş örnek kitap verileri kullanılır. bkmkitap.com'a otomatik istek (scraping) atılmaz; tasarım referansı için sitenin ekran görüntülerini sen alırsın.

---

## 1. BKM Kitap → Gereksinim eşlemesi

| PDF kavramı | BKM Kitap karşılığı |
|---|---|
| Ürün | Kitap, kırtasiye, hobi, oyuncak ürünleri |
| Kategori | Edebiyat, Çocuk, Tarih, Kırtasiye, Hobi-Oyuncak... (en az 10) |
| Marka / mağaza | **Yayınevi** sayfası (+ ek olarak **Yazar** sayfası) |
| Kampanya | "Kampanyalar", indirimli seriler, "Çok Satanlar", "Yeni Çıkanlar" |
| Varyant | Kitapta ciltli/karton kapak, kırtasiyede renk seçimi |

---

## 2. Sayfa envanteri ve render modları (`routeRules`)

Hedef: ≥15 sayfa → plan **~32 sayfa**. Dağılım: SSR ≥6, SSG ≥4, CSR ≥2 (fazlasıyla karşılanıyor).

| # | Rota | Dosya | Layout | Render | Not |
|---|---|---|---|---|---|
| 1 | `/` | `pages/index.vue` | default | SSR | Banner, vitrin sliderları |
| 2 | `/kategori/:slug` | `pages/kategori/[slug].vue` | default | SSR | Filtre, sıralama, sayfalama · dinamik |
| 3 | `/arama?q=` | `pages/arama.vue` | default | SSR | |
| 4 | `/urun/:slug` | `pages/urun/[slug].vue` | default | SSR | Galeri, varyant, yorumlar, benzer ürünler · dinamik |
| 5 | `/yayinevi/:slug` | `pages/yayinevi/[slug].vue` | default | SSR | Marka/mağaza · dinamik |
| 6 | `/yazar/:slug` | `pages/yazar/[slug].vue` | default | SSR | dinamik |
| 7 | `/kampanyalar` | `pages/kampanyalar/index.vue` | default | SSR | |
| 8 | `/kampanyalar/:slug` | `pages/kampanyalar/[slug].vue` | default | SSR | dinamik |
| 9 | `/sepet` | `pages/sepet.vue` | default | CSR | |
| 10 | `/odeme` (üst) | `pages/odeme.vue` | checkout | CSR | `<NuxtPage>` · iç içe |
| 11 | `/odeme/adres` | `pages/odeme/adres.vue` | checkout | CSR | Adım 1 |
| 12 | `/odeme/kargo` | `pages/odeme/kargo.vue` | checkout | CSR | Adım 2 |
| 13 | `/odeme/odeme` | `pages/odeme/odeme.vue` | checkout | CSR | Adım 3 (simüle) |
| 14 | `/siparis-onay/:id` | `pages/siparis-onay/[id].vue` | checkout | CSR | |
| 15 | `/giris` | `pages/giris.vue` | auth | CSR | |
| 16 | `/uye-ol` | `pages/uye-ol.vue` | auth | CSR | |
| 17 | `/sifremi-unuttum` | `pages/sifremi-unuttum.vue` | auth | CSR | |
| 18 | `/hesabim` (üst) | `pages/hesabim.vue` | account | CSR | `<NuxtPage>` · iç içe |
| 19 | `/hesabim` | `pages/hesabim/index.vue` | account | CSR | Profilim |
| 20 | `/hesabim/siparislerim` | `pages/hesabim/siparislerim/index.vue` | account | CSR | |
| 21 | `/hesabim/siparislerim/:id` | `pages/hesabim/siparislerim/[id].vue` | account | CSR | dinamik + iç içe |
| 22 | `/hesabim/adreslerim` | `pages/hesabim/adreslerim.vue` | account | CSR | |
| 23 | `/hesabim/favorilerim` | `pages/hesabim/favorilerim.vue` | account | CSR | |
| 24 | `/hesabim/yorumlarim` | `pages/hesabim/yorumlarim.vue` | account | CSR | |
| 25 | `/hakkimizda` | `pages/hakkimizda.vue` | default | SSG | |
| 26 | `/yardim` | `pages/yardim.vue` | default | SSG | SSS |
| 27 | `/iletisim` | `pages/iletisim.vue` | default | SSG | İletişim formu (doğrulamalı) |
| 28 | `/gizlilik-politikasi` | `pages/gizlilik-politikasi.vue` | default | SSG | |
| 29 | `/iade-degisim` | `pages/iade-degisim.vue` | default | SSG | |
| 30 | `/kullanim-kosullari` | `pages/kullanim-kosullari.vue` | default | SSG | |
| 31 | 404 | `pages/[...slug].vue` | default | SSR | Catch-all |
| 32 | Genel hata | `error.vue` (kök) | – | – | Nuxt hata sayfası |
| 33 | `/cok-satanlar` | `pages/cok-satanlar.vue` | default | SSR | Site incelemesinden eklendi |
| 34 | `/kategoriler` | `pages/kategoriler.vue` | default | SSR | "Tüm Kategoriler" |
| 35 | `/yayinevleri` | `pages/yayinevleri.vue` | default | SSR | "Yayınevi Listesi" |
| 36 | `/yazarlar` | `pages/yazarlar.vue` | default | SSR | "Yazar Listesi" |
| 37 | `/magazalarimiz` | `pages/magazalarimiz.vue` | default | SSG | Footer bağlantısı |

> Görsel ayrıntılar ve ek bileşenler: [TASARIM_NOTLARI.md](TASARIM_NOTLARI.md)

**Layout'lar (≥4):** `default` (header+footer), `auth` (sade), `checkout` (adım göstergeli), `account` (yan menülü), `+ blank` (gerekirse).

### Modal / çekmeceler
Mini sepet çekmecesi · Mobil menü · Mobil filtre paneli · Adres ekle/düzenle modalı · Giriş modalı · Hızlı ürün önizleme · Toast bildirimleri. Hepsi `ui` store'u ile açılıp kapanır.

---

## 3. Bileşen kütüphanesi (Atomic Design)

**Kural:** bağımlılık yalnızca yukarı doğru. Atom → store/API yok. Molecule → yalnızca prop/emit. Organism → store/composable kullanabilir. Template = `layouts/`. Page = veri çeker, organism'leri birleştirir.

### Atoms (hedef 15, plan 18)
`AppButton, AppInput, AppTextarea, AppSelect, AppCheckbox, AppRadio, AppIcon, AppBadge, AppTag, AppRating, AppPrice, AppSpinner, AppSkeleton, AppImage, AppLink, AppLogo, AppDivider, AppHeading`

### Molecules (hedef 12, plan 16)
`SearchBar, ProductPrice (eski/yeni fiyat + indirim %), QuantitySelector, FormField, Breadcrumb, CartItem, Pagination, SortSelect, FilterGroup, RatingSummary, AddressCard, ToastItem, StepIndicator, CategoryTile, ReviewItem, EmptyState`

### Organisms (hedef 8, plan 23)
✅ Adım 6 (19): `AppHeader, MegaMenu, MobileMenu, MobileTabBar, AppFooter, ScrollToTopButton, ToastContainer, MiniCartDrawer, HeroCarousel, ProductCard, ProductGrid, ProductCarousel, PublisherLogoSlider, AdvantagesStrip, FilterSidebar, ProductGallery, ReviewList, StickyAddToCartBar, AccountSidebar`
✅ Adım 8 (+3): `HomeShowcaseTabs, CampaignCarousel, CategoryShowcase` · molekül `CampaignCard` · Adım 9 (+1): `ProductListing` · Adım 10 (+3): `ProductBuyBox, ProductReviews, DirectoryBrowser` · molekül `EntityHeader, DirectoryTile` · Adım 11 (+4): `InfoPage, FaqList, ContactForm, ErrorPanel` · molekül `AccordionItem, StoreCard` · Adım 12 (+3): `LoginForm, RegisterForm, PasswordResetForm` · molekül `AuthTabs, FormAlert` · Adım 13 (+1): `CartSummary` · molekül `FreeShippingBar` · Adım 14 (+3): `CheckoutSummary, AddressForm, PaymentForm` · molekül `OptionCard, OrderTotals`
Kullanıldıkları adımda: `LoginModal, QuickViewModal, AddressFormModal` (16)

Adım 6'da eklenen moleküller: `SideDrawer, CarouselTrack` (toplam 22) · Adım 17: `ProductCardSkeleton`

---

## 4. Durum ve mantık katmanı

| Tür | Hedef | Plan |
|---|---|---|
| Pinia store | 5 | ✅ `auth, cart, favorites, catalog, ui, checkout` (6) |
| Composable | 6 | ✅ Adım 7 (9): `useApi, useProducts, useDebounce, useSearchSuggestions, useFormValidation, useToast, useBreakpoint, useCart, useFavorites` · Adım 9: `useListingQuery` · ✅ Adım 12: `useAuth, useFirestore` · ✅ Adım 14: `useAddresses, useOrders` |
| Middleware | 3 | ✅ `auth` (giriş şart), `guest` (girişliyse yönlendir), `cart-not-empty`, `checkout-step` (adım atlama engeli) |
| Dinamik / iç içe rota | 4 | ürün, kategori, yayınevi, yazar, kampanya, sipariş detay, `/hesabim/*`, `/odeme/*` |
| TS tip/arayüz | 12 | `Product, ProductVariant, Category, Publisher, Author, Campaign, Banner, CartItem, Cart, Favorite, Address, Order, OrderStatus, Review, User, ApiResponse<T>, PaginatedResponse<T>, ProductFilters` |
| Form doğrulama | 4 | Giriş, Kayıt, Adres, Ödeme (+ İletişim, Şifre sıfırlama) |

---

## 5. Veri katmanı

### Express API (`server-api/`, port 3001, json-server YOK)
Veri: `server-api/data/*.json` → **122 ürün, 38 kategori (12 ana), 10 yayınevi, 24 yazar, 260 yorum, 6 kampanya, 5 banner** (✅ Adım 3). Tümü kurmaca; `npm run data:generate` ile sabit tohumla yeniden üretilir, SVG yer tutucu görseller `public/images/` altına yazılır.

| # | Uç | Not |
|---|---|---|
| 1 | `GET /api/products` | **filtre** (category, publisher, author, type, minPrice, maxPrice, inStock, q), **sort** (8 seçenek), **page/limit** + `facets` |
| 2 | `GET /api/products/:slug` | |
| 3 | `GET /api/products/:slug/similar` | Benzer ürünler |
| 4 | `GET /api/products/:slug/reviews` | Örnek yorumlar, sort + sayfalama |
| 5 | `GET /api/categories` | Ağaç yapısı (mega menü), `?flat=true` |
| 6 | `GET /api/categories/:slug` | breadcrumb + alt kategoriler |
| 7 | `GET /api/publishers` | `?letter`, `?q`, `?sort=name\|popular` |
| 8 | `GET /api/publishers/:slug` | |
| 9 | `GET /api/authors` | `?letter`, `?q`, `?sort` |
| 10 | `GET /api/authors/:slug` | |
| 11 | `GET /api/campaigns` | `?status=active\|ended\|all` |
| 12 | `GET /api/campaigns/:slug` | |
| 13 | `GET /api/campaigns/:slug/products` | Kampanya ürünleri (**filtre/sıralama/sayfalama**) |
| 14 | `GET /api/banners` | Ana sayfa slider |
| 15 | `GET /api/search?q=` | Sayfalamalı arama (en az 2 karakter) |
| 16 | `GET /api/search/suggestions?q=` | Arama önerileri (debounce ile) |
| 17 | `GET /api/home` | Vitrin bölümleri (çok satanlar, yeni çıkanlar, indirimdekiler) |
| 18 | `GET /api/health` | Sağlık kontrolü |
| 19 | `GET /api/publishers/:slug/products` | Yayınevi ürünleri (Adım 10) |
| 20 | `GET /api/authors/:slug/products` | Yazar ürünleri (Adım 10) |
| 21 | `POST /api/contact` | İletişim formu: sunucu doğrulaması, 201 + talep no; mesaj kaydedilmez (Adım 11) |

Doğrulama: `npm run api:test` (41 kontrol: sıralama, sayfalama, fiyat aralığı, 400/404 hata gövdeleri).

Tutarlı hata gövdesi `{ error: { code, message } }`, 400/404/500 kodları, CORS, tipli yanıtlar (tipler `types/` altında, API ile paylaşılır).

### Firebase
- **Auth:** e-posta/şifre (isteğe bağlı Google)
- **Firestore koleksiyonları (≥4):** `users, carts, favorites, addresses, orders, reviews`
- **Güvenlik kuralları:** kullanıcı yalnızca `request.auth.uid` ile eşleşen veriye erişir (`firestore.rules` repoda)
- Eklenti: `plugins/firebase.client.ts`; yapılandırma `runtimeConfig.public` ← `.env`
- En az 1 test kullanıcısı + örnek sipariş (seed)

---

## 6. Repo düzeni ve kurallar

```
├── components/atoms | molecules | organisms
├── layouts/  pages/  stores/  composables/  middleware/  types/  utils/
├── plugins/firebase.client.ts
├── server-api/ (Express + data/*.json)
├── assets/css (tasarım tokenları: renkler, font, boşluk)
├── public/images (yer tutucu görseller)
├── nuxt.config.ts  firestore.rules  .env.example
├── AGENTS.md  AI-LOG.md  README.md  RAPOR.md
```

- **Stil:** BKM'ye birebir benzerlik için kendi CSS'imiz (SCSS veya Tailwind; Adım 1'de karar). Tasarım tokenları ekran görüntülerinden çıkarılacak.
- **Responsive kırılımlar:** mobil < 768, tablet 768–1199, masaüstü ≥ 1200.
- **Git:** ≥50 anlamlı commit → her adım birkaç küçük commit (`feat:`, `fix:`, `chore:`, `docs:`).
- **AI-LOG.md:** her adım sonunda en az 1 kayıt (≥10 kayıt hedefi kolayca aşılır). Özellikle *yapay zekanın hata yaptığı ve senin düzelttiğin* yerler kaydedilmeli (savunma + rapor için altın değerinde).
- **Her adım sonunda:** kodu çalıştır → kontrol et → anlamadığın yeri sor → commit.

---

## 7. Adım adım yol haritası

### Takvim (4,5 gün)

| Gün | Adımlar | Hedef |
|---|---|---|
| Cmt 19 Ara | 1–5 | İskelet, tasarım tokenları, API + veri, atom/molecule |
| Paz 20 Ara | 6–11 | Organism, layout, tüm alışveriş + statik sayfalar |
| Pzt 21 Ara | 12–16 | Firebase, sepet, ödeme, hesabım, modallar |
| Sal 22 Ara | 17–19 | Cila, build/generate, README, rapor, (zaman kalırsa bonus) |
| Çar 23 Ara (sabah) | 20 | Video çekimi + teslim |

> Öncelik: önce zorunlu sayılar, bonuslar en son. Günde ~12–15 commit → 50+ commit.

| Adım | İş | Çıktı | Senin rolün |
|---|---|---|---|
| **1** | Kurulum: git, Nuxt 3, TS strict, Pinia, ESLint, klasörler, `AGENTS.md`, `AI-LOG.md`, `.env.example`, `npm run dev` + `npm run api` | Çalışan boş iskelet | GitHub deposu oluştur |
| **2** | Tasarım envanteri: BKM sayfalarının ekran görüntüleri (masaüstü+mobil), renk/font/boşluk tokenları | `assets/css` tokenları, sayfa envanteri onayı | Ekran görüntülerini al |
| **3** | `types/` + Express API + örnek veriler (100+ ürün) | 15 uç çalışıyor | Uçları tarayıcıda dene |
| **4** | Atoms | 18 atom (+ basit demo sayfası) | |
| **5** | Molecules | 16 molecule | |
| **6** | Organisms (Header, Footer, MegaMenu, ProductCard...) + 4 layout | Site iskeleti görünür | |
| **7** | Store'lar (catalog, ui) + composable'lar (useApi, useProducts, useDebounce, useToast) | | |
| **8** | Ana sayfa (SSR) | ✅ | Karşılaştır |
| **9** | Kategori + arama + filtre paneli (SSR) | ✅ | |
| **10** | Ürün detay, yayınevi, yazar, kampanya (SSR) + SEO meta | ✅ | |
| **11** | Statik sayfalar (SSG) + 404 + error.vue | ✅ | |
| **12** | Firebase kurulumu + auth store + giriş/kayıt/şifre sıfırlama + middleware | ✅ Giriş çalışıyor | Firebase projesini oluştur, `.env` doldur, `firestore.rules`'u konsola yapıştır |
| **13** | Sepet + mini sepet + favoriler (Firestore senkronu) | ✅ | |
| **14** | Ödeme akışı (adres → kargo → ödeme → onay) | ✅ Sipariş Firestore'a yazılıyor | |
| **15** | Hesabım alanı (profil, siparişler, adresler, favoriler, yorumlar) + yorum yazma | ✅ | Güncel `firestore.rules`'u konsola yapıştır |
| **16** | Modallar: giriş, hızlı önizleme, adres; toast; mobil menü | ✅ | |
| **17** | Cila: responsive, skeleton/hata/boş durumlar, hidrasyon & konsol temizliği, `nuxt build` + `nuxt generate` | Kontrol listesi yeşil | |
| **18** | Bonus: Vitest testleri, Lighthouse ≥80, erişilebilirlik, karanlık tema | +puan · **yapılmayacak** (20.12.2026 kararı) | |
| **19** | README, RAPOR.md, son AI-LOG kayıtları, temiz kurulum testi (`npm install` sıfırdan) | ✅ README, rapor, kurulum testi (Adım 18'den önce yapıldı) | |
| **20** | Video çekimi + savunma provası | Video | Kayıt |

> Not: Bonus listesindeki "canlı yayın (deploy)" ile telif notundaki "yayımlanmaz" çelişiyor; deploy yapılacaksa hocaya sorulmalı.

---

## 8. Video sunum planı (7,5 dk)

| Süre | Bölüm | İçerik |
|---|---|---|
| 0:00–0:30 | Giriş | Ad, seçilen site ve neden, kullanılan yığın (tek slayt) |
| 0:30–1:30 | Yan yana karşılaştırma | bkmkitap.com ↔ klon: ana sayfa, kategori, ürün detay; mobil görünüm |
| 1:30–3:30 | **Ana akış (canlı)** | Arama (öneriler) → ürün → sepete ekle (mini sepet) → giriş modalı → ödeme 3 adım → sipariş onayı → Siparişlerim |
| 3:30–4:15 | Diğer pencereler | Favoriler, adres modalı, hızlı önizleme, mobil menü/filtre, 404 |
| 4:15–5:45 | Mimari | Atomic klasörleri (1 atom → molecule → organism örneği), Pinia store, middleware, `routeRules` + "kaynağı görüntüle" ile SSR vs CSR farkı, Express uç + Firestore kuralı |
| 5:45–6:45 | Yapay zeka kullanımı | AGENTS.md, AI-LOG'dan 2 somut örnek: AI'nın yaptığı hata ve senin düzeltmen |
| 6:45–7:30 | Kapanış | Gereksinim sayıları tablosu, bilinen eksikler, bonuslar |

**5 dk'lık kısaltma:** karşılaştırma 0:45, ana akış 1:45, diğer pencereler 0:30, mimari 1:15, AI 0:30, kapanış 0:15.

**Çekim ipuçları:** önceden test kullanıcısıyla giriş yapılmış ve sepeti boş bir tarayıcı profili hazırla; OBS ile 1080p kaydet; akışı 2–3 kez prova et; ses metnini önceden yaz.

---

## 9. Teslim öncesi kontrol listesi (PDF Ek'i)

- [x] Hedef site onaylandı
- [x] ≥15 sayfa + hedef sitenin tüm sayfaları
- [x] ≥4 layout
- [x] ≥15 atom, ≥12 molecule, ≥8 organism; bağımlılık yönü doğru
- [x] ≥5 store, ≥6 composable
- [x] ≥3 middleware, ≥4 dinamik/iç içe rota
- [x] routeRules: SSR 6 · SSG 4 · CSR 2
- [x] `nuxt build` + `nuxt generate` hatasız, hidrasyon hatası yok
- [x] TS strict, açık `any` yok
- [x] Express ≥12 uç, filtre/sıralama/sayfalama
- [x] Firebase Auth + ≥4 koleksiyon + güvenlik kuralları
- [ ] Modal/çekmeceler çalışıyor
- [x] Mobil/tablet/masaüstü kontrol edildi
- [x] Gizli anahtar repoda yok, `.env.example` var
- [x] AGENTS.md + AI-LOG.md (≥10 kayıt)
- [ ] README ✅ + kısa rapor ✅ (2 sayfa) + video
- [x] ≥50 anlamlı commit
- [ ] Her bölümü açıklayabiliyorum
