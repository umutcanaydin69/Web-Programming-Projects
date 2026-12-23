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

## #5: Atom bileşenleri (Adım 4)
- **Tarih:** 19.12.2026
- **Amaç:** Tasarım tokenlarına dayanan, store/API'siz 18 atom bileşeni
- **İstem (özet):** "GitHub'a push yap ve ardından Adım 4'e başla"
- **Çıktı:**
  - 18 atom: `AppButton, AppInput, AppTextarea, AppSelect, AppCheckbox, AppRadio, AppIcon, AppBadge, AppTag, AppRating, AppPrice, AppSpinner, AppSkeleton, AppImage, AppLink, AppLogo, AppDivider, AppHeading`
  - `utils/icons.ts`: projeye özgü çizilmiş 42 ikonluk SVG seti (hazır ikon kütüphanesi yok); `utils/format.ts`: `formatPrice` ("1.234,50 TL"), `formatDate`, `formatCount`
  - `/bilesen-vitrini`: tüm atomları durum ve varyantlarıyla gösteren katalog sayfası (sunumda kullanılacak, `noindex`)
- **Değerlendirme / kararlar:**
  - Form atomları `defineModel` (Vue 3.5) ile `v-model` destekliyor; `inheritAttrs: false` ile `id`, `name`, `aria-*` doğrudan `<input>`'a geçiyor. Etiket ve hata mesajı bilerek atomda değil, Adım 5'teki `FormField` molekülünde olacak.
  - Erişilebilirlik: şifre göster düğmesi `aria-pressed`, puan verme `radiogroup`, eski fiyat `<del>` + gizli "Eski fiyat" metni, dekoratif ikonlar `aria-hidden`.
  - Logo hedef sitenin logosu değil; projeye özgü "kitapklon" kelime markası çizildi.
- **Yakalanan hata:** Tarayıcı testinde bozuk görselin yedek görsele (`placeholder.svg`) geçmediği görüldü. Sebep: SSR ile gelen `<img>` Vue hidrasyonundan önce hata verirse `@error` dinleyicisi kaçırılıyor. `onMounted`'da `complete && naturalWidth === 0` kontrolü eklendi ve tarayıcıda doğrulandı.
- **Doğrulama:** typecheck temiz; vitrin sayfasında puan verme, şifre göster/gizle, etiket kaldırma, checkbox ve yükleniyor durumu tarayıcıda denendi; 375px mobil genişlikte yatay taşma yok; hidrasyon uyarısı yok.

## #6: Molekül bileşenleri (Adım 5)
- **Tarih:** 19.12.2026
- **Amaç:** Atomları birleştiren, yalnızca prop/emit/v-model ile konuşan moleküller
- **İstem (özet):** "Push et ve Adım 5'e geç"
- **Çıktı:**
  - 20 molekül: `FormField, SearchBar, QuantitySelector, TabSwitcher, ProductPrice, DiscountBox, CartLineItem, SpecTable, RatingSummary, ReviewItem, Breadcrumb, PaginationNav, SortSelect, FilterGroup, PriceRangeFilter, CategoryTile, AddressCard, ToastItem, StepIndicator, EmptyState`
  - Bileşen vitrini **iç içe rotaya** bölündü: `/bilesen-vitrini` (atomlar) ve `/bilesen-vitrini/molekuller`
  - API: yayınevi/yazar filtresi virgülle çoklu seçim kabul ediyor (`?publisher=a,b`); duman testine 35. kontrol eklendi
- **Kararlar:**
  - Sepet satırı `CartItem` tipiyle karışmasın diye `CartLineItem` adını aldı.
  - `SearchBar` veriyi kendisi çekmiyor; öneriler prop olarak geliyor (debounce/API organism katmanında). Klavye ile gezinme (↑ ↓ Enter Esc) ve `combobox` ARIA deseni var.
  - `PaginationNav` iki modlu: `linkFor` verilirse gerçek bağlantı (SSR/SEO dostu `?page=3`), verilmezse düğme + `v-model:page`.
  - `PriceRangeFilter` her tuşta değil, "Uygula"da değer yayıyor (gereksiz API isteği olmasın) ve en az > en çok hatasını kendi gösteriyor.
- **Tarayıcıda yakalanan hatalar:**
  - `FormField`: hata görünürken `aria-describedby` hâlâ gizlenmiş ipucu metnine işaret ediyordu → yalnızca görünen metne bağlandı.
  - `PriceRangeFilter`: 260px kenar çubuğunda ikinci alan taşıyordu → alanlara `flex: 1; min-width: 0`.
  - `SearchBar` arama düğmesini masaüstünde gizleyen kural, AppButton'ın kendi `display` kuralına yeniliyordu → seçici güçlendirildi, 1024/1280px'te doğrulandı.
  - `TabSwitcher`'da `useId()` bir `computed` içinde çağrılmıştı (setup dışı) → setup seviyesine alındı.
- **Ajan hatası (önemli):** Ajan bir dosyayı PowerShell `Get-Content`/`Set-Content` ile düzenledi; Windows PowerShell 5.1 BOM'suz UTF-8'i ANSI sanıp Türkçe karakterleri bozdu ("Bileşen" → "BileÅŸen"). Tarayıcı kontrolünde fark edildi, dosya git'ten geri alınıp değişiklikler editörle yeniden yapıldı; tüm proje bozuk karakter için tarandı. Kural `AGENTS.md`'ye eklendi.
- **Doğrulama:** typecheck temiz, `npm run api:test` 35/35; tüm molekül etkileşimleri tarayıcıda denendi; 375px ve 1280px'te yatay taşma yok; hidrasyon uyarısı yok.

## #7: Organizmalar ve layout'lar (Adım 6)
- **Tarih:** 19.12.2026
- **Amaç:** Sitenin iskeletini görünür kılmak: header/footer, ürün kartı ve listeleme parçaları, 4 layout
- **İstem (özet):** "Push et ve Adım 6'ya geç"
- **Çıktı:**
  - 19 organizma: `AppHeader, MegaMenu, MobileMenu, MobileTabBar, AppFooter, ScrollToTopButton, ToastContainer, MiniCartDrawer, HeroCarousel, ProductCard, ProductGrid, ProductCarousel, PublisherLogoSlider, AdvantagesStrip, FilterSidebar, ProductGallery, ReviewList, StickyAddToCartBar, AccountSidebar`
  - 2 yeni molekül: `SideDrawer` (mini sepet, mobil menü, mobil filtre için ortak çekmece) ve `CarouselTrack` (scroll-snap kaydırıcı)
  - 4 layout: `default`, `auth`, `checkout` (adım göstergesi rotadan hesaplanır), `account` (hesap menüsü)
  - `stores/ui.ts`: çekmece/menü/bildirim durumu. Plan Adım 7 diyordu; ürün kartındaki "sepete ekle" ile header'daki mini sepet birbirinden uzak olduğu için ortak durum şimdiden gerekti.
  - `/bilesen-vitrini/organizmalar`: organizmaları **gerçek API verisiyle** gösterir; aynı sayfayı 4 layout ile görüntüleme düğmeleri var (`setPageLayout`).
- **Kararlar:**
  - Sepet/favori/kullanıcı verisi henüz store'da yok; ilgili organizmalar şimdilik prop alıp olay yayıyor (`add-to-cart`, `toggle-favorite`). Adım 7/12/13'te store'lara bağlanacak.
  - Header, kategori ağacını `useFetch` ile `category-tree` anahtarıyla çekiyor; mega menü ve mobil menü aynı veriyi paylaşıyor (tek istek). Arama önerileri 300 ms gecikmeli ve eski yanıt yenisinin üstüne yazmıyor. Adım 7'de `useApi`/`useDebounce` composable'larına taşınacak.
  - Çekmece erişilebilirliği: `role="dialog"`, Esc ile kapanma, Tab odağının panelde dönmesi, kapanınca odağın açan düğmeye geri dönmesi, açıkken sayfa kaydırma kilidi.
  - Ürün kartında fiyat şeridi aynı zamanda "Sepete Ekle" düğmesi (hedef sitedeki davranış); ekran okuyucu için "X sepete ekle, 69,93 TL" etiketi.
- **Tarayıcıda yakalanan hatalar:**
  - Mobil banner görselleri 3:2 iken kaydırıcı 4:5 kırpıyordu, başlık yazısı kesiliyordu → oran düzeltildi.
  - Yayınevi logoları (2:1) kare kutuya sığdırılınca çok küçük kalıyordu → oran 2:1.
  - Vitrin sayfasında mobilde 67px yatay taşma (ızgara sütunu `min-width: auto`, sekme bağlantıları sarmıyordu) → `minmax(0, 1fr)` ve `flex-wrap`.
  - Filtre panelindeki yapışkan "Filtreyi Uygula" çubuğu fiyat "Uygula" düğmesinin üstüne biniyordu → yapışkanlık kaldırıldı.
  - Bildirimler header ikonlarının, "yukarı çık" düğmesi sabit sepet çubuğunun üstüne biniyordu → konumlar kaydırıldı.
- **Yanıltıcı test bulgusu:** Bildirimler ekranda kalıyor gibi göründü. İnceleyince store'dan 4 sn sonra silindikleri, yalnızca çıkış animasyonunun bitmediği görüldü: test paneli arka planda olduğu için `requestAnimationFrame` hiç çalışmıyordu. Kod değiştirilmedi; ders: animasyonlu davranışı test ortamında görsel değil, durum (store) üzerinden doğrulamak.
- **Doğrulama:** typecheck temiz; mega menü, mini sepet (Esc + odak geri dönüşü), mobil menü (alt kategori açma), filtre uygula/temizle, yorum sıralama, favori/sepete ekle bildirimleri ve 4 layout tarayıcıda denendi; 375px ve 1280px'te yatay taşma yok; hidrasyon uyarısı ve konsol hatası yok. Ürün/yayınevi sayfaları henüz olmadığı için Vue Router "No match" uyarıları beklenen durum (Adım 8–10).

## #8: Store'lar, composable'lar ve middleware (Adım 7)
- **Tarih:** 19.12.2026
- **Amaç:** Durum ve mantık katmanını kurmak; Adım 6'da geçici prop alan organizmaları store'lara bağlamak
- **İstem (özet):** "Push et ve Adım 7'ye geç"
- **Çıktı:**
  - 6 store: `ui` (Adım 6), `cart`, `favorites`, `catalog`, `auth`, `checkout`
  - 9 composable: `useApi`, `useProducts`, `useDebounce`, `useSearchSuggestions`, `useFormValidation`, `useToast`, `useBreakpoint`, `useCart`, `useFavorites` (+ `utils/validators.ts`: e-posta, telefon, posta kodu, Luhn kart kontrolü, SKT, CVC)
  - 4 middleware: `auth`, `guest`, `cart-not-empty`, `checkout-step`
  - `/giris`, `/sepet`, `/odeme/*`, `/hesabim` iskelet sayfaları (middleware'i denemek için; içerikleri Adım 12–15'te)
- **Kararlar:**
  - Sepet/favori misafirde `localStorage`, ödeme taslağı `sessionStorage`'da. Kart bilgisi hiçbir store'a yazılmaz.
  - Store yalnızca veriyi tutar; bildirim ve mini sepeti açma kararı `useCart`/`useFavorites`'te. `ProductCard` artık olay yaymıyor, doğrudan bunları kullanıyor.
  - `auth` store'da `waitUntilReady()`: Adım 12'de Firebase ilk oturum kontrolünü bitirmeden middleware karar vermesin (yenilemede girişli kullanıcı giriş sayfasına atılmasın).
  - `guest` middleware'deki `redirect` yalnızca site içi yol kabul eder (`//evil.example` gibi açık yönlendirme engellenir).
- **Yapay zekanın hatası:** Depodan geri yüklemeyi önce `app:mounted` kancasına bağladım; sayfa async (Suspense) olduğu için hidrasyon o anda bitmemişti ve sepet rozeti, favori kalbi için **hidrasyon uyuşmazlığı** çıktı. Tarayıcı konsolunda yakalandı → `app:suspense:resolve` kancasına taşındı, uyarı kayboldu.
- **Doğrulama:** typecheck temiz. Tarayıcıda: sepete ekleme/adet artırma/toplamlar, yenilemede sepet ve favorinin korunması, header araması. Middleware senaryoları: girişsiz `/odeme/odeme` → `/giris?redirect=…`; girişliyken `/giris` → `/hesabim`; adres yokken `/odeme/odeme` → `/odeme/adres`; adres var kargo yok → `/odeme/kargo`; boş sepet → `/sepet`; çıkışta `/hesabim` → giriş. Hidrasyon uyarısı yok.

## #9: Ana sayfa (Adım 8)
- **Tarih:** 19.12.2026
- **Amaç:** Ana sayfayı `GET /api/home` verisiyle SSR olarak kurmak
- **İstem (özet):** "8. adıma geç"
- **Çıktı:**
  - `pages/index.vue`: hero kaydırıcı → kategori şeridi → sekmeli vitrin (Çok Satanlar / Yeni Çıkanlar / İndirimdekiler) → geniş kampanya kutusu → yayınevi logoları → diğer kampanyalar → avantajlar şeridi → SEO metni. `useSeoMeta` ile başlık, açıklama, Open Graph.
  - Yeni molekül `CampaignCard`; yeni organizmalar `HomeShowcaseTabs`, `CampaignCarousel`, `CategoryShowcase`. `ShowcaseTab` tipi `types/ui.ts`'e eklendi.
- **Kararlar:**
  - Tüm vitrin sekmeleri tek istekte gelir; sekme değiştirmek yeni istek atmaz. Sekmeler `TabSwitcher`'ın WAI-ARIA desenini kullanır (panel `aria-labelledby` ile sekmeye bağlı, ok tuşlarıyla gezinme).
  - Kampanya bitiş tarihi `toLocaleDateString` yerine elle biçimlendirildi: sunucu ve tarayıcının yerel ayarı/saat dilimi farklıysa hidrasyon uyuşmazlığı çıkmasın.
  - API'ye ulaşılamazsa sayfa çökmez; "Tekrar dene" düğmeli boş durum gösterilir.
  - Planda olmayan `/yeni-cikanlar` gibi rotalar uydurmak yerine "tümünü gör" bağlantıları `/arama?sort=newest|discount`'a yönlendirildi (Adım 9).
- **Yapay zekanın hataları (tarayıcıda yakalandı):**
  - Kampanya bağlantısını `/kampanya/:slug` yazdım; plandaki rota `/kampanyalar/:slug` → düzeltildi.
  - Geniş kampanya kutusunda metni görselin üstüne bindirdim; üretilmiş SVG görsellerin kendi başlık yazısı olduğu için iki yazı üst üste geldi → tablet ve üstünde görsel + metin yan yana düzene alındı.
  - 12 ana kategori mobilde 2 sütunlu ızgarada 6 satır tutuyordu → yatay kaydırıcıya (`CarouselTrack`) çevrildi.
- **Doğrulama:** typecheck temiz. `curl` ile sunucu HTML'inde ürün kartları, kampanya başlığı ve `og:description` var (SSR). Tarayıcıda 375px ve 1280px'te yatay taşma yok, sekme tıklama ve ok tuşu geçişi çalışıyor, hidrasyon uyarısı yok. Kategori/ürün/kampanya sayfaları henüz olmadığından Vue Router "No match" uyarıları beklenen durum (Adım 9–10).

## #10: Kategori, arama ve filtre paneli (Adım 9)
- **Tarih:** 19.12.2026
- **Amaç:** Listeleme sayfalarını SSR olarak kurmak; filtre, sıralama ve sayfalamayı paylaşılabilir hâle getirmek
- **İstem (özet):** "Push et, Adım 9'a geç"
- **Çıktı:**
  - `composables/useListingQuery.ts`: yayınevi/yazar (virgülle çoklu), fiyat aralığı, stok, sıralama ve sayfa URL sorgusundan okunur ve oraya yazılır.
  - `ProductListing` organizması: masaüstünde solda `FilterSidebar`, mobil/tablette "Filtrele (n)" düğmesiyle `SideDrawer`; sonuç sayısı, `SortSelect`, `ProductGrid`, bağlantılı `PaginationNav`.
  - Sayfalar: `/kategori/:slug` (breadcrumb, açıklama, alt kategoriler, yoksa 404), `/arama` (`noindex, follow`; 2 karakterden kısa terimde istek atılmaz), `/cok-satanlar` (varsayılan sıralama en çok satan), `/kategoriler` (kategori ağacı, header ile aynı `category-tree` anahtarı → ek istek yok).
- **Kararlar:**
  - Tek doğruluk kaynağı URL: yenileme, geri tuşu ve bağlantı paylaşımı aynı listeyi verir; sunucu da aynı sorguyla render eder. Filtre/sıralama değişince sayfa 1'e dönülür; varsayılan sıralama ve `page=1` sorgudan silinir (temiz URL).
  - Sayfalama düğme değil gerçek `<a href="?page=2">`: arama motorları sonraki sayfaları gezebilir.
  - Sayfanın bağlam filtresi (`{ category }`, `{ q }`) `computed` olarak verilir; şablonda satır içi nesne verilseydi her render'da yeni nesne oluşup gereksiz yeniden istek riski doğardı.
  - Arama sayfasında filtre panelindeki kategoriler kategori sayfasına değil `?q=…&category=…`'ya gider: terim korunarak arama daraltılır.
- **Yapay zekanın hatası:** `vue-router`'ın `LocationQuery[string]` tipini parametre tipi olarak kullandım; `noUncheckedIndexedAccess` açık olduğu için `undefined` içeren değerler kabul edilmedi ve `navigateTo`'nun dönüş tipi `Promise` varsayıldı → typecheck yakaladı; açık `QueryValue` tipi ve `async/await` ile düzeltildi.
- **Doğrulama:** typecheck temiz. SSR: `/kategori/yok-boyle` 404 dönüyor, arama HTML'inde sonuçlar ve `noindex` var. Tarayıcıda (1280px): sayfa 2'ye geçiş, yayınevi filtresi (28 → 7 ürün, sayfa sıfırlanıyor), fiyata göre sıralama, geri tuşuyla önceki duruma dönüş, aramada kategori daraltma (11 → 5). 375px'te filtre çekmecesi açılıp uygulanıyor, kapanınca sayfa kilidi kalkıyor, yatay taşma yok. Hidrasyon uyarısı ve konsol hatası yok.

## #11: Ürün detay, yayınevi, yazar ve kampanya sayfaları (Adım 10)
- **Tarih:** 19.12.2026
- **Amaç:** Katalogdaki tüm detay sayfalarını SSR ve SEO meta ile tamamlamak
- **İstem (özet):** "Push et, devam"
- **Çıktı:**
  - `/urun/:slug`: galeri, `ProductBuyBox` (yayınevi/yazar bağlantıları, puan, fiyat + indirim kutusu, cilt/renk varyantı, adet, sepete ekle, favori), özellik tablosu, açıklama, `ProductReviews` (ilk 5 yorum SSR, sıralama, "daha fazla"), benzer ürünler (yalnızca tarayıcıda, `lazy`), aşağı kaydırınca `StickyAddToCartBar` (IntersectionObserver). Breadcrumb kategori ağacından. `useSeoMeta` + Open Graph görseli + **Product JSON-LD** (fiyat, stok, puan, ISBN).
  - `/yayinevi/:slug`, `/yazar/:slug`: `EntityHeader` + `ProductListing`; `/yayinevleri`, `/yazarlar`: `DirectoryBrowser` (baş harf süzgeci `?harf=`).
  - `/kampanyalar` (aktif / sona eren sekmeleri), `/kampanyalar/:slug` (sona erdiyse uyarı + ürünler).
  - API: `GET /api/publishers/:slug/products`, `GET /api/authors/:slug/products` (+ smoke test; 38/38).
- **Kararlar:**
  - Yayınevi sayfası `/api/products?publisher=` ile yapılsaydı filtre panelindeki yazar/fiyat seçenekleri **tüm katalogdan** hesaplanırdı (API'de yayınevi bir daraltma filtresi, bağlam değil). Kampanya ucundaki kalıp izlenerek yeni uçlar eklendi; `FilterSidebar`'a sabit grubu gizleyen `hide` prop'u geldi.
  - Varyant seçimi `v-model:variant` ile sayfaya çıkıyor; sabit alt çubuk ve sepet satırı seçili varyantın fiyatını kullanıyor (Ciltli +60 TL).
  - Kampanyanın bitip bitmediği `useState('today')` ile sunucuda bir kez hesaplanıp istemciye aktarılıyor: gece yarısı sınırında bile hidrasyon uyuşmazlığı çıkmaz. `CampaignCard`'daki elle yazılmış ay adları kaldırıldı, zaten UTC ile çalışan `formatDate` kullanılıyor.
  - JSON-LD içinde `<` karakteri `\u003c` olarak kaçırılıyor (veri içindeki bir kapanış etiketi betiği bitiremesin). Mutlak adresler için `runtimeConfig.public.siteUrl` (`NUXT_PUBLIC_SITE_URL`) eklendi.
- **Yapay zekanın hataları:**
  - JSON-LD kaçışını anlatan yorum satırına düz metin olarak kapanış `script` etiketi yazdım; Vue SFC ayrıştırıcısı betiği orada bitmiş saydı ve sayfa 500 verdi. **typecheck bunu yakalamadı**, tarayıcıda görüldü → yorum yeniden yazıldı.
  - Yorumlar bölümüne ayrı başlık koydum; `ReviewList` zaten "Yorumlar (6)" başlığını sıralama ve "Yorum Yap" ile birlikte gösteriyordu → çift başlık kaldırıldı.
  - Mobilde kapak görseli tüm ekranı kaplıyordu → en fazla 260px.
- **Yanıltıcı test bulgusu:** Sabit alt çubuk ilk ölçümde ekranın dışında (top=800) göründü; birkaç saniye sonra doğru yerdeydi (top=724). Sebep, test panelinde giriş animasyonunun geç bitmesi (Adım 6'daki bildirim durumuyla aynı). Kod değiştirilmedi.
- **Doğrulama:** typecheck ve `api:test` (38/38) temiz. SSR durum kodları: olmayan ürün/yayınevi/yazar/kampanya 404, diğerleri 200; tükenmiş ürün HTML'inde `OutOfStock`, sona eren kampanyada uyarı var. Tarayıcıda: varyant fiyatı (579,90 → 639,90), sepete varyantlı ekleme + mini sepet, sabit çubukta aynı fiyat, yorum "daha fazla" (5 → 6), yayınevi sayfasında "Yayınevi" grubu gizli ve sayaç 9, yazar harf süzgeci, kampanya sekmeleri; 375px'te yatay taşma yok. Hidrasyon uyarısı ve konsol hatası yok.

## #12: Statik sayfalar, 404 ve hata sayfası (Adım 11)
- **Tarih:** 19.12.2026
- **Amaç:** Bilgi sayfalarını SSG olarak kurmak, bulunamayan adres ve hatalar için tasarıma uygun ekran hazırlamak
- **İstem (özet):** "11. adıma geç"
- **Çıktı:**
  - 7 SSG sayfası: `/hakkimizda`, `/yardim` (aranabilir SSS + FAQPage JSON-LD), `/iletisim`, `/magazalarimiz` (şehir süzgeci), `/iade-degisim`, `/gizlilik-politikasi`, `/kullanim-kosullari`.
  - Organizmalar `InfoPage` (breadcrumb + yan menü + bölümler), `FaqList`, `ContactForm`, `ErrorPanel`; moleküller `AccordionItem`, `StoreCard`.
  - `POST /api/contact`: sunucu tarafı doğrulama, 201 + talep numarası. Bozuk JSON gövdesi artık 500 değil 400 döner.
  - `pages/[...slug].vue` (tanımsız adres, gerçek 404 kodu, `noindex`) ve kök `error.vue` (olmayan ürün/yazar vb. ve beklenmeyen hatalar).
- **Kararlar:**
  - Form "gönderildi" demekle yetinmesin diye planda olmayan küçük bir API ucu eklendi. Mesaj kişisel veri içerdiği için kaydedilmez ve loglanmaz; kullanıcıya da bu açıkça yazılır.
  - Akordeon yerel `<details>` ile: statik HTML'de JavaScript olmadan da açılır. Form düğmesi ise hidrasyona kadar pasiftir (erken tıklama yerel form gönderimi yapmasın).
  - Metinler özgün yazıldı; mağaza ve iletişim bilgileri kurmaca, yasal metinler "örnek" olarak işaretli. Gizlilik sayfası uygulamanın gerçekte yaptığını anlatır.
  - `error.vue` beklenmeyen hatalarda ham hata metnini göstermez.
- **Yapay zekanın hataları (kontrolde yakalandı):**
  - 404 için Türkçe HTTP durum metni verdim; başlıkta yalnızca ASCII geçerli olduğundan "Sayfa bulunamad" diye kırpıldı → standart metne bırakıldı.
  - `error.statusCode` tipinin `undefined` olabileceğini atladım → typecheck yakaladı, varsayılan 500.
  - Mobilde yatay bilgi menüsünde etkin sayfa ekran dışında kalıyordu → yüklenince görünür alana kaydırılıyor.
  - Önceki adımlardan kalan: breadcrumb `<ol>` varsayılan girintisiyle 40px içeriden başlıyordu → sıfırlandı.
- **Doğrulama:** typecheck ve `api:test` (41/41) temiz. Geçici bir kopyada `nuxt build`: 7 sayfanın hepsi statik HTML üretti, kategori menüsü HTML'de. Tarayıcıda: boş form (5 hata, ilk alana odak), hatalı e-posta, başarılı gönderim, SSS araması, şehir süzgeci, `/urun/yok` → "Ürün bulunamadı" → ana sayfaya dönüş. 375px'te denenen sayfalarda yatay taşma yok, hidrasyon uyarısı yok. `nuxt generate` ve 500 ekranı ayrıca denenmedi (Adım 17).

## #13: Görünen adın değiştirilmesi
- **Tarih:** 19.12.2026
- **Amaç:** Yapay zekanın Adım 4'te seçtiği "kitapklon" adını "BKM Kitap Klon" yapmak
- **İstem (özet):** "projedeki görünen adı BKM Kitap Klon olarak değiştirir misin"
- **Çıktı:** Logo yazısı, footer, giriş düzeni, bilgi sayfaları ve örnek e-posta adresi güncellendi; sekme başlıkları zaten bu addaydı.
- **Kararlar:** Gereksinim PDF'i logo, fotoğraf ve metin kopyalamayı yasaklıyor, adla ilgili bir madde yok; logo yine kendi çizimimiz. `kitapklon:*` depolama anahtarları görünmediği ve değişirse kayıtlı sepetler kaybolacağı için korundu.
- **Kontrolde yakalanan:** 320px genişlikte header 32px taşıyordu → çok dar ekranda logo yazısı küçülüyor, slogan gizleniyor.

## #14: Firebase, giriş, kayıt ve şifre sıfırlama (Adım 12)
- **Tarih:** 19.12.2026
- **Amaç:** Üyeliği Firebase Auth ile çalışır hâle getirmek, Firestore güvenlik kurallarını yazmak
- **İstem (özet):** "12. adıma geç"
- **Çıktı:**
  - `plugins/firebase.client.ts` (tek giriş noktası), `useAuth`, `useFirestore`, `utils/firebase-error.ts` (Türkçe hata metinleri).
  - `/giris`, `/uye-ol`, `/sifremi-unuttum`; organizmalar `LoginForm`, `RegisterForm`, `PasswordResetForm`; moleküller `AuthTabs`, `FormAlert`.
  - `firestore.rules`: 6 koleksiyon (`users, carts, favorites, addresses, orders, reviews`).
  - `npm run dev:emulator`, `firebase.json`, `emulator.env` (uydurma değerler).
- **Kararlar:**
  - SDK `import()` ile yüklenir: sayfa açılışını bekletmez, sunucu paketine girmez. Firebase'e ulaşılamazsa site misafir olarak çalışmaya devam eder.
  - Testler gerçek projede hesap açmasın diye yerel Firebase emülatöründe yapıldı. `.env` değerleri ekrana yazdırılmadı.
  - Hatalı şifre ve kayıtsız e-posta aynı mesajı verir; sıfırlama ekranı da hesabın var olup olmadığını söylemez (adres taramasına karşı).
  - Profil belgesi yazılamazsa kayıt başarısız sayılmaz, sonraki girişte yeniden denenir.
  - Kurallarda sipariş yalnızca `pending` olarak açılabilir, tutarı sonradan değişmez; kullanıcı sadece hazırlanmamış siparişini iptal edebilir.
  - Tasarımdaki "Telefon ile giriş" ve Google düğmesi çalışmayacağı için eklenmedi.
- **Yapay zekanın hataları (yakalanan):**
  - Firebase kullanıcısını `User` tipine çeviren kodu üç yere kopyaladım → `toAppUser` içinde birleştirildi.
  - `safeRedirect` yalnızca `//` ile başlayan adresleri engelliyordu; tarayıcılar `/\` ile başlayanı da dış adres sayabildiği için o da engellendi.
- **Doğrulama:** typecheck temiz; geçici kopyada `nuxt build` başarılı. Emülatörde 50/50 güvenlik kuralı kontrolü (başkasının verisine erişim, uydurma sipariş durumu, 6 puanlık yorum vb. reddediliyor). Tarayıcıda: `/hesabim` → giriş → kayıt → profil belgesi, yenilemede oturumun korunması, girişliyken `/giris` → `/hesabim`, çıkış, hatalı şifre, `redirect=//evil.example` engeli, kayıtlı e-postayla tekrar kayıt, sıfırlama isteği. "Beni hatırla" kapalıyken oturumun bitmesi ve gerçek Firebase projesinde kayıt denenmedi.

## #15: Sepet, mini sepet ve favoriler (Adım 13)
- **Tarih:** 19.12.2026
- **Amaç:** Sepet ve favoriler sayfalarını yapmak, girişli kullanıcının listelerini Firestore ile eşitlemek
- **İstem (özet):** "Bir sonraki adıma geç"
- **Çıktı:**
  - `/sepet`: satırlar, sipariş özeti (`CartSummary`), ücretsiz kargo çubuğu (`FreeShippingBar`, mini sepette de var), onaylı "Sepeti Boşalt", çok satan önerileri.
  - `/hesabim/favorilerim`: kartlar eklendiği andaki değil güncel fiyat ve stokla gösterilir. Bunun için API'ye `GET /products?ids=` filtresi eklendi.
  - `utils/cloud-sync.ts` + `plugins/user-data-sync.client.ts`: sepet ve favoriler için ortak eşitleme.
- **Kararlar:**
  - Yerel liste her zaman çalışır, Firestore'a yazma arka plandadır. Yazılamayan değişiklik "bekliyor" diye işaretlenir ve sonraki değişiklikte, bağlantı gelince veya açılışta yeniden denenir.
  - Misafir sepeti birleştirilirken aynı ürünün adetleri toplanmaz, büyük olan alınır: yarıda kalıp tekrarlanan birleştirme adedi katlamasın.
  - Yerel listenin sahibi (uid) saklanır. Böylece sayfa yenilemek yeniden birleştirme yapmaz, çıkışta veya hesap değişince liste bu tarayıcıdan silinir.
  - Firebase hiç yüklenemezse bu "çıkış yapıldı" sayılmaz (`auth.verified`), sepet silinmez.
- **Yapay zekanın hataları (kontrolde yakalandı):**
  - Breadcrumb'a "Ana Sayfa"yı elle ekledim; bileşen zaten eklediği için iki kez çıkacaktı → kaldırıldı.
  - Adet seçicinin üst sınırı stoktu, store'unki 10: 10 adette "+" düğmesi etkin kalıp hiçbir şey yapmıyordu → `maxQuantity` prop'u.
  - Adım 6'dan kalan: mobilde hesap menüsü içerik sütununu ekrandan geniş yapıyordu. `scrollWidth` ölçümü 0 taşma gösterdi, sorun ekran görüntüsünde fark edildi → `minmax(0, 1fr)`.
- **Bilinen sınır:** Aynı hesap iki sekmede veya cihazda aynı anda açıksa canlı eşitleme yoktur; son yazan geçerli olur, diğeri yenilenince güncellenir.
- **Doğrulama:** typecheck ve `api:test` (42/42) temiz; geçici kopyada `nuxt build` başarılı. Yerel emülatörde: misafir sepeti → ödeme → giriş yönlendirmesi, kayıtta listelerin Firestore'a geçmesi, çıkışta temizlik, mevcut hesapla birleştirme (1 ve 3 adet → 3), başka yerden değişen listenin yenilemede alınması, yazılmadan yenilenen değişikliğin korunması, favorilerde API hatası ve "Tekrar Dene". Hidrasyon uyarısı ve konsol hatası yok. Gerçek Firebase projesinde denenmedi.

## #16: Ödeme akışı ve sipariş onayı (Adım 14)
- **Tarih:** 19.12.2026
- **Amaç:** Adres → kargo → ödeme → onay akışını tamamlamak, siparişi Firestore'a yazmak
- **İstem (özet):** "Push et, 14'e geç"
- **Çıktı:**
  - `/odeme/adres` (kayıtlı adres seçimi, yeni adres formu), `/odeme/kargo` (3 yöntem, mağaza seçimi), `/odeme/odeme` (kart / havale / kapıda ödeme), `/siparis-onay/:id`.
  - Organizmalar `CheckoutSummary`, `AddressForm`, `PaymentForm`; moleküller `OptionCard`, `OrderTotals`; composable `useAddresses`, `useOrders`.
- **Kararlar:**
  - Kart bilgisi `PaymentForm` dışına çıkmaz; siparişe yalnızca son 4 hane yazılır. Formda gerçek kart girilmemesi istenir, tarayıcının kart doldurması kapalıdır.
  - Sipariş Firestore işlemiyle (transaction) yazılır: normal yazma bağlantı yokken sıraya alınır ve kullanıcı hata gördükten sonra sipariş arkadan oluşabilirdi.
  - Sipariş numarası ödeme sayfası açılınca üretilir ve yeniden denemede değişmez; yanıtı kaybolan istek ikinci sipariş açmaz.
  - Kargo yöntemlerinden "Mağazadan Teslim" mağaza seçimini zorunlu kılar ve kapıda ödemeyi kapatır.
- **Yapay zekanın hataları (yakalanan):**
  - `OptionCard` stilini `AppRadio`'ya sınıf vererek yazdım; bu atom sınıfı kökü yerine `<input>`'a geçirdiği için stil uygulanmazdı → `:deep` ile düzeltildi.
  - İki test kurgum yanlıştı: `disableNetwork` transaction isteklerini durdurmadı (sipariş gerçekten yazıldı), ilk "yanıt kaybı" denemesinde yetki başlığı eksikti (403). İkisi de istek düzeyinde yeniden kuruldu.
- **Bilinen sınır:** Tutarlar tarayıcıda hesaplanır; güvenlik kuralları fiyatı API ile karşılaştıramaz. Gerçek bir mağazada siparişi sunucu oluşturmalıdır.
- **Doğrulama:** typecheck ve `api:test` (42/42) temiz; geçici kopyada `nuxt build` başarılı. Yerel emülatörde: adım atlama engeli, boş ve hatalı formlar, ücretsiz kargo, mağaza seçimi, kartlı ve havaleli sipariş, bağlantı kesintisinde hata ve korunan sepet, yanıtı kaybolan istekte tek sipariş, sipariş sonrası boşalan sepet, onay sayfasının yenilenmesi, başka kullanıcının siparişi görememesi. Kart numarası depoda ve siparişte aranıp bulunmadı. 375px'te taşma yok. Gerçek Firebase projesinde denenmedi.

## #17: Hesabım alanı ve yorum yazma (Adım 15)
- **Tarih:** 19.12.2026
- **Amaç:** Profil, siparişler, adresler ve yorumlar sayfalarını yapmak, ürün sayfasında yorum yazmayı açmak
- **İstem (özet):** "Bir sonraki adıma geç"
- **Çıktı:**
  - `/hesabim` (ad, telefon, şifre değiştirme), `/hesabim/siparislerim` ve `/:id` (durum geçmişi, iptal), `/hesabim/adreslerim` (ekle, düzenle, sil, varsayılan), `/hesabim/yorumlarim` (düzenle, sil).
  - Organizmalar `ProfileForm`, `PasswordChangeForm`, `ReviewForm`, `OrderDetails` (sipariş onayıyla ortak); moleküller `ConfirmButton`, `OrderCard`, `OrderTimeline`; composable `useReviews`, `useLoad`.
  - `firestore.rules`: yorum kuralları sıkılaştırıldı. **Güncel dosya Firebase konsoluna yeniden yapıştırılmalı.**
- **Kararlar:**
  - Yorum belgesinin kimliği kullanıcı + üründür ve bunu kurallar da zorunlu tutar: bir kullanıcı bir ürüne tek yorum yazar, ikinci yazış öncekini günceller.
  - Yorumlar herkese açık okunduğu için tam soyadı veritabanına hiç yazılmaz ("Ayşe Nur D.").
  - Ürün sayfasında Firestore ancak yorumlar bölümüne yaklaşılınca yüklenir; ulaşılamazsa API'nin örnek yorumları yine görünür.
  - Varsayılan adres silinince sıradaki adres aynı işlemde varsayılan olur. Düzenlenen veya silinen adres yarım kalan ödeme taslağına da yansır.
  - Şifre değişikliği mevcut şifreyi ister. E-posta değiştirme eklenmedi (doğrulama e-postası gerektirir).
- **Yapay zekanın hataları (yakalanan):**
  - Durum geçmişinde `ol` listesinin tarayıcı girintisi kalmıştı (genel stil yalnızca `ul`'u sıfırlıyor); ekran görüntüsünde fark edildi.
  - Uygulama içi geçişte yorumların gelmemesini önce kod hatası sandım; ölçünce testin sayfayı, yönlendirici başa sarmadan önce kaydırdığı anlaşıldı. Kod değişmedi.
  - Önceki adımlardan kalan: hesap menüsünde uzun e-posta karttan taşıyordu → düzeltildi.
- **Bilinen sınır:** Yorum yazmak için ürünü satın almış olma şartı yok. Ürün kartlarındaki ve ürün başlığındaki puan API'den gelir, kullanıcı yorumları yalnızca yorumlar bölümündeki ortalamaya katılır. Sipariş durumunu ilerletecek bir yönetim ekranı olmadığından siparişler "Sipariş alındı"da kalır.
- **Doğrulama:** typecheck, `api:test` (42/42) ve geçici kopyada `nuxt build` başarılı. Emülatörde 60/60 güvenlik kuralı kontrolü. Tarayıcıda: hatalı ve geçerli profil/şifre, yeni şifreyle giriş, 3 adresle ekleme/düzenleme/silme/varsayılan, sipariş verme ve iptal, sayfa açıkken hazırlanmaya başlayan siparişte iptalin reddi, yorum yazma/düzenleme/silme, HTML içeren yorumun metin olarak gösterilmesi, misafirin giriş sonrası forma dönmesi, bağlantı yokken hata ve "Tekrar Dene". Hidrasyon uyarısı yok. Gerçek Firebase projesinde denenmedi.

## #18: Modallar, bildirimler ve mobil menü (Adım 16)
- **Tarih:** 20.12.2026
- **Amaç:** Giriş, hızlı önizleme ve adres modallarını yapmak; bildirim ve mobil menüyü tamamlamak
- **İstem (özet):** "Adım 16'ya geç"
- **Çıktı:**
  - Molekül `ModalDialog`; organizmalar `LoginModal`, `QuickViewModal`, `AddressFormModal`; composable `useDialog`.
  - Ürün kartında "hızlı önizleme" düğmesi; `ProductBuyBox` önizlemede sade (`compact`) kullanılır.
  - Bildirimlerde kalan süre çubuğu; fare veya klavye odağı üzerindeyken süre durur ve kaldığı yerden devam eder.
  - Mobil menüde misafire giriş/üye ol düğmeleri, üyeye hesap kısayolları; bulunulan kategori vurgulanır.
- **Kararlar:**
  - Giriş modalını tek tek düğmeler değil `auth` middleware'i açar: misafir hangi korumalı bağlantıya basarsa bassın sayfasını kaybetmez. Adres doğrudan açılırsa veya korumalı sayfada oturum düşerse `/giris` sayfası kullanılır.
  - Odak, Esc ve kaydırma kilidi çekmeceden `useDialog`'a taşındı. Açık pencereler ortak sayılır; önizleme kapanıp mini sepet açılırken kilit bozulmaz, odak en baştaki düğmeye döner.
  - Adres modalı dışarı tıklanınca kapanmaz: yazılan form yanlışlıkla silinmesin.
  - Hesapta hiç adres yoksa ödeme adımında form modalda değil sayfada gösterilir.
- **Önceden kalan, düzeltilen sorunlar:**
  - Hatalı alana odaklanma tüm sayfada aynı adlı ilk alanı arıyordu; modal açıkken arkadaki forma gidebilirdi → yalnızca gönderilen formda aranır.
  - Bildirim fare üzerindeyken kapatılırsa sonraki bildirimler hiç kapanmayabilirdi.
- **Yapay zekanın hataları (yakalanan):** Menüde aktif alt kategorinin rengi sonraki bir stil kuralınca eziliyordu. Bir tarayıcı testi yeni sayfayı beklemeden eski sayfanın kartlarında düğme aradı; kod değil test düzeltildi.
- **Doğrulama:** typecheck ve geçici kopyada `nuxt build` başarılı. Yerel emülatörde: odak döngüsü, Esc, dışarı tıklama, önizleme → mini sepet, hatalı ve doğru şifre, sepetten ödemeye giriş modalıyla geçiş, misafirin yorum formuna dönmesi (aynı sayfada ikinci kez de), adres ekleme/düzenleme, oturum düşmesi, 375px görünüm. Hidrasyon uyarısı yok. Gerçek Firebase projesinde ve gerçek ekran okuyucuyla denenmedi.

## #19: Cila: dar ekran, hata/yükleme durumları, build ve generate (Adım 17)
- **Tarih:** 20.12.2026
- **Amaç:** Responsive, iskelet/hata/boş durumları ve konsolu denetlemek; `nuxt build` ile `nuxt generate`i hatasız hâle getirmek
- **İstem (özet):** "Bir sonraki adıma geç"
- **Bulunan ve düzeltilen sorunlar:**
  - Listeleme sayfalarında araç çubuğu 372px'in altına inmiyordu, 360px telefonda sayfa yana kayıyordu → sıralama kutusu kalan yere göre daralır. Dar ekranda üst bölümün boşlukları azaltıldı.
  - Yayınevleri, yazarlar, kategoriler ve kampanyalar sayfalarında API hatası boş liste gibi görünüyordu; yorumlar yüklenemeyince "Henüz yorum yok" yazıyordu → hata iletisi ve "Tekrar Dene". Ürün listelerine de "Tekrar Dene" eklendi.
  - `nuxt generate` Windows'ta `EPERM` ile duruyordu: bağlantı gezgini `?harf=`, `?page=` adreslerini ayrı sayfa sayıp aynı dosyaya eşzamanlı yazıyordu → sorgulu adresler `nitro.prerender.ignore` ile atlanır.
- **Eklenenler:** Molekül `ProductCardSkeleton` (ızgara ve kaydırıcıda ortak), "Benzer Ürünler" için iskelet, sayfa geçişlerinde üstte ilerleme çubuğu (`NuxtLoadingIndicator`).
- **Yapay zekanın hataları (yakalanan):** Üretim sunucusu ilk denemede bütün dinamik sayfalarda 500 verdi. Kod değil kurgu hatasıydı: derleme çıktısını başka klasöre taşımak Nitro'nun mutlak yollu `node_modules` bağlantılarını kırmıştı.
- **Bilinen sınır:** Firestore SDK'sı tek parça 577 KB'dir; çalıştırılması tembel olsa da tarayıcı her sayfada `prefetch` ile indirir. Statik çıktıda filtre ve sayfalama için API yine gerekir. 320px'te klasik kaydırma çubuğu açıkken üst bölüm 1px taşar (telefonda çubuk yer kaplamaz).
- **Doğrulama:** typecheck temiz; geçici kopyada `nuxt build` ve `nuxt generate` başarılı (447 rota, 229 HTML). Üretim sunucusunda sayfa kodları, SSR içeriği ve 404; herkese açık sayfalar 320–1440px arasında ölçüldü. Yerel emülatörde kayıt → sepet → adres → kargo → havale → onay → hesap sayfaları. Hata durumları tarayıcıda API istekleri kesilerek denendi. Hidrasyon uyarısı yok. Gerçek telefonda ve gerçek Firebase projesinde denenmedi.

## #20: README, kısa rapor ve temiz kurulum testi (Adım 19)
- **Tarih:** 20.12.2026
- **Amaç:** Teslim belgelerini tamamlamak, projenin sıfırdan kurulabildiğini doğrulamak
- **İstem (özet):** "önce README/rapor" (Adım 18'deki bonuslardan önce)
- **Çıktı:** `README.md` (seçim gerekçesi, kurulum, sayfa ve render modu tablosu, asgari gereksinim tablosu, bilinen eksikler), `RAPOR.md` (A4'te 2 sayfa).
- **Kararlar:** Sayılar plandan değil repodan sayıldı. Rapordaki zorluklar ve yapay zeka hataları bu günlükteki kayıtlardan alındı.
- **Bulunan eksikler:** Open Graph etiketleri bilgi sayfalarında ve bazı liste sayfalarında yok; ödevin istediği test kullanıcısı ve örnek sipariş hazır değil. İkisi de README'de "Bilinen eksikler"e yazıldı, kod değiştirilmedi.
- **Yapay zekanın hataları (yakalanan):** Rota sayısını önce 35 yazdı, dosyalar sayılınca 34 olduğu görüldü. README'deki API testi sayısı eskiydi (41 → 42).
- **Doğrulama:** Reponun temiz kopyasında `npm install`, `typecheck`, `api:test` (42/42), `nuxt build` ve `nuxt generate` başarılı (`.env.example` değerleriyle, Firebase ayarsız). Kopyada site tarayıcıda açılmadı.

## #21: Open Graph etiketleri, test kullanıcısı ve örnek sipariş
- **Tarih:** 20.12.2026
- **Amaç:** Adım 19'da bulunan iki ödev eksiğini kapatmak
- **İstem (özet):** "Eksikleri tamamla"
- **Çıktı:** Herkese açık tüm sayfalarda Open Graph başlığı ve açıklaması; ortak etiketler (`og:url`, `og:type`, `og:locale`, `og:site_name`) `app.vue`'da. `npm run seed:emulator` ve `npm run seed`: test kullanıcısı, adres ve örnek sipariş.
- **Kararlar:**
  - Betik yönetici yetkisiyle değil kullanıcının oturumuyla yazar; gizli servis anahtarı gerekmez ve güvenlik kuralları geçerli kalır.
  - Yeniden çalıştırılınca ikinci sipariş açmaz. Yalnızca emülatörün uydurma şifresi repodadır; gerçek projenin değerlerini öğrenci `.env`'e yazar.
  - Görseller SVG olduğu ve sosyal ağlar SVG önizlemeyi genelde göstermediği için genel bir `og:image` eklenmedi; ürün sayfasındaki duruyor.
- **Önceden kalan, düzeltilen sorun:** Terimsiz `/arama` sayfasının açıklaması `"" için …` diye başlıyordu.
- **Doğrulama:** typecheck ve ayrı kopyada `nuxt build` başarılı. 19 adresin sunucu HTML'inde 6 etiket de var. Emülatörde betik iki kez çalıştırıldı, boş ayarda anlaşılır hata verdi; tarayıcıda test kullanıcısıyla giriş, sipariş listesi ve detayı, adres görüldü. Hidrasyon uyarısı yok. Gerçek Firebase projesinde çalıştırılmadı.
- **Sonradan (20.12.2026):** Öğrenci betiği gerçek Firebase projesinde çalıştırdı; örnek siparişi, ödeme adımlarıyla yeni sipariş vermeyi ve yorum yazıp düzenlemeyi sitede kendisi denedi, sorun çıkmadı.

## #22: Video metni ve akış provası (Adım 20)
- **Tarih:** 20.12.2026
- **Amaç:** Demo videosunun çekim planını hazırlamak ve ana akışı çekimden önce denemek
- **İstem (özet):** "Videoya geç", "bonus yapmayacağım videodan devam"
- **Çıktı:** `VIDEO_PLANI.md`: 5 dakikalık çekim sırası, konuşma metni, savunma soruları.
- **Yapay zekanın hataları (provada yakalanan):** Metinde ödeme adımındaki kullanım koşulları kutusu yoktu, sipariş bu yüzden onaylanmadı. Seçilen örnek üründe indirim olmadığı için anlatılan indirim kutusu görünmüyordu → indirimli ve varyantlı "Küçük Tavşan" seçildi.
- **Doğrulama:** Yerel emülatörde arama → ürün → sepet → giriş penceresi → adres → kargo → havale → onay → Siparişlerim, hızlı önizleme, favori ve 404 tarayıcıda denendi. Akış ilk seçilen ürünle tamamlandı; yeni ürünün sayfası, önizlemesi ve favoriye eklenmesi ayrıca görüldü.

## #23: Tek adresten çalışan canlı ortam hazırlığı
- **Tarih:** 22.12.2026
- **Amaç:** Projenin terminal açmadan, tek bağlantıyla açılabilmesi için hazırlık
- **İstem (özet):** "Projemi tek linkle girilen bir şeye dönüştürebilir miyiz"
- **Çıktı:** `scripts/canli.mjs` (`npm run canli:build`, `npm run canli:start`), `/api/**` vekil kuralı, `render.yaml`.
- **Kararlar:** Site ve API tek serviste çalışır; ikinci sunucu ve CORS ayarı gerekmez. Ödev belgesinin telif notu "yayımlanmaz" dediği için yayın yapılmadı, hocaya sorulacak.
- **Doğrulama:** Ayrı kopyada typecheck ve derleme başarılı; tek adres üzerinden 13 adres beklenen kodu verdi, `api:test` 42/42, ürün sepete eklendi. Hidrasyon uyarısı yok. Firebase ayarsız denendi; giriş ve sipariş bu kurulumda, betikler de Render'da denenmedi.

## #24: Gerçek fotoğraflı ürün görselleri
- **Tarih:** 23.12.2026
- **Amaç:** Hocanın "sitedeki resimleri veya benzerlerini alın" isteğine uymak
- **İstem (özet):** "Benzer görseller", veri sayısı değişmesin
- **Çıktı:** Kitap kapağı, kırtasiye, hobi, kategori, kampanya ve banner görsellerinde CC0 fotoğraflar. `server-api/scripts/photos.ts` ürün adını fotoğrafla eşler; üç kapak düzeni var. Kaynak listesi `photos/kaynaklar.json`.
- **Kararlar:** Orijinal kapaklar alınmadı: ürünler kurmaca, site herkese açık. Fotoğraflar SVG içine gömüldü; dosya adları değişmediği için `server-api/data` ve eski siparişler etkilenmedi. Yazar ve yayınevi görselleri çizim kaldı (kurmaca kişilere gerçek yüz konmadı).
- **Yapay zekanın hataları (yakalanan):** Commons aramasına çok hızlı istek atıp sınıra takıldı; arama yerine kategori listesi indirilip yerelde tarandı. WebP bir dosyayı JPEG sandı, kapak siyah çıktı.
- **Doğrulama:** `api:test` 42/42, typecheck başarılı, `server-api/data` değişmedi. Ana sayfa, kategori, kategoriler ve ürün sayfası tarayıcıda görüldü; konsolda hata veya hidrasyon uyarısı yok.
