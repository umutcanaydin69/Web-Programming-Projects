# Demo Videosu: Çekim Planı ve Konuşma Metni

Ödev belgesi **3–5 dakika** istiyor: hedef site ile yan yana karşılaştırma ve ana akış (arama → ürün → sepet → ödeme → sipariş). Hoca sonradan kodların da arayüzle birlikte gösterilmesini istedi (22.12.2026); 5. bölüm buna göre genişledi ve metin yaklaşık 6,5 dakika oldu.

Metni ezberleme, kendi cümlelerinle söyle. `[…]` yerlerini sen doldur.

## Çekimden önce

- [ ] İki terminal açık: `npm run api` ve `npm run dev`
- [ ] Test hesabıyla bir kez giriş yap, **sepeti ve favorileri boşalt**, kayıtlı adresin durduğunu gör, sonra **çıkış yap**
- [ ] Çekilecek sayfaları bir kez gez (geliştirme sunucusu ilk açılışta yavaştır)
- [ ] Tarayıcı: yeni profil veya gizli pencere, %100 yakınlaştırma, yer imleri gizli, şifre kaydetme önerisi kapalı
- [ ] Sekmeler sırayla: 1) bkmkitap.com 2) `localhost:3000` 3) `view-source:http://localhost:3000/urun/kucuk-tavsan` 4) `view-source:http://localhost:3000/sepet`
- [ ] VS Code'da açık dosyalar: `stores/cart.ts`, `components/organisms/AppHeader.vue`, `components/organisms/ProductCard.vue`, `components/molecules/CartLineItem.vue`, `pages/sepet.vue`, `layouts/checkout.vue`, `AI-LOG.md`
- [ ] Altta çıkan siyah Nuxt DevTools düğmesi görünmesin: `nuxt.config.ts`'te `devtools: { enabled: false }` yap, çekimden sonra geri al
- [ ] **`.env` kapalı**, Firebase konsolu ekranda değil; şifre yazarken göz simgesine basma
- [ ] Bildirimler kapalı, kayıt 1080p, 10 saniyelik ses denemesi yapıldı

## Çekim (6,5 dakika)

### 1. Giriş · 0:00–0:20
**Ekran:** Klonun ana sayfası

> Merhaba, ben [ad soyad]. Web Programlama dönem projem, bkmkitap.com'un eğitim amaçlı ön yüz klonu. Bu siteyi [kendi nedenin] için seçtim. Projede Nuxt 3, TypeScript, Pinia, kendi Express API'm ve Firebase var.

### 2. Yan yana karşılaştırma · 0:20–1:05
**Ekran:** İki pencere yan yana. Ana sayfa → kategori (klonda `/kategori/masal`) → indirimli bir ürün (klonda `/urun/kucuk-tavsan`). Sonra klonu mobil genişliğe daralt.

> Solda gerçek site, sağda benim projem. Üst menü, arama, ürün kartları ve renkler hedef siteye göre yapıldı. Kategori sayfasında filtreler solda, ürün sayfasında indirim kutusu ve sepete ekleme aynı düzende. Logo, kapak görselleri ve metinler kopyalanmadı; ürünler kurmaca, kapaklarda serbest lisanslı fotoğraflar kullandım. Ekran daralınca menü çekmeceye, filtreler panele dönüşüyor ve altta sekme çubuğu çıkıyor.

### 3. Ana akış · 1:05–2:50
**Ekran:** Klon tam ekran, oturum kapalı

| Yap | Söyle |
|---|---|
| Aramaya `tavsan` yaz, öneriden **Küçük Tavşan**'ı seç | Arama Türkçe karakter istemiyor. Öneriler, yazmayı bırakınca API'den geliyor. |
| **Ciltli**'yi seç, sayfayı yorumlara kaydırıp geri dön | Varyant seçince fiyat 60 TL artıyor. Altta yorumlar ve benzer ürünler var. |
| **Sepete Ekle** | Mini sepet açılıyor. Misafirin sepeti tarayıcıda saklanıyor. |
| Sepete git → **Ödemeye Geç** | Giriş yapmadım; sayfadan atılmıyorum, giriş penceresi açılıyor. |
| Test hesabıyla giriş yap | Girişte misafir sepeti hesaptaki sepetle birleşiyor. |
| Kayıtlı adres → **Kargoya Geç** → Standart (300 TL üstü ücretsiz) → **Ödemeye Geç** | Üç adımlı ödeme. Bir adım tamamlanmadan sonrakine geçilemiyor. |
| **Havale / EFT** → **kullanım koşulları kutusunu işaretle** → **Siparişi Onayla** | Ödeme simüle. Kartla ödeseydim numaranın yalnızca son dört hanesi saklanırdı. |
| Onay sayfası → alttaki **Siparişlerim** düğmesi | Sipariş Firestore'a yazıldı ve hesabımda görünüyor. |

### 4. Diğer pencereler · 2:50–3:15
**Ekran:** `/kategori/masal`: fareyi karta getir, göz simgesiyle hızlı önizleme → Esc → favori kalbi → `localhost:3000/olmayan-sayfa`

> Ürünü sayfasına gitmeden önizleyebiliyorum ve favoriye ekleyebiliyorum. Olmayan adreste 404 sayfası çıkıyor.

### 5. Kod ve arayüz birlikte · 3:15–5:45
Hoca kodla arayüzün birlikte gösterilmesini istiyor: hangi store ve molekül var, hangi sayfa ve layout'ta kullanılıyor.

**Ekran:** Solda VS Code, sağda klon (Win + ← / Win + →). Her satırda önce kodu, sonra arayüzdeki karşılığını göster. Dosyaya hızlı gitmek için **Ctrl + P**, kullanıldığı yerleri göstermek için **Ctrl + Shift + F** ile `<CartLineItem` ara.

**5a. Pinia store'ları (60 sn)**

> Altı Pinia store'um var: cart, favorites, catalog, auth, checkout ve ui.

| Store | Kodda göster | Arayüzde göster | Söyle |
|---|---|---|---|
| `cart` | `stores/cart.ts` → `count`, `subtotal`, `add`; sonra `AppHeader.vue` ve `CartSummary.vue` | Sepete ürün ekle: üst menüdeki sayı ve `/sepet`teki toplam değişir | Üst menü, mini sepet ve sepet sayfası aynı store'u okuyor; biri değişince hepsi güncelleniyor. |
| `favorites` | `stores/favorites.ts`, `pages/hesabim/favorilerim.vue` | Karttaki kalp, üst menüdeki sayı | Favoriler kartta, üst menüde ve favorilerim sayfasında kullanılıyor. |
| `catalog` | `stores/catalog.ts` → `ensureCategories` | Mega menü, `/kategoriler` | Kategori ağacı bir kez çekiliyor, menü ve kategoriler sayfası paylaşıyor. |
| `auth` | `stores/auth.ts`, `middleware/auth.ts` | Hesabım menüsündeki ad | Oturum bilgisi; korumalı sayfaları ve hesap menüsünü besliyor. |
| `checkout` | `stores/checkout.ts`, `pages/odeme/kargo.vue` | Ödeme adımları | Seçilen adres, kargo ve ödeme yöntemi adımlar arasında burada taşınıyor. |
| `ui` | `stores/ui.ts` → `openQuickView`; `ProductCard.vue`; `app.vue` | Göz simgesi → önizleme | Kart store'a "aç" diyor, `app.vue`'daki pencere açılıyor. |

**5b. Moleküller ve kullanıldıkları yerler (60 sn)**

**Ekran:** `components/molecules/` klasörü, yanında `localhost:3000/bilesen-vitrini/molekuller`

> 37 molekülüm var. Atomları birleştiriyorlar, store'a erişmiyorlar; veriyi prop ile alıp olayı emit ile bildiriyorlar. En önemlilerini kullanıldıkları yerle göstereyim.

| Molekül | İçindeki atomlar | Kullanıldığı yer (kod → arayüz) |
|---|---|---|
| `SearchBar` | `AppInput`, `AppButton`, `AppSpinner` | `AppHeader.vue` → üst menüdeki arama |
| `CartLineItem` | `AppImage`, `AppLink`, `AppPrice`; ayrıca `QuantitySelector` molekülü | `MiniCartDrawer.vue`, `pages/sepet.vue`, `CheckoutSummary.vue`, `OrderDetails.vue` → mini sepet, sepet, ödeme özeti, sipariş detayı |
| `QuantitySelector` | `AppIcon` | `ProductBuyBox.vue`, `CartLineItem.vue` → ürün sayfası ve sepetteki adet |
| `ProductPrice` | `AppPrice` | `ProductCard.vue`, `ProductBuyBox.vue` → kart ve ürün sayfası |
| `ModalDialog` | `AppIcon` | `LoginModal`, `QuickViewModal`, `AddressFormModal` → üç pencere |
| `StepIndicator` | `AppIcon` | `layouts/checkout.vue` → ödeme adımları |

> CartLineItem'ı bir kez yazdım, dört yerde kullandım. Organizmalar bu molekülleri store'a bağlıyor: ProductCard sepet ve favoriyi composable'lar üzerinden kullanıyor.

**5c. Layout'lar ve sayfalar (30 sn)**

| Layout | Kullanan sayfalar |
|---|---|
| `default` | Ana sayfa, kategori, ürün, sepet, bilgi sayfaları |
| `auth` | `/giris`, `/uye-ol`, `/sifremi-unuttum` |
| `account` | `/hesabim` ve alt sayfaları |
| `checkout` | `/odeme/*`, `/siparis-onay/:id` |

> Dört layout'um var, şablon görevini bunlar görüyor. `pages/hesabim.vue`'daki tek satır, bütün hesap sayfalarını `account` layout'una bağlıyor. `ProductListing` organizması da kategori, arama, çok satanlar, yayınevi, yazar ve kampanya sayfalarında ortak.

Süre kalırsa: `nuxt.config.ts` → `routeRules` ve ürün ile sepetin kaynak sekmeleri (SSR / CSR farkı).

### 6. Yapay zeka · 5:45–6:15
**Ekran:** `AI-LOG.md`, #8 ve #11 kayıtları

> Kodun büyük bölümünü Claude Code ile yazdım. Kurallar AGENTS.md'de, süreç AI-LOG'da. İki örnek: Sepeti erken geri yüklediği için sunucu ile tarayıcının HTML'i uyuşmadı; geri yükleme hidrasyon sonrasına taşındı. Ürün sayfasında da tip denetiminden geçen ama sayfayı 500 hatasına düşüren bir kod yazdı; bunu ancak tarayıcı gösterdi.

### 7. Kapanış · 6:15–6:30
**Ekran:** README'deki asgari gereksinim tablosu

> Asgari sayıların hepsi karşılandı. Bilinen eksikler README'de; en önemlisi, sipariş tutarının sunucuda değil tarayıcıda hesaplanması. Dinlediğiniz için teşekkürler.

## 7,5 dakikaya kadar yer kalırsa (en fazla biri)

| Nereye | Süre | İçerik |
|---|---|---|
| 3'ten sonra | 45 sn | Kategori sayfasında yayınevi filtresi ve sıralama; adres çubuğunda sorgunun değişmesi, geri tuşu |
| 4'e | 40 sn | Hesabım: adres penceresi, sipariş iptali, ürüne yorum yazma |
| 5'e | 45 sn | `localhost:3001/api/products?sort=price-asc&limit=3` yanıtı ve `types/` klasörünün API ile ortak kullanımı |
| 6'ya | 20 sn | AI-LOG #6: PowerShell'in Türkçe karakterleri bozması ve `AGENTS.md`'ye eklenen kural |

## Çekim ipuçları

- Bölümleri ayrı ayrı kaydet; hata olunca yalnızca o bölümü yeniden çek.
- 3. bölüm sipariş oluşturur ve sepeti boşaltır. Tekrar çekeceksen çıkış yapıp baştan başla.
- Süreyi kısaltman gerekirse önce 4. bölümü, sonra yorumlara kaydırmayı kısalt. 2., 3. ve 5. bölümler zorunlu.

## Savunmada sorulabilecekler

| Soru | Nereye bak |
|---|---|
| Neden bu sayfa SSR, şu sayfa CSR? | README "Sayfalar ve render modları" |
| Sepet yenilemede nasıl korunuyor? | `stores/cart.ts`, `plugins/persisted-state.client.ts` |
| Girişte sepetler nasıl birleşiyor? | `utils/cloud-sync.ts` |
| Başkasının siparişi neden görünmez? | `firestore.rules` |
| Yeni bir API ucu nasıl eklenir? | `server-api/src/routes/`, `server-api/src/index.ts` |
| Filtreler neden adres çubuğunda? | `composables/useListingQuery.ts` |
| Canlı küçük değişiklik | `assets/css/_tokens.scss` (renk), `stores/cart.ts` (`FREE_SHIPPING_THRESHOLD`) |
