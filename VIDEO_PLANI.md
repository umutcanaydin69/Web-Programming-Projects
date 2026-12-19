# Demo Videosu: Çekim Planı ve Konuşma Metni

Ödev belgesi **3–5 dakika** istiyor: hedef site ile yan yana karşılaştırma ve ana akış (arama → ürün → sepet → ödeme → sipariş). Aşağıdaki metin 5 dakikaya göredir. Hoca 7,5 dakikaya izin verdiyse sondaki ek bölümler eklenir.

Metni ezberleme, kendi cümlelerinle söyle. `[…]` yerlerini sen doldur.

## Çekimden önce

- [ ] İki terminal açık: `npm run api` ve `npm run dev`
- [ ] Test hesabıyla bir kez giriş yap, **sepeti ve favorileri boşalt**, kayıtlı adresin durduğunu gör, sonra **çıkış yap**
- [ ] Çekilecek sayfaları bir kez gez (geliştirme sunucusu ilk açılışta yavaştır)
- [ ] Tarayıcı: yeni profil veya gizli pencere, %100 yakınlaştırma, yer imleri gizli, şifre kaydetme önerisi kapalı
- [ ] Sekmeler sırayla: 1) bkmkitap.com 2) `localhost:3000` 3) `view-source:http://localhost:3000/urun/kucuk-tavsan` 4) `view-source:http://localhost:3000/sepet`
- [ ] VS Code'da açık dosyalar: `components/molecules/SearchBar.vue`, `components/organisms/ProductCard.vue`, `nuxt.config.ts`, `middleware/auth.ts`, `firestore.rules`, `AI-LOG.md`
- [ ] Altta çıkan siyah Nuxt DevTools düğmesi görünmesin: `nuxt.config.ts`'te `devtools: { enabled: false }` yap, çekimden sonra geri al
- [ ] **`.env` kapalı**, Firebase konsolu ekranda değil; şifre yazarken göz simgesine basma
- [ ] Bildirimler kapalı, kayıt 1080p, 10 saniyelik ses denemesi yapıldı

## Çekim (5 dakika)

### 1. Giriş · 0:00–0:20
**Ekran:** Klonun ana sayfası

> Merhaba, ben [ad soyad]. Web Programlama dönem projem, bkmkitap.com'un eğitim amaçlı ön yüz klonu. Bu siteyi [kendi nedenin] için seçtim. Projede Nuxt 3, TypeScript, Pinia, kendi Express API'm ve Firebase var.

### 2. Yan yana karşılaştırma · 0:20–1:05
**Ekran:** İki pencere yan yana. Ana sayfa → kategori (klonda `/kategori/masal`) → indirimli bir ürün (klonda `/urun/kucuk-tavsan`). Sonra klonu mobil genişliğe daralt.

> Solda gerçek site, sağda benim projem. Üst menü, arama, ürün kartları ve renkler hedef siteye göre yapıldı. Kategori sayfasında filtreler solda, ürün sayfasında indirim kutusu ve sepete ekleme aynı düzende. Logo, kapak görselleri ve metinler kopyalanmadı; ürünler kurmaca, görseller üretilmiş. Ekran daralınca menü çekmeceye, filtreler panele dönüşüyor ve altta sekme çubuğu çıkıyor.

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

### 5. Mimari · 3:15–4:15
**Ekran:** VS Code, sonra iki kaynak sekmesi

| Göster | Söyle |
|---|---|
| `components/` klasörleri, `SearchBar.vue`, `ProductCard.vue` | Bileşenler Atomic Design'a göre ayrıldı. `SearchBar` bir molekül: atomları birleştirir, store'a erişmez. `ProductCard` bir organizma: sepet ve favori composable'larını kullanır. |
| `nuxt.config.ts` → `routeRules` | Render modları tek yerde. Katalog SSR, bilgi sayfaları SSG, sepet ve hesap CSR. |
| Ürün ve sepetin kaynak sekmeleri | Ürün sayfasının kaynağında içerik hazır geliyor, sepetinki neredeyse boş; onu tarayıcı dolduruyor. |
| `middleware/auth.ts` | Az önceki giriş penceresini bu middleware açtı. |
| `firestore.rules` → `orders` | Kullanıcı yalnızca kendi siparişini okuyabilir, tutarını sonradan değiştiremez. |

### 6. Yapay zeka · 4:15–4:45
**Ekran:** `AI-LOG.md`, #8 ve #11 kayıtları

> Kodun büyük bölümünü Claude Code ile yazdım. Kurallar AGENTS.md'de, süreç AI-LOG'da. İki örnek: Sepeti erken geri yüklediği için sunucu ile tarayıcının HTML'i uyuşmadı; geri yükleme hidrasyon sonrasına taşındı. Ürün sayfasında da tip denetiminden geçen ama sayfayı 500 hatasına düşüren bir kod yazdı; bunu ancak tarayıcı gösterdi.

### 7. Kapanış · 4:45–5:00
**Ekran:** README'deki asgari gereksinim tablosu

> Asgari sayıların hepsi karşılandı. Bilinen eksikler README'de; en önemlisi, sipariş tutarının sunucuda değil tarayıcıda hesaplanması. Dinlediğiniz için teşekkürler.

## Süre 7,5 dakikaysa eklenecekler

| Nereye | Süre | İçerik |
|---|---|---|
| 3'ten sonra | 45 sn | Kategori sayfasında yayınevi filtresi ve sıralama; adres çubuğunda sorgunun değişmesi, geri tuşu |
| 4'e | 40 sn | Hesabım: adres penceresi, sipariş iptali, ürüne yorum yazma |
| 5'e | 45 sn | `localhost:3001/api/products?sort=price-asc&limit=3` yanıtı ve `types/` klasörünün API ile ortak kullanımı |
| 6'ya | 20 sn | AI-LOG #6: PowerShell'in Türkçe karakterleri bozması ve `AGENTS.md`'ye eklenen kural |

## Çekim ipuçları

- Bölümleri ayrı ayrı kaydet; hata olunca yalnızca o bölümü yeniden çek.
- 3. bölüm sipariş oluşturur ve sepeti boşaltır. Tekrar çekeceksen çıkış yapıp baştan başla.
- 5 dakikayı aşarsan önce 4. bölümü, sonra yorumlara kaydırmayı kısalt. 2. ve 3. bölümler ödevde zorunlu.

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
