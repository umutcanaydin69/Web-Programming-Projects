# AGENTS.md: Yapay Zeka Ajanı Kuralları

Bu dosya, bu repoda çalışan kodlama ajanları (Claude Code vb.) için bağlayıcı kurallardır.

## Proje
bkmkitap.com'un **eğitim amaçlı** ön yüz klonu. Yayımlanmaz, ticari kullanılmaz.

## Teknoloji yığını
- **Nuxt 3** (Nuxt 4'e yükseltme YOK), Vue 3 Composition API, `<script setup lang="ts">`
- **TypeScript strict** (`noImplicitAny`, `noUncheckedIndexedAccess`)
- **Pinia** (`@pinia/nuxt`), setup-store sözdizimi
- **SCSS** + CSS değişkenleri (`assets/css/_tokens.scss`). UI kütüphanesi (Tailwind, Vuetify vb.) kullanılmaz
- **Express 5** yerel JSON API: `server-api/`, port 3001. `json-server` vb. hazır araçlar YASAK
- **Firebase** Auth + Firestore, yalnızca `plugins/firebase.client.ts` üzerinden

## Klasörler
| Klasör | İçerik |
|---|---|
| `components/atoms` | En küçük parçalar. Store, API, composable YOK |
| `components/molecules` | Atom birleşimleri. Yalnızca prop/emit. Store YOK |
| `components/organisms` | Bağımsız bölümler. Store/composable kullanabilir |
| `layouts/` | Template katmanı. Veri yok, yalnızca yerleşim + slot |
| `pages/` | Rotalar. Veriyi `useFetch`/`useAsyncData` ile çeker |
| `stores/` | Pinia store'ları (`useXxxStore`) |
| `composables/` | `useXxx` fonksiyonları |
| `middleware/` | Route middleware |
| `types/` | **Tüm** paylaşılan tipler (front-end + API ortak) |
| `utils/` | Saf yardımcı fonksiyonlar |
| `server-api/` | Express uygulaması + `data/*.json` |

## Atomic Design kuralları
- Bağımlılık yönü **yalnızca yukarı**: atom → molecule import edemez; molecule → organism import edemez.
- Bileşenler katman öneki olmadan auto-import edilir; isimler projede benzersiz olmalı.

## İsimlendirme
- Atomlar `App` önekli: `AppButton.vue`, `AppPrice.vue`
- Molecule/organism: PascalCase, açıklayıcı: `SearchBar.vue`, `MiniCartDrawer.vue`
- Rotalar ve URL'ler Türkçe, kebab-case: `/hesabim/siparislerim`, `/uye-ol`
- Kod tanımlayıcıları İngilizce, kullanıcıya görünen metinler Türkçe
- Store dosyaları: `stores/cart.ts` → `useCartStore`

## TypeScript kuralları
- Açık `any` YASAK. Bilinmeyen veri için `unknown` + daraltma kullan.
- Prop'lar `defineProps<Props>()`, emit'ler `defineEmits<{...}>()` ile tiplenir.
- API yanıtları `ApiResponse<T>` / `PaginatedResponse<T>` tipleriyle karşılanır.

## Render modları
`nuxt.config.ts` içindeki `routeRules` tek kaynaktır. SSR: katalog sayfaları; SSG (`prerender`): statik bilgi sayfaları; CSR (`ssr: false`): sepet, ödeme, hesap, giriş.
Herkese açık her sayfada `useSeoMeta` zorunlu.

## Yapılmaması gerekenler
- Options API, `any`, `// @ts-ignore`
- bkmkitap.com'dan logo, ürün görseli veya metin kopyalamak; siteye otomatik istek (scraping)
- Gizli anahtarları koda, repoya veya sohbete koymak: yalnızca `.env` (repoda yok) ve `.env.example` (boş değerler)
- Molecule veya atom içinde store/API çağrısı
- Hazır şablon/tema kodu kopyalamak
- Test edilmemiş kodu commit etmek; tek dev commit

## Çalışma şekli
1. Büyük özelliklerde önce plan, sonra kod.
2. Her parça sonrası `npm run typecheck` + tarayıcıda kontrol.
3. Küçük, anlamlı commit'ler (`feat:`, `fix:`, `chore:`, `docs:`, `style:`, `refactor:`).
4. Önemli her ajan etkileşimi `AI-LOG.md`'ye kaydedilir.
5. Dosyalar UTF-8 (BOM'suz) ve LF'dir. Windows PowerShell 5.1'de `Get-Content`/`Set-Content` ile dosya **düzenlenmez**: UTF-8'i ANSI sanıp Türkçe karakterleri bozar ve BOM ekler. Düzenleme editör araçlarıyla yapılır.
