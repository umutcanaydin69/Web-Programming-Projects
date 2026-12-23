# BKM Kitap Ön Yüz Klonu

Web Programlama dersi dönem projesi: [bkmkitap.com](https://www.bkmkitap.com) e-ticaret sitesinin **eğitim amaçlı** ön yüz klonu.

> Proje eğitim amaçlıdır, ticari amaçla kullanılmaz. Logo, ürün görselleri ve metinler kopyalanmamış; görsellerde serbest lisanslı (CC0) fotoğraflar, verilerde yapay zekayla üretilmiş örnekler kullanılmıştır. Fotoğrafların kaynakları: [`kaynaklar.json`](server-api/scripts/photos/kaynaklar.json).

Diğer belgeler: [Kısa rapor](RAPOR.md) · [Ajan kuralları](AGENTS.md) · [Yapay zeka günlüğü](AI-LOG.md) · [Proje planı](PROJE_PLANI.md) · [Tasarım notları](TASARIM_NOTLARI.md)

## Hedef site ve seçim gerekçesi

Hedef site, kitap, kırtasiye ve hobi ürünleri satan **bkmkitap.com**'dur. Seçilme nedenleri:

- **Sayfa çeşitliliği:** Ödevin istediği bütün sayfa türlerinin karşılığı vardır. "Marka" yayınevine denk gelir; yazar, çok satanlar ve mağaza sayfaları kapsamı genişletir.
- **Zengin katalog:** Çok düzeyli kategoriler, yayınevi/yazar/fiyat filtreleri ve arama; API, filtreleme ve SSR konularını uygulamaya elverişlidir.
- **Belirgin arayüz:** Mega menü, mini sepet, filtre çekmecesi ve farklı mobil düzeni, bileşen mimarisini ve duyarlı tasarımı göstermeye uygundur.

## Teknoloji yığını

Nuxt 3 · Vue 3 (Composition API) · TypeScript (strict) · Pinia · SCSS · Express 5 (yerel JSON API) · Firebase Auth + Firestore · Atomic Design

## Kurulum

Gereksinim: Node.js 20.19 veya üstü

```bash
npm install
cp .env.example .env   # Windows: copy .env.example .env
```

Katalog sayfaları, misafir sepeti ve favoriler `.env` doldurulmadan da çalışır. Üyelik, ödeme ve hesap sayfaları için [Firebase](#firebase) bölümündeki iki yoldan biri gerekir.

## Çalıştırma (iki terminal)

```bash
npm run api   # Express API → http://localhost:3001/api
npm run dev   # Nuxt        → http://localhost:3000
```

Windows'ta kısayol: [`baslat.bat`](baslat.bat) dosyasına çift tıklayın. İkisini ayrı pencerelerde başlatır, site hazır olunca tarayıcıda açar. Kapatmak için pencereleri kapatın.

| Komut | Açıklama |
|---|---|
| `npm run build` | Üretim derlemesi (API açık olmalı) |
| `npm run generate` | Statik çıktı (API açık olmalı) |
| `npm run preview` | Derlenen siteyi çalıştırır |
| `npm run typecheck` | Nuxt ve API için tip denetimi |
| `npm run api:test` | Çalışan API'ye 42 kontrollük duman testi |
| `npm run dev:emulator` | Siteyi gerçek Firebase yerine yerel emülatöre bağlar |
| `npm run seed:emulator` | Emülatörde test kullanıcısı, adres ve örnek sipariş oluşturur |
| `npm run seed` | Aynısını `.env`'deki Firebase projesinde yapar |
| `npm run data:generate` | Örnek veriyi ve SVG görselleri sabit tohumla yeniden üretir |

### Tek adreste (canlı ortam)

`npm run canli:build` siteyi derler, `npm run canli:start` siteyi ve API'yi tek komutla, tek adreste (`PORT`, varsayılan 3000) başlatır. Tarayıcı yalnızca siteye bağlanır; `/api` istekleri içerideki Express'e aktarılır. [`render.yaml`](render.yaml) aynı kurulumu Render için tanımlar. Canlı site: https://bkm-kitap-klon.onrender.com (ücretsiz planda uyuduğu için ilk açılış yavaş olabilir).

## Firebase

**Yol 1: Kendi Firebase projeniz**

1. Konsolda proje ve web uygulaması oluşturun, **Authentication → E-posta/Şifre** ile **Firestore**'u açın.
2. Web uygulaması değerlerini `.env` dosyasına yazın.
3. [`firestore.rules`](firestore.rules) içeriğini **Firestore → Rules** sekmesine yapıştırıp yayımlayın.
4. İsteğe bağlı: `.env`'e `SEED_USER_EMAIL` ve `SEED_USER_PASSWORD` yazıp `npm run seed` ile test kullanıcısı ve örnek sipariş oluşturun.

**Yol 2: Yerel emülatör** (Firebase hesabı gerekmez, Java 21+ gerekir). `npm run dev` yerine:

```bash
npx firebase-tools emulators:start --project demo-kitapklon
npm run dev:emulator
npm run seed:emulator   # ayrı terminalde, emülatör açıkken
```

Test kullanıcısının e-postası ve şifresi [`emulator.env`](emulator.env) dosyasındadır. Emülatör kapanınca veriler silinir; betik yeniden çalıştırılabilir.

Koleksiyonlar: `users`, `carts`, `favorites` (belge kimliği kullanıcının uid'si) · `addresses`, `orders`, `reviews` (`userId` alanı). Kullanıcı yalnızca kendi verisine erişir; yorumlar herkese açık okunur.

## Klasör yapısı

```
components/atoms | molecules | organisms   Atomic Design bileşenleri
layouts/                                   Template katmanı (default, auth, checkout, account)
pages/                                     Rotalar
stores/                                    Pinia: ui, cart, favorites, catalog, auth, checkout
composables/                               useCart, useAuth, useListingQuery ...
middleware/                                auth, guest, cart-not-empty, checkout-step
plugins/                                   API istemcisi, Firebase, yerel ve bulut kalıcılık
types/                                     Front-end ve API'nin ortak tipleri
utils/                                     Doğrulama, biçimlendirme, Firestore eşitleme
assets/css/                                Tasarım tokenları ve mixin'ler
public/images/                             Üretilmiş SVG görseller (içlerinde CC0 fotoğraflar)
server-api/                                Express uygulaması, data/*.json, veri üreteci, duman testi
nuxt.config.ts                             routeRules (render modları), runtimeConfig
firestore.rules                            Firestore güvenlik kuralları
```

Bağımlılık yönü yalnızca yukarıdır: atom → molekül → organizma → sayfa. Atom ve moleküller store'a veya API'ye erişmez.

## Sayfalar ve render modları

Render modlarının tek kaynağı [`nuxt.config.ts`](nuxt.config.ts) içindeki `routeRules`'tur.

| Mod | Neden seçildi |
|---|---|
| **SSR** | Katalog sayfaları arama motorlarında görünmeli ve hızlı açılmalıdır; fiyat, stok ve filtreler değiştiği için HTML her istekte üretilir. |
| **SSG** | Bilgi sayfaları nadiren değişir; HTML derlemede bir kez üretilir. |
| **CSR** | Sepet, ödeme ve hesap kullanıcıya özeldir. Sunucu bu veriyi (`localStorage`, Firebase oturumu) bilmez, SEO da gerekmez. |

| Rota | Sayfa | Layout | Mod |
|---|---|---|---|
| `/` | Ana sayfa | default | SSR |
| `/kategori/:slug` | Kategori listeleme (filtre, sıralama, sayfalama) | default | SSR |
| `/kategoriler` | Tüm kategoriler | default | SSR |
| `/arama` | Arama sonuçları | default | SSR |
| `/cok-satanlar` | Çok satanlar | default | SSR |
| `/urun/:slug` | Ürün detay (galeri, varyant, yorumlar, benzer ürünler) | default | SSR |
| `/yayinevleri` · `/yayinevi/:slug` | Yayınevi listesi ve sayfası | default | SSR |
| `/yazarlar` · `/yazar/:slug` | Yazar listesi ve sayfası | default | SSR |
| `/kampanyalar` · `/kampanyalar/:slug` | Kampanya listesi ve detayı | default | SSR |
| `/hakkimizda` | Hakkımızda | default | SSG |
| `/yardim` | Yardım ve SSS | default | SSG |
| `/iletisim` | İletişim formu | default | SSG |
| `/magazalarimiz` | Mağazalarımız | default | SSG |
| `/iade-degisim` | İade ve değişim koşulları | default | SSG |
| `/gizlilik-politikasi` | Gizlilik politikası | default | SSG |
| `/kullanim-kosullari` | Kullanım koşulları | default | SSG |
| `/sepet` | Sepet | default | CSR |
| `/odeme/adres` · `/odeme/kargo` · `/odeme/odeme` | Ödeme adımları (simüle) | checkout | CSR |
| `/siparis-onay/:id` | Sipariş onayı | checkout | CSR |
| `/giris` · `/uye-ol` · `/sifremi-unuttum` | Giriş, kayıt, şifre sıfırlama | auth | CSR |
| `/hesabim` | Profilim ve şifre değiştirme | account | CSR |
| `/hesabim/siparislerim` · `/hesabim/siparislerim/:id` | Siparişlerim ve sipariş detayı | account | CSR |
| `/hesabim/adreslerim` | Adreslerim | account | CSR |
| `/hesabim/favorilerim` | Favorilerim | account | CSR |
| `/hesabim/yorumlarim` | Yorumlarım | account | CSR |
| Tanımsız adres (`pages/[...slug].vue`) | 404 | default | SSR |
| `error.vue` | Genel hata sayfası | – | – |
| `/bilesen-vitrini` · `/molekuller` · `/organizmalar` | Bileşen kataloğu (geliştirme amaçlı, `noindex`) | default | SSR |

**Modal ve çekmeceler:** mini sepet, mobil menü, mobil filtre paneli, giriş modalı, hızlı ürün önizleme, adres ekle/düzenle, bildirimler (toast).

## Asgari gereksinimler

| Gereksinim | Asgari | Projede |
|---|---|---|
| Sayfa | 15 | 34 rota (404 dahil, bileşen kataloğu hariç) |
| Layout | 4 | 4 |
| Atom / molekül / organizma | 15 / 12 / 8 | 18 / 37 / 44 |
| Pinia store | 5 | 6 |
| Composable | 6 | 17 |
| Route middleware | 3 | 4 |
| Dinamik / iç içe rota | 4 | 7 dinamik; `/hesabim/*` ve `/odeme/*` iç içe |
| Express ucu | 12 | 21 |
| Firebase koleksiyonu | 4 | 6 |
| Render modu | SSR 6 · SSG 4 · CSR 2 | SSR 12 · SSG 7 · CSR 14 |
| Tip / arayüz | 12 | 59 |
| Doğrulamalı form | 4 | 9 |
| Örnek veri | 100 ürün, 10 kategori, 8 marka | 122 ürün, 38 kategori, 10 yayınevi |
| Commit | 50 | 125+ |

## API (Express, `server-api/`)

Başarılı yanıt `{ data }` (listelerde `{ data, meta }`), hata yanıtı `{ error: { code, message } }` biçimindedir.

| Uç | Sorgu parametreleri |
|---|---|
| `GET /api/products` | `category, publisher, author, type, minPrice, maxPrice, inStock, q, ids, sort, page, limit` |
| `GET /api/products/:slug` · `/:slug/similar` · `/:slug/reviews` | `/reviews`: `sort=newest\|rating-desc\|rating-asc, page, limit` |
| `GET /api/categories` · `/:slug` | `flat=true` |
| `GET /api/publishers` · `/:slug` · `/:slug/products` | `letter, q, sort=name\|popular`; ürünlerde `/api/products` ile aynı |
| `GET /api/authors` · `/:slug` · `/:slug/products` | Yayınevleri ile aynı |
| `GET /api/campaigns` · `/:slug` · `/:slug/products` | `status=active\|ended\|all`; ürünlerde `/api/products` ile aynı |
| `GET /api/search` · `/suggestions` | `q` (en az 2 karakter) |
| `GET /api/home` · `/api/banners` · `/api/health` | – |
| `POST /api/contact` | JSON gövde: `name, email, phone?, subject, message`; mesaj kaydedilmez |

Ürün listelerinde `sort`: `recommended, bestseller, newest, price-asc, price-desc, discount, rating, name-asc`

## Bilinen eksikler

- **Sipariş tutarı tarayıcıda hesaplanır.** Firestore kuralları fiyatı API ile karşılaştıramaz; gerçek bir mağazada siparişi sunucu oluşturmalıdır.
- **Sipariş durumu ilerlemez.** Yönetim ekranı olmadığından siparişler "Sipariş alındı" durumunda kalır; kullanıcı yalnızca iptal edebilir.
- **Canlı eşitleme yoktur.** Aynı hesap iki cihazda açıksa son yazılan sepet geçerli olur, diğeri yenilenince güncellenir.
- **Yorumlar:** Ürünü satın alma şartı aranmaz. Ürün kartındaki puan API'den gelir, kullanıcı yorumlarını içermez.
- **Atom bağımlılığı:** `AppButton`, `AppInput` gibi bazı atomlar `AppIcon` ve `AppSpinner` atomlarını kullanır.
- **Google ve telefonla giriş** yoktur; e-posta/şifre kullanılır. E-posta adresi değiştirilemez.
- **Firestore SDK'sı** 577 KB'lik tek parçadır ve her sayfada önceden indirilir.
- **Statik çıktı** (`nuxt generate`) filtre, sayfalama ve arama için çalışan API'ye ihtiyaç duyar.
- Birim testi yoktur. Site gerçek telefonda ve ekran okuyucuyla denenmemiştir.
