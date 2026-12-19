# BKM Kitap Ön Yüz Klonu

Web Programlama dersi dönem projesi: [bkmkitap.com](https://www.bkmkitap.com) e-ticaret sitesinin **eğitim amaçlı** ön yüz klonu.

> Proje yayımlanmaz ve ticari amaçla kullanılmaz. Logo, ürün görselleri ve metinler kopyalanmamış; yer tutucu görseller ve yapay zekayla üretilmiş örnek veriler kullanılmıştır.

## Hedef site ve seçim gerekçesi
_(Adım 19'da doldurulacak)_

## Teknoloji yığını
Nuxt 3 · Vue 3 (Composition API) · TypeScript (strict) · Pinia · SCSS · Express 5 (yerel JSON API) · Firebase Auth + Firestore · Atomic Design

## Kurulum

Gereksinim: Node.js ≥ 20.19

```bash
npm install
cp .env.example .env   # Windows: copy .env.example .env  → Firebase değerlerini doldurun
```

## Çalıştırma (iki terminal)

```bash
npm run api   # Express API → http://localhost:3001/api
npm run dev   # Nuxt        → http://localhost:3000
```

Diğer komutlar: `npm run build`, `npm run generate`, `npm run typecheck` (`build` ve `generate` sırasında API açık olmalı)

| Komut | Açıklama |
|---|---|
| `npm run api:test` | Çalışan API'ye 41 kontrollük duman testi (API açıkken) |
| `npm run dev:emulator` | Siteyi gerçek Firebase yerine yerel emülatöre bağlar (ayrıca: `npx firebase-tools emulators:start --project demo-kitapklon`, Java 21+ gerekir) |
| `npm run data:generate` | Örnek veriyi ve SVG görselleri sabit tohumla yeniden üretir |

## Firebase

1. Konsolda proje + web uygulaması oluşturun, **Authentication → E-posta/Şifre** ile **Firestore**'u açın.
2. Web uygulaması değerlerini `.env` dosyasına yazın (`.env.example`).
3. [`firestore.rules`](firestore.rules) içeriğini **Firestore → Rules** sekmesine yapıştırıp yayımlayın.

Koleksiyonlar: `users`, `carts`, `favorites` (belge kimliği = kullanıcı uid'si) · `addresses`, `orders`, `reviews` (`userId` alanı). Kullanıcı yalnızca kendi verisine erişir; yorumlar herkese açık okunur.

## API (Express, `server-api/`)

Başarılı yanıt `{ data }` (listelerde `{ data, meta }`), hata yanıtı `{ error: { code, message } }` biçimindedir. Tipler `types/` altında front-end ile ortaktır.

| Uç | Sorgu parametreleri |
|---|---|
| `GET /api/products` | `category, publisher, author, type, minPrice, maxPrice, inStock, q, sort, page, limit` |
| `GET /api/products/:slug` · `/similar` · `/reviews` | `/reviews`: `sort=newest\|rating-desc\|rating-asc, page, limit` |
| `GET /api/categories` · `/:slug` | `flat=true` |
| `GET /api/publishers` · `/:slug` | `letter, q, sort=name\|popular` |
| `GET /api/authors` · `/:slug` | `letter, q, sort=name\|popular` |
| `GET /api/campaigns` · `/:slug` · `/:slug/products` | `status=active\|ended\|all`; ürünlerde `/api/products` ile aynı |
| `GET /api/search` · `/suggestions` | `q` (en az 2 karakter) |
| `GET /api/home` · `/api/banners` · `/api/health` | – |
| `POST /api/contact` | JSON gövde: `name, email, phone?, subject, message`; mesaj kaydedilmez |

`sort` değerleri: `recommended, bestseller, newest, price-asc, price-desc, discount, rating, name-asc`

## Klasör yapısı
```
components/atoms | molecules | organisms   Atomic Design bileşenleri
layouts/                                   Template katmanı
pages/                                     Rotalar
stores/  composables/  middleware/         Pinia, mantık, rota korumaları
types/   utils/                            Ortak tipler, yardımcılar
plugins/firebase.client.ts                 Firebase istemci eklentisi
server-api/                                Express uygulaması + data/*.json
```

## Sayfa ve render modu tablosu
_(Sayfalar yapıldıkça doldurulacak; kaynak: `nuxt.config.ts > routeRules`)_

## Bilinen eksikler
_(Adım 19'da doldurulacak)_
