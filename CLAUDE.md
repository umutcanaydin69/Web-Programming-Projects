# CLAUDE.md

bkmkitap.com'un eğitim amaçlı ön yüz klonu (Web Programlama dönem projesi). Bireysel, teslim **23.12.2026**.
Bağlayıcı kurallar: [AGENTS.md](AGENTS.md) · Plan: [PROJE_PLANI.md](PROJE_PLANI.md) · Tasarım: [TASARIM_NOTLARI.md](TASARIM_NOTLARI.md) · Kayıt: [AI-LOG.md](AI-LOG.md)

## Teknolojiler
- **Nuxt 3.21** (Nuxt 4 YOK), Vue 3.5 `<script setup lang="ts">`, TypeScript strict (`any` yasak)
- **Pinia** (`@pinia/nuxt` 0.11, setup store), **SCSS** + `assets/css/_tokens.scss` (UI kütüphanesi yok), Poppins (`@fontsource`)
- **Express 5** yerel API (`server-api/`, :3001, json-server yasak), **Firebase** Auth + Firestore (Adım 12)

## Komutlar
`npm run dev` (:3000) · `npm run api` (:3001) · `npm run typecheck` · `npm run api:test` · `npm run data:generate`

## Mimari kararlar
- **Atomic Design:** `components/atoms` (App önekli, store/API yok) → `molecules` (yalnızca prop/emit/v-model) → `organisms` (store/composable kullanabilir). Auto-import, `pathPrefix: false`.
- **Render modları** yalnızca `nuxt.config.ts` `routeRules`'ta: SSR katalog sayfaları, SSG bilgi sayfaları, CSR sepet/ödeme/hesap/giriş.
- **Tipler** tek yerde: `types/` (front-end ve Express ortak), `import type { … } from '~/types'`.
- **API:** `plugins/api.ts` → `$api`; SSR veri için `useApi` / `useProducts`. Yanıtlar `{ data }`, `{ data, meta }`, hata `{ error: { code, message } }`.
- **Store'lar:** `ui, cart, favorites, catalog, auth, checkout`. Store yalnızca veri tutar; bildirim/mini sepet kararı `useCart`, `useFavorites` composable'larında.
- **Kalıcılık:** sepet/favori `localStorage`, ödeme taslağı `sessionStorage`. Geri yükleme `plugins/persisted-state.client.ts`'te **hidrasyon bittikten sonra** (`app:suspense:resolve`). Kart bilgisi hiçbir yere yazılmaz.
- **Middleware:** `auth`, `guest` (redirect yalnızca site içi yol), `cart-not-empty`, `checkout-step`. `auth.waitUntilReady()` Firebase ilk kontrolünü bekler.
- **Formlar:** `useFormValidation` + `utils/validators.ts` (`rules.required()`, `rules.email()` …).
- **Görünen ad:** "BKM Kitap Klon" (logo kendi çizimimiz). `kitapklon:*` depolama anahtarları bilerek değiştirilmedi.
- **Telif:** BKM logosu/görseli/metni yok; veriler kurmaca, görseller üretilmiş SVG.

## Çalışma şekli
- Adım adım ilerle; her adım kullanıcı onayıyla başlar. **Push'tan önce sor.**
- Her parça sonrası typecheck + tarayıcıda kontrol (hidrasyon uyarısı olmamalı), küçük Türkçe conventional commit'ler, adım sonunda AI-LOG kaydı.
- Dosyaları PowerShell `Get-Content`/`Set-Content` ile düzenleme (Türkçe karakterleri bozar); UTF-8, LF.
- Gizli anahtar yok: Firebase değerlerini kullanıcı `.env`'e yazar.

## Durum (19.12.2026)
Adım 1–11 tamam, 92 commit (ad değişikliği henüz push edilmedi). 18 atom, 27 molekül, 30 organizma, 4 layout, 6 store, 10 composable, 4 middleware, 21 API ucu.
SSR hazır: ana sayfa, `/kategori/:slug`, `/arama`, `/cok-satanlar`, `/kategoriler`, `/urun/:slug` (JSON-LD), `/yayinevi/:slug`, `/yazar/:slug`, `/yayinevleri`, `/yazarlar`, `/kampanyalar`, `/kampanyalar/:slug`. Listeleme: `useListingQuery` + `ProductListing` (`path` ile `/publishers|authors|campaigns/:slug/products`).
SSG hazır: 7 bilgi sayfası, ortak iskelet `InfoPage` (`sections` veya slot); `ContactForm` → `POST /api/contact`. Derlemede kategori menüsü için **API açık olmalı**. 404: tanımsız adres `pages/[...slug].vue`, `createError` → `error.vue`; ikisi de `ErrorPanel` kullanır.
`/giris`, `/sepet`, `/odeme/*`, `/hesabim` yalnızca iskelet; `/uye-ol`, `/sifremi-unuttum`, `/hesabim/*` alt sayfaları henüz yok (404).

## Sıradaki adım
**Adım 12: Firebase** kurulumu (`plugins/firebase.client.ts`), auth store bağlantısı, giriş / kayıt / şifre sıfırlama sayfaları, `firestore.rules`. Firebase projesi hazır: `.env` dolu, e-posta/şifre girişi açık, Firestore üretim modunda (kurallar kapalı; `firestore.rules` yazılınca kullanıcı konsola yapıştıracak).
Sonra: 13 sepet/favoriler · 14 ödeme · 15 hesabım · 16 modallar · 17 build/generate · 18 bonus · 19 README/rapor · 20 video.
