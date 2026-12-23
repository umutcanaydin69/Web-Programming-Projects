/**
 * Üretilen görsellerin içine gömülen serbest lisanslı (CC0 / kamu malı) fotoğraflar.
 * Dosyalar `photos/` klasöründedir: `<anahtar>.jpg` dikey (kapak), `<anahtar>-genis.jpg` yatay (kategori, banner).
 * Kaynak ve lisans listesi: photos/kaynaklar.json
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const PHOTO_DIR = join(dirname(fileURLToPath(import.meta.url)), 'photos')

/** İlk eşleşen kural geçerlidir. Birden çok fotoğraf varsa sırayla kullanılır, benzer kitaplar aynı görünmez. */
const TITLE_RULES: Array<[RegExp, string[]]> = [
  [/Mektuplar/, ['mektup', 'mektup2']], [/Kış/, ['kis', 'kis2']], [/Köprü/, ['kopru2', 'kopru']],
  [/Bahçe Partisi/, ['balon']], [/Bahçe/, ['bahce', 'bahce2']], [/Son Şehir/, ['sehir']], [/Uzak Saat|Zamanı Yönetmek/, ['saat']],
  [/Pencere/, ['pencere']], [/Tren/, ['tren']], [/Yağmur/, ['yagmur']], [/Kıyıda/, ['kiyi']], [/Akşamüstü/, ['aksam', 'bank']],
  [/Gün Batımı/, ['aksam']], [/Toprak/, ['toprak']], [/Gökyüzü/, ['gokyuzu', 'gokyuzu2', 'dogus']], [/Bulut/, ['gokyuzu2']], [/Mavi Sesi/, ['dalga']],
  [/Yürümek|Orman/, ['patika']], [/Okumak/, ['okuma']], [/Beklemek/, ['bank']], [/Yazmak/, ['yazi']], [/Hatırlamak/, ['mevsim']],
  [/Tavşan/, ['tavsan', 'tavsan2']], [/Ejderha/, ['ejderha']], [/Ayıcık/, ['ayicik']], [/Kaplumbağa/, ['kaplumbaga']],
  [/Parkta/, ['park']], [/Yaz Tatili/, ['kiyi']], [/Kayıp Top/, ['top']],
  [/Hayvanlar/, ['hayvan']], [/Mevsimler/, ['mevsim']], [/Uzay|Evrenin|Yıldız/, ['uzay', 'uzay2']],
  [/Matematik/, ['matematik']], [/Fen Bilimleri/, ['fen']], [/Sosyal Bilgiler|Coğrafya|Dünya Haritası/, ['harita']], [/Kıtalar/, ['pusula']],
  [/İngilizce/, ['londra', 'londra2', 'ciltler']],
  [/KPSS Tarih/, ['antik']], [/Program Geliştirme/, ['plan', 'ders']], [/Güncel Bilgiler/, ['ders', 'kursun']], [/Öğrenme Psikolojisi/, ['salon', 'kutuphane']],
  [/Genel Kültür/, ['ciltler']], [/Lale/, ['lale']], [/Kervan/, ['kervan']], [/Ekonomi|Gündelik Hayat/, ['carsi']], [/Saray/, ['cami']],
  [/Orta Çağ/, ['kale']], [/Keşifler/, ['gemi']], [/Antik/, ['antik']],
  [/Sakin Zihin/, ['tas']], [/Alışkanlıklar/, ['kahve']], [/Yeniden Başlamak/, ['dogus']], [/Odaklanmak/, ['okuma']], [/Küçük Adımlar/, ['patika']],
  [/Belleğin/, ['mektup2', 'cepsaati']], [/İlişkilerin/, ['el']], [/Kararların/, ['pusula']],
  [/Dengeli/, ['sebze']], [/Akdeniz/, ['zeytinyagi']], [/Mutfak/, ['mutfak']], [/Yoga|Esneme/, ['yoga', 'yoga2']],
  [/Zamanın/, ['cepsaati', 'saat']], [/Beynin/, ['labirent']], [/Genlerin/, ['dna']], [/Felsefe/, ['sutun', 'antik']], [/Varlığa/, ['dogus', 'gokyuzu2']],
  [/Bavulumda/, ['tren', 'harita']], [/Ege/, ['ege']], [/Kapadokya/, ['kapadokya']], [/Gölge|Gece/, ['gece', 'sehir']],
  [/Planlayıcı/, ['plan']], [/Ajanda|Spiralli/, ['ajanda']], [/Defter/, ['defter', 'defter2']], [/Kurşun/, ['kursun']], [/Keçeli/, ['kalem']], [/Jel/, ['yazi', 'kalem']],
  [/Labirent/, ['satranc']], [/Küpü/, ['kup']],
]

const WIDE_PHOTOS: Record<string, string> = {
  edebiyat: 'okuma', roman: 'mektup', oyku: 'pencere', siir: 'gokyuzu', deneme: 'yazi',
  cocuk: 'ayicik', masal: 'tavsan', 'ilk-okuma': 'park', 'boyama-ve-etkinlik': 'kalem',
  egitim: 'ders', 'okula-yardimci': 'matematik', 'yabanci-dil': 'londra',
  kpss: 'salon', 'kpss-genel-kultur': 'ciltler', 'kpss-egitim-bilimleri': 'kutuphane',
  tarih: 'antik', 'osmanli-tarihi': 'cami', 'dunya-tarihi': 'kale',
  psikoloji: 'tas', 'kisisel-gelisim': 'dogus', 'populer-psikoloji': 'el',
  saglik: 'sebze', beslenme: 'mutfak', 'spor-ve-yasam': 'yoga2',
  'bilim-ve-felsefe': 'uzay', 'populer-bilim': 'dna', felsefe: 'sutun',
  'gezi-ve-rehber': 'kapadokya', 'gezi-yazilari': 'bavul', 'sehir-rehberleri': 'ege',
  'cizgi-roman': 'gece', 'grafik-roman': 'sehir',
  kirtasiye: 'defter', 'defter-ve-ajanda': 'ajanda', kalem: 'kursun',
  'hobi-ve-oyuncak': 'satranc', yapboz: 'yapboz', 'akil-oyunlari': 'kup',
  'yeni-yila-ozel-indirimler': 'noel', 'cocuk-kitaplarinda-3-al-2-ode': 'ayicik', 'kpss-hazirlik-seti-firsatlari': 'salon',
  'kirtasiyede-kis-firsati': 'kursun', 'cok-satan-romanlar': 'okuma', 'sonbahar-okuma-senligi': 'mevsim',
  'banner-1': 'noel', 'banner-2': 'ayicik', 'banner-3': 'salon', 'banner-4': 'plan', 'banner-5': 'kutuphane',
}

const cache = new Map<string, string>()
function dataUri(name: string): string {
  const cached = cache.get(name)
  if (cached) return cached
  const path = join(PHOTO_DIR, `${name}.jpg`)
  if (!existsSync(path)) throw new Error(`Fotoğraf yok: ${path}`)
  const uri = `data:image/jpeg;base64,${readFileSync(path).toString('base64')}`
  cache.set(name, uri)
  return uri
}

const chosen = new Map<string, string>()
const usage = new Map<string[], number>()

/** Ürün kapağı için dikey fotoğraf (data URI: <img> içindeki SVG dış dosya yükleyemez) */
export function coverPhoto(title: string): string {
  const known = chosen.get(title)
  if (known) return dataUri(known)
  const names = TITLE_RULES.find(([re]) => re.test(title))?.[1]
  if (!names) throw new Error(`"${title}" için fotoğraf kuralı yok`)
  const used = usage.get(names) ?? 0
  usage.set(names, used + 1)
  const name = names[used % names.length] ?? ''
  chosen.set(title, name)
  return dataUri(name)
}

/** Kategori, kampanya ve banner için yatay fotoğraf */
export function widePhoto(slug: string): string {
  const key = WIDE_PHOTOS[slug]
  if (!key) throw new Error(`"${slug}" için geniş fotoğraf tanımı yok`)
  return dataUri(`${key}-genis`)
}
