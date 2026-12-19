# AI-LOG.md: Yapay Zeka Kullanım Günlüğü

Kullanılan araç: **Claude Code** (Claude desktop uygulaması, Code sekmesi).

Her kayıt: tarih · amaç · istem (özet) · çıktı · değerlendirme · elle yapılan düzeltmeler.

---

## #1: Proje planı çıkarma
- **Tarih:** 18.12.2026
- **Amaç:** Gereksinim PDF'inden proje planı ve video sunum taslağı oluşturmak
- **İstem (özet):** "Tüm gereksinimleri ve sunumu dikkate alarak bir proje planı oluştur, adım adım gideceğiz."
- **Çıktı:** `PROJE_PLANI.md`: 32 sayfalık envanter, render modu tablosu, bileşen/store/endpoint listeleri, 20 adımlık yol haritası, 7,5 dk video akışı
- **Değerlendirme:** Ajan PDF ile benim dediğim video süresi (3–5 dk / 7,5 dk) arasındaki çelişkiyi ve bonus "deploy" ile "yayımlanmaz" kuralı arasındaki çelişkiyi yakaladı.
- **Düzeltme:** Teslim tarihi (23.12) verildikten sonra takvim 4,5 güne sıkıştırıldı.

## #2: Proje iskeletinin kurulumu (Adım 1)
- **Tarih:** 19.12.2026
- **Amaç:** Nuxt 3 + TS strict + Pinia + SCSS + Express iskeleti
- **İstem (özet):** "Adım 1'e başla"
- **Çıktı:** `package.json`, `nuxt.config.ts` (routeRules dahil), Atomic klasörleri, Express sağlık ucu, `AGENTS.md`
- **Değerlendirme / yakalanan sorunlar:**
  - npm'deki güncel `nuxt` sürümü 4.7.1 olduğu için ajan şablon kullanmak yerine `nuxt@3.21.11`'i (en son 3.x) elle sabitledi (PDF Nuxt 3 istiyor).
  - `@pinia/nuxt@1.x` Pinia 4 + Nuxt Kit 4 istiyor; uyumluluk riski nedeniyle `@pinia/nuxt@0.11.3` + `pinia@3` seçildi.
  - TypeScript 7 (Go tabanlı yeni derleyici) yerine `vue-tsc` uyumlu `typescript@5.9` seçildi.
- **Düzeltme:** _(varsa buraya)_

## #3: Hedef sitenin tasarım envanteri (Adım 2)
- **Tarih:** 19.12.2026
- **Amaç:** bkmkitap.com'un renk, font, boşluk ve bileşen davranışlarını çıkarmak
- **İstem (özet):** "Ekran görüntüsü atmayacağım, sen tarayıcıda bak."
- **Çıktı:** Ajan ana sayfa, kategori, ürün detay, mini sepet, giriş, 404, kampanyalar ve mobil görünümü tarayıcıda inceledi; değerleri hesaplanmış CSS'ten ölçtü → `_tokens.scss`, `TASARIM_NOTLARI.md`. Çerez bildirimi "Reddet" ile kapatıldı; siteye otomatik istek/scraping yapılmadı, logo ve görseller kopyalanmadı.
- **Değerlendirme:** Ana renk `#e30613`, font Poppins, kart radius 30px gibi değerler doğrudan ölçüldü. İnceleme sayfa envanterine 5 yeni sayfa ekletti (çok satanlar, yayınevleri, yazarlar, kategoriler, mağazalarımız).
- **Yakalanan hata:** Ajan ilk denemede tokens dosyasını `vite.additionalData` ile her bileşene enjekte etti; bu, `:root` CSS bloğunun **her bileşende tekrar basılmasına** yol açacaktı. Ajan fark edip mixin'leri çıktı üretmeyen ayrı `_mixins.scss` dosyasına taşıdı.
- **Not:** Sitenin ölçülen font boyutları (ör. 8,9px kart başlığı) tarayıcı ölçeklemesinden etkilenmişti; okunabilir değerlere (13px taban) yuvarlandı.

## #4: Ortak tipler, örnek veri ve Express API (Adım 3)
- **Tarih:** 19.12.2026
- **Amaç:** Front-end ile API'nin paylaştığı tipler, ≥100 ürünlük veri ve filtre/sıralama/sayfalamalı uçlar
- **İstem (özet):** "Adım 3'e başla"
- **Çıktı:**
  - `types/` (api, catalog, commerce): 30'a yakın tip/arayüz; `ApiResponse<T>`, `PaginatedResponse<T>`, `ProductListResponse` (facet'li)
  - `server-api/scripts/generate-data.ts`: sabit tohumlu üreteç → 122 ürün, 38 kategori, 10 yayınevi, 24 yazar, 260 yorum, 6 kampanya, 5 banner + 332 SVG yer tutucu görsel. Tüm adlar kurmaca.
  - 18 uç (`/products`, `/campaigns/:slug/products` ve `/search` filtre + sıralama + sayfalamalı), `npm run api:test` ile 34 kontrol.
- **Değerlendirme / kararlar:**
  - Veri elle yazılmak yerine **üreteçle** oluşturuldu: tekrar üretilebilir, ürün puanı ve yorum sayısı yorumlardan hesaplandığı için tutarlı.
  - Görseller harici servis yerine yerel SVG: internet olmadan da çalışır, telif riski yok.
  - Facet'ler (yayınevi/yazar/fiyat aralığı sayıları) daraltma filtrelerinden **önceki** kümeden hesaplanıyor; böylece bir yayınevi seçilince diğer seçenekler kaybolmuyor.
  - Arama Türkçe karakter duyarsız ("cocuk" → "Çocuk").
- **Yakalanan sorunlar:**
  - Tipler hem Express (NodeNext, uzantı zorunlu) hem Nuxt (bundler) çözümlemesinde derlensin diye `export type * from './api.js'` biçimi seçildi.
  - PowerShell `Set-Content -Encoding utf8` tsconfig dosyasına BOM ekledi; temizlendi. Git'in CRLF uyarıları için `.gitattributes` (LF) eklendi.
  - Kampanya uçlarında ürün id listesi yerine `productCount` dönen `CampaignSummary` tipi ayrıldı (gereksiz veri taşınmasın diye).
