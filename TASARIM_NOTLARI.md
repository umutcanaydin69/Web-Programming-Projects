# Tasarım Notları: bkmkitap.com incelemesi

> 19.12.2026 tarihinde sitenin herkese açık sayfaları tarayıcıda **görsel referans** olarak incelendi.
> Renk/font/ölçü değerleri tarayıcının hesaplanmış stillerinden okundu. Logo, görsel ve metin **kopyalanmadı**; API'ye istek atılmadı.
> Tokenlar: `assets/css/_tokens.scss` · Mixin'ler: `assets/css/_mixins.scss`

## Genel görünüm
- **Font:** Poppins (400/500/600/700). Gövde 13px, `#373738`.
- **Marka rengi:** kırmızı `#e30613`. Butonlar, aktif menü, indirim yüzdeleri, ikon çizgileri, rozetler.
- **İndirim/kazanç:** yeşil `#43b54c` (ürün detaydaki indirim kutusu), koyu yeşil `#16803b` (sabit alt bar fiyatı).
- **Zemin:** beyaz; footer `#f9f9f9`. Kenarlıklar çok açık gri `#f0f0f0`.
- Yuvarlak, "yumuşak" görünüm: ürün kartları **30px** radius + gölge, header butonları kare ve gölgeli.

## Header (masaüstü, ~118px)
- **Üst satır:** solda logo (kırmızı, altında küçük slogan) · "kategoriler" ızgara ikonu + aşağı ok butonu (mega menüyü açar, açıkken kırmızı zemin) · arama kutusu (55px yükseklik, solda büyüteç, placeholder "Yazar, kitap adı veya ISBN ara") · sağda 3 kare ikon butonu (55×55, gölgeli): **Favoriler (kalp)**, **Hesap (kullanıcı)**, **Sepet** (sağ üstte kırmızı yuvarlak adet rozeti).
- **Alt satır:** BÜYÜK HARF, 12px, 500 ağırlık kategori menüsü; öğeler arasında ince kırmızı dikey ayraçlar. En sağdaki öğe ("Çok Satanlar") **kırmızı zemin, beyaz yazı, alt kenarı kurdele/bayrak şeklinde**.
- **Mega menü (ızgara butonu):** header'ın altında açılan beyaz, alt köşeleri yuvarlak panel; dikey kategori listesi + "Tüm Kategoriler", "Yayınevi Listesi", "Yazar Listesi" bağlantıları.
- Kaydırınca header sabit kalır (alt menü satırı gizlenir).

## Header (mobil)
- Solda hamburger (kırmızı) · ortada logo · sağda hesap ve sepet ikonları (rozetli).
- Altında tam genişlikte arama kutusu.
- **Alt sekme çubuğu (sabit):** Anasayfa · Siparişlerim · Favoriler · Sepet · Hesabım (kırmızı ikon + etiket; aktif sekme gri zemin).
- **Mobil menü:** soldan kayan çekmece, karartılmış arka plan, kategoriler BÜYÜK HARF + sağda kırmızı `›` oku, sağ üstte X.

## Ana sayfa (yukarıdan aşağı)
1. **Hero slider:** tam genişlik banner, sol/sağ beyaz yuvarlak ok butonları.
2. **Ödüllü kitaplar şeridi:** 8 açık gri kutucuk (radius ~16px), logo + alt başlık (Nobel, Pulitzer vb.). Bunlar kampanya/liste sayfalarına gider.
3. **Sekmeli ürün vitrini:** sekmeler (ör. "İlgi Görenler", "Yeni Çıkan", "Eğitim…"). Aktif sekme kırmızı zemin + beyaz yazı, eğri kenarlı. Altında ortadaki kart büyütülmüş, **coverflow** tarzı kart kaydırıcı ve nokta (dot) sayfalama.
4. **Geniş kampanya bannerı.**
5. **Yayınevi logoları kaydırıcısı:** beyaz, gölgeli, yuvarlak kutucuklar.
6. **Kampanya kartları kaydırıcısı:** 3'lü banner kartları + nokta sayfalama.
7. **Tematik koleksiyon kartları** (4'lü, yuvarlak köşeli görsel kartlar).
8. **Avantajlar şeridi:** kırmızı çerçeveli yuvarlak kutu, ikon + kısa metin (çeşit, taksit, ödeme seçenekleri).
9. **SEO metni** (ikon + başlık + paragraf) + yanında mobil uygulama kutusu (kırmızı başlık).
10. **Footer.**

## Ürün kartı
- Beyaz, **radius 30px**, gölge `0 2px 7px rgba(0,0,0,.3)`, iç boşluk 15px.
- Sırasıyla: kapak görseli (dikey, ortalı) · 5 yıldız (kırmızı) · ürün adı (kalın, ortalı, 2 satır) · yayınevi · yazar (kalın) · eski fiyat (gri, üstü çizili) + **kırmızı indirim yüzdesi** (`%40`) · **tam genişlik kırmızı fiyat butonu** (beyaz yazı, radius 4px, 34px).
- Masaüstü listelemede 4 sütun, mobilde 2 sütun.

## Kategori / listeleme sayfası
- Breadcrumb (gri, küçük, kırmızı `›` ayraç).
- **Sol filtre paneli:** daraltılabilir gruplar (başlık + kırmızı `^`): Kategoriler (aktif kategori kırmızı, alt kategoriler liste), **Marka** (= yayınevi; arama kutulu, kaydırılabilir checkbox listesi), **Model** (= yazar; aynı yapı). Altta beyaz-kırmızı çerçeveli "Filtreyi Uygula" butonu.
- Üst bar: sıralama açılır menüsü (kırmızı ok) · "Satıştakiler" checkbox'ı · sağda toplam ürün sayısı.
- Sağ altta kırmızı yuvarlak "yukarı çık" butonu.
- **Mobil:** sayfa başlığı ortada büyük; altında "Filtre" ve "Sıralama" butonları yan yana. Filtre paneli çekmece olarak açılır.

## Ürün detay
- Breadcrumb · solda büyük kapak görseli (+ yayınevi küçük logoları) · sağda:
  - Ürün adı (H1, ~30px, 700) · yayınevi (link) · yazar (link, kalın, büyük) · sarı yıldızlar · sağda "Yorum Yap" (kırmızı çerçeveli küçük buton)
  - "Üretici liste fiyatı" (küçük kırmızı etiket) + eski fiyat üstü çizili · **büyük siyah fiyat**
  - Sağda **yeşil indirim kutusu:** üstte `%40 indirim`, ortada "Kazancınız" + tutar, altta puan bilgisi
  - "Alışveriş listeme ekle" (kalp ikonlu link)
  - ADET etiketi + `− 1 +` adet seçici · yanında **büyük kırmızı "SEPETE EKLE"** (42px, kalın, büyük harf)
  - Özellik tablosu (3 sütun): tür, kapak, sayfa sayısı, ISBN, basım yılı, kâğıt tipi
  - Satış rakamları kutusu (kırmızı çerçeve)
- Altında ürün açıklaması (beyaz yuvarlak kutu).
- **Yorumlar bölümü:** ikon + "Yorumlar (sayı)" · sıralama select · kırmızı "Yorum Yap" butonu. Her yorum: renkli yuvarlak baş harf avatarı, ad (maskeli), tarih, metin; sağda sarı yıldızlar + beğen/beğenme sayaçları.
- **Sabit alt bar** (kaydırınca): küçük kapak, yayınevi + ad, yeşil fiyat, geniş kırmızı "SEPETE EKLE".

## Mini sepet (çekmece)
- Sağdan açılan beyaz panel (~420px). Sol üstte kırmızı X.
- Ortada kırmızı sepet ikonu + "Sepetim" başlığı.
- Boşken: boş sepet mesajı + tam genişlik kırmızı "SEPETE GİT" butonu.

## Giriş / Kayıt
- Ortalanmış beyaz kutu (ince kenarlık).
- Üstte sekmeler: **ÜYE GİRİŞİ** (aktif, kırmızı + kırmızı alt çizgi) | ÜYE KAYIT.
- İkinci seviye seçim: "E-posta ile giriş" (kırmızı çerçeveli, aktif) | "Telefon ile giriş" (gri, pasif).
- Input'lar: açık gri kenarlıklı, 55px. Şifre alanında göz ikonu.
- "Beni hatırla" checkbox + sağda "Şifremi unuttum".
- Tam genişlik kırmızı "GİRİŞ YAP" · altında sosyal giriş butonları (bizde yalnızca Google, isteğe bağlı).

## 404
- Solda başlık + açıklama + kırmızı "ANA SAYFAYA DÖN" butonu (ev ikonlu); sağda büyük kırmızı "404" ve gri çizim (biz kendi basit SVG'mizi çizeceğiz).

## Kampanyalar sayfası
- Üstte 4 büyük sekme butonu (ikon + başlık): aktif olan kırmızı dolgu, diğerleri kırmızı çerçeve.
- Altında alt alta geniş kampanya bannerları.

## Footer
- Zemin `#f9f9f9`. 4 bağlantı sütunu, başlıkları BÜYÜK HARF, kalın: **Kategoriler · Önemli Bilgiler · Hızlı Erişim · Üye**.
- Sağda sosyal medya ikonları (kırmızı yuvarlak, beyaz ikon), e-posta ve müşteri hizmetleri satırı, ödeme logoları.

## Sayfa envanterine eklenenler (incelemeden çıktı)
| Rota | Neden |
|---|---|
| `/cok-satanlar` | Menüde ayrı öğe (kurdele vurgulu) |
| `/yayinevleri` | Mega menüde "Yayınevi Listesi" |
| `/yazarlar` | Mega menüde "Yazar Listesi" |
| `/kategoriler` | Mega menüde "Tüm Kategoriler" |
| `/magazalarimiz` (SSG) | Footer "Hızlı Erişim" |

**Organism'lere eklenenler:** `MobileTabBar` (alt sekme çubuğu), `StickyAddToCartBar`, `AdvantagesStrip`, `AwardStrip`, `PublisherLogoSlider`, `ScrollToTopButton`.
**Molecule'lere eklenenler:** `DiscountBox` (yeşil indirim kutusu), `TabSwitcher`, `SpecTable`.

## Kategori ağacı (örnek veride kullanılacak üst kategoriler)
Edebiyat · Çocuk · Eğitim / Okula Yardımcı · Sınavlara Hazırlık (KPSS vb.) · Tarih · Psikoloji · Sağlık · Gezi ve Rehber · Hobi & Oyuncak · Kırtasiye · Felsefe · Bilim
