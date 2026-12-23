# CLAUDE.md

bkmkitap.com'un eğitim amaçlı ön yüz klonu (Web Programlama dönem projesi). Bireysel, teslim **25.12.2026**.
Bağlayıcı kurallar: [AGENTS.md](AGENTS.md) · Plan: [PROJE_PLANI.md](PROJE_PLANI.md) · Tasarım: [TASARIM_NOTLARI.md](TASARIM_NOTLARI.md) · Kayıt: [AI-LOG.md](AI-LOG.md)

## Teknolojiler
- **Nuxt 3.21** (Nuxt 4 YOK), Vue 3.5 `<script setup lang="ts">`, TypeScript strict (`any` yasak)
- **Pinia** (`@pinia/nuxt` 0.11, setup store), **SCSS** + `assets/css/_tokens.scss` (UI kütüphanesi yok), Poppins (`@fontsource`)
- **Express 5** yerel API (`server-api/`, :3001, json-server yasak), **Firebase 13** Auth + Firestore

## Komutlar
`npm run dev` (:3000) · `npm run api` (:3001) · `npm run typecheck` · `npm run api:test` · `npm run data:generate` · `npm run dev:emulator` (yerel Firebase emülatörü, `emulator.env`) · `npm run seed:emulator` / `npm run seed` (test kullanıcısı + adres + sipariş)

## Mimari kararlar
- **Atomic Design:** `components/atoms` (App önekli, store/API yok) → `molecules` (yalnızca prop/emit/v-model) → `organisms` (store/composable kullanabilir). Auto-import, `pathPrefix: false`.
- **Render modları** yalnızca `nuxt.config.ts` `routeRules`'ta: SSR katalog sayfaları, SSG bilgi sayfaları, CSR sepet/ödeme/hesap/giriş.
- **Tipler** tek yerde: `types/` (front-end ve Express ortak), `import type { … } from '~/types'`.
- **API:** `plugins/api.ts` → `$api`; SSR veri için `useApi` / `useProducts`. Yanıtlar `{ data }`, `{ data, meta }`, hata `{ error: { code, message } }`.
- **Store'lar:** `ui, cart, favorites, catalog, auth, checkout`. Store yalnızca veri tutar; bildirim/mini sepet kararı `useCart`, `useFavorites` composable'larında.
- **Kalıcılık:** sepet/favori `localStorage`, ödeme taslağı `sessionStorage`. Geri yükleme `plugins/persisted-state.client.ts`'te **hidrasyon bittikten sonra** (`app:suspense:resolve`). Girişlide sepet/favori ayrıca Firestore'a eşitlenir: `plugins/user-data-sync.client.ts` + `utils/cloud-sync.ts` (misafir girişinde birleştirme, çıkışta yerel temizlik). Kart bilgisi hiçbir yere yazılmaz.
- **Firebase:** SDK yalnızca `plugins/firebase.client.ts`'te, tembel yüklenir: `const { auth, sdk } = await $firebase.auth()` / `$firebase.firestore()`. Giriş/kayıt/çıkış `useAuth`, belge işlemleri `useFirestore`, hata metni `getFirebaseErrorMessage`. `carts|favorites|users/{uid}` tek belge; `addresses|orders|reviews` belgelerinde `userId` zorunlu. Gerçek projede test hesabı açma, emülatör kullan.
- **Middleware:** `auth`, `guest` (redirect yalnızca site içi yol), `cart-not-empty`, `checkout-step`. `auth.waitUntilReady()` Firebase ilk kontrolünü bekler.
- **Formlar:** `useFormValidation` + `utils/validators.ts` (`rules.required()`, `rules.email()` …).
- **Görünen ad:** "BKM Kitap Klon" (logo kendi çizimimiz). `kitapklon:*` depolama anahtarları bilerek değiştirilmedi.
- **Telif:** BKM logosu/görseli/metni yok; veriler kurmaca, görseller üretilmiş SVG, içlerinde CC0 fotoğraflar gömülü (`server-api/scripts/photos.ts` eşler, `photos/kaynaklar.json` kaynak listesi).

## Çalışma şekli
- Adım adım ilerle; her adım kullanıcı onayıyla başlar. **Push'tan önce sor.**
- Her parça sonrası typecheck + tarayıcıda kontrol (hidrasyon uyarısı olmamalı), küçük Türkçe conventional commit'ler, adım sonunda AI-LOG kaydı.
- Dosyaları PowerShell `Get-Content`/`Set-Content` ile düzenleme (Türkçe karakterleri bozar); UTF-8, LF.
- Gizli anahtar yok: Firebase değerlerini kullanıcı `.env`'e yazar.

## Durum (20.12.2026)
Adım 1–17 ve 19 tamam (son push: Adım 19). 18 atom, 37 molekül, 44 organizma, 4 layout, 6 store, 17 composable, 4 middleware, 21 API ucu.
SSR hazır: ana sayfa, `/kategori/:slug`, `/arama`, `/cok-satanlar`, `/kategoriler`, `/urun/:slug` (JSON-LD), `/yayinevi/:slug`, `/yazar/:slug`, `/yayinevleri`, `/yazarlar`, `/kampanyalar`, `/kampanyalar/:slug`. Listeleme: `useListingQuery` + `ProductListing` (`path` ile `/publishers|authors|campaigns/:slug/products`).
SSG hazır: 7 bilgi sayfası, ortak iskelet `InfoPage` (`sections` veya slot); `ContactForm` → `POST /api/contact`. Derlemede kategori menüsü için **API açık olmalı**. 404: tanımsız adres `pages/[...slug].vue`, `createError` → `error.vue`; ikisi de `ErrorPanel` kullanır.
Üyelik hazır: `/giris`, `/uye-ol`, `/sifremi-unuttum`; `firestore.rules` Adım 15'te değişti (yorum kuralları) ve gerçek projede yorum yazma çalışıyor.
Sepet hazır: `/sepet`, mini sepet, `/hesabim/favorilerim` (ürünler `GET /products?ids=` ile güncel çekilir).
Ödeme hazır: `/odeme/adres|kargo|odeme`, `/siparis-onay/:id`. Adres `useAddresses`, sipariş `useOrders`; ikisi de `useFirestore().writeNow` ile yazar (çevrimdışıyken sıraya almaz, hata verir).
Hesabım hazır: `/hesabim` (profil + şifre), `/hesabim/siparislerim` + `/:id` (iptal yalnızca `pending`), `/hesabim/adreslerim`, `/hesabim/yorumlarim`. Firestore'dan okuyan sayfalar `useLoad` kullanır; silme/iptal onayı `ConfirmButton`.
Yorumlar: kullanıcı yorumları Firestore `reviews`'ta, belge kimliği `{uid}_{productId}` (ürün başına tek yorum), ad `publicName` ile kısaltılır; ürün sayfasında `ProductReviews` bunları API'nin örnek yorumlarıyla birleştirir. `?yorum=yaz` formu açar.
Modallar hazır: `ModalDialog` (molekül) + `useDialog` (odak, Esc, kaydırma kilidi; `SideDrawer` ile ortak). Açma/kapama `ui` store'unda: `openLogin(redirect?)`, `openQuickView(product)`, `openAddressModal()`, `closeOverlays()`. `LoginModal` ve `QuickViewModal` `app.vue`'da, `AddressFormModal` kullanan sayfada. Sitede gezen misafir korumalı bağlantıya basınca `auth` middleware'i sayfada kalıp giriş modalını açar; doğrudan açılan adres `/giris`e gider.

Cila tamam: API hatasında her liste sayfası `EmptyState` + "Tekrar Dene" gösterir; kart iskeleti `ProductCardSkeleton`, geçişte `NuxtLoadingIndicator`. `nuxt generate` sorgulu (`?`) adresleri atlar (`nitro.prerender.ignore`, Windows `EPERM`). Build çıktısı taşınmaz: Nitro bağlantıları mutlak yolludur.

## Sıradaki adım
**Adım 20: Video.** Çekim planı ve konuşma metni: `VIDEO_PLANI.md`; akış emülatörde prova edildi, çekimi kullanıcı yapar.
Adım 18 (bonus) yapılmayacak, kullanıcı kararı (20.12.2026).
Adım 19 (README, `RAPOR.md`, temiz kurulum testi) 18'den önce yapıldı; sayılar veya eksikler değişirse README tablolarını güncelle.
SEO: sayfa `title, description, ogTitle, ogDescription` verir; ortak `og:*` etiketleri `app.vue`'da. Gerçek Firebase projesinde seed, sipariş ve yorum yazma/düzenleme kullanıcı tarafından denendi (20.12.2026).
