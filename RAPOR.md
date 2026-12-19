# Proje Raporu: BKM Kitap Ön Yüz Klonu

**Ders:** Web Programlama · **Çalışma biçimi:** Bireysel · **Teslim:** 23.12.2026

## 1. Özet

Proje, bkmkitap.com'un eğitim amaçlı ön yüz klonudur. Ziyaretçi kitap arayıp filtreleyebilir, sepete ekleyebilir, üye olup üç adımlı (simüle) ödemeyle sipariş verebilir ve siparişini hesabından izleyebilir. Katalog verisi hazır araç kullanılmadan yazılan Express API'sinden, kullanıcıya özel veri Firebase'den gelir. Logo, görsel ve metin kopyalanmamış; 122 ürünlük kurmaca katalog bir üreteç betiğiyle oluşturulmuştur.

## 2. Karşılaşılan zorluklar

**Hidrasyon uyuşmazlığı.** Misafirin sepeti `localStorage`'da durur, ama sunucu bunu bilemez. Sepet sayfa açılırken geri yüklenince sunucunun ürettiği HTML ile tarayıcınınki ayrıştı ve konsolda uyarı çıktı. Geri yükleme, hidrasyonun bittiği ana (`app:suspense:resolve`) taşınarak çözüldü.

**Misafir sepetini hesapla birleştirmek.** Girişte yerel sepet ile Firestore'daki sepet birleşir. Adetler toplansaydı, yarıda kalıp tekrarlanan bir birleştirme adedi katlardı; bu yüzden büyük olan adet alınır. Yazılamayan değişiklik işaretlenir ve bağlantı gelince yeniden denenir.

**Siparişin bir kez oluşması.** Firestore'un normal yazması, bağlantı yokken işlemi sıraya alır: kullanıcı hata görür, sipariş ise sonradan oluşabilir. Sipariş bu nedenle transaction ile yazılır. Sipariş numarası da yeniden denemede değişmez, böylece yanıtı kaybolan istek ikinci sipariş açmaz.

**Güvenlik kuralları.** İstemci kodu değiştirilebildiği için yetki denetimi `firestore.rules` içindedir. Kullanıcı yalnızca kendi verisine erişir, sipariş tutarı sonradan değişmez, bir ürüne tek yorum yazılır. Kurallar yerel emülatörde 60 kontrolle denendi.

**Windows'ta `nuxt generate`.** Komut `EPERM` hatasıyla duruyordu: `?page=` gibi sorgulu adresler ayrı sayfa sayılıp aynı dosyaya eşzamanlı yazılıyordu. Bu adresler ön üretimden çıkarıldı.

## 3. Yapay zekanın katkısı

Projede **Claude Code** kullanıldı. Kodun, örnek verinin ve belgelerin büyük bölümünü ajan yazdı. Çalışma 20 adımlık bir plana bölündü; her adım onayla başladı, kontrol edildi, küçük commit'lerle kaydedildi ve `AI-LOG.md`'ye işlendi. Ajanın uyması gereken kurallar (katman sınırları, `any` yasağı, telif, gizli anahtarlar) `AGENTS.md` dosyasındadır.

En çok yarar sağladığı konular:

- **Hız ve tutarlılık:** 99 bileşen aynı isimlendirme ve tip düzeniyle kısa sürede çıktı.
- **Tekrarlanabilir veri:** Ürünler elle yazılmadı; sabit tohumlu üreteç her seferinde aynı veriyi verir.
- **Sınır durumları:** Yarıda kesilen istek, oturum düşmesi ve dışarı yönlendiren `redirect` adresi gibi durumlar plana eklendi ve denendi.

## 4. Yapay zekanın yetersiz kaldığı noktalar

- **Tip denetiminden geçen ama çalışmayan kod.** Bir yorum satırına yazdığı kapanış `script` etiketi ürün sayfasını 500 hatasına düşürdü. `typecheck` bunu yakalamadı, sorun ancak sayfa tarayıcıda açılınca görüldü.
- **Dosya bozma.** Dosyayı PowerShell ile düzenleyince Türkçe karakterler bozuldu. Dosya git'ten geri alındı ve bu yöntem `AGENTS.md`'de yasaklandı.
- **Görsel sonucu öngörememe.** Mobilde taşan içerik, üst üste binen yazılar ve gereğinden büyük kapak görseli ancak ekranda fark edildi. Bir taşma, ölçüm 0 gösterdiği hâlde ekran görüntüsünde ortaya çıktı.
- **Kendi planından sapma.** Kampanya bağlantısını plandaki `/kampanyalar/:slug` yerine `/kampanya/:slug` yazdı; bazı kodları ortak işlev yapmak yerine kopyaladı.
- **Yanlış teşhis.** Çalışan kodu hatalı sandığı oldu: bildirimlerin kapanmaması, arka plandaki test penceresinde animasyonların durmasından kaynaklanıyordu.

Buradan çıkan ders, üretilen kodun derlenmesinin yeterli olmadığıdır. Her adımda tip denetimine ek olarak sayfanın tarayıcıda açılması ve hata durumlarının bilerek oluşturulması gerekti.

## 5. Sonuç ve sınırlar

Ödevdeki asgari bileşen, sayfa, store, rota ve API sayıları karşılandı; ayrıntılı tablo `README.md`'dedir. Başlıca sınırlar şunlardır: sipariş tutarı tarayıcıda hesaplanır (gerçek bir mağazada sunucu hesaplamalıdır), aynı hesabın iki cihazı arasında canlı eşitleme yoktur, sipariş durumunu ilerletecek yönetim ekranı yapılmamıştır. Üyelik ve sipariş akışı yerel Firebase emülatöründe ayrıntılı, gerçek Firebase projesinde temel akışlarıyla denenmiştir.
