/**
 * Örnek veri üreteci: server-api/data/*.json ve public/images/** altındaki SVG görselleri üretir.
 * Görsellerin içindeki fotoğraflar serbest lisanslıdır (photos.ts). Tüm ürün, yazar ve yayınevi adları KURMACADIR; bkmkitap.com'dan hiçbir veri alınmaz.
 * Sabit tohumlu (seeded) rastgelelik kullanır: her çalıştırmada aynı çıktı oluşur.
 *
 * Çalıştırma: npm run data:generate
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type {
  Author,
  Banner,
  BookDetails,
  Campaign,
  Category,
  EntityRef,
  Product,
  ProductType,
  ProductVariant,
  Publisher,
  Review,
} from '../../types/index.js'
import { coverPhoto, widePhoto } from './photos.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const DATA_DIR = join(ROOT, 'server-api', 'data')
const IMG_DIR = join(ROOT, 'public', 'images')
const TODAY = new Date('2026-12-19T00:00:00Z')

// ---------- Rastgelelik yardımcıları ----------
function mulberry32(seed: number): () => number {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = mulberry32(20261219)
const int = (min: number, max: number): number => Math.floor(rand() * (max - min + 1)) + min
function pick<T>(list: readonly T[]): T {
  const item = list[Math.floor(rand() * list.length)]
  if (item === undefined) throw new Error('Boş listeden seçim yapılamaz')
  return item
}
function shuffle<T>(list: readonly T[]): T[] {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    const a = copy[i] as T
    copy[i] = copy[j] as T
    copy[j] = a
  }
  return copy
}

// ---------- Metin yardımcıları ----------
const TR_MAP: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', i̇: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' }
function slugify(text: string): string {
  return text
    .toLocaleLowerCase('tr-TR')
    .replace(/[çğıöşüâîû]|i̇/g, (ch) => TR_MAP[ch] ?? ch)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
const escapeXml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
function hashHue(text: string): number {
  let h = 0
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) % 360
  return h
}
function wrap(text: string, max: number): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    if ((line + ' ' + word).trim().length > max && line) {
      lines.push(line)
      line = word
    } else line = (line + ' ' + word).trim()
  }
  if (line) lines.push(line)
  return lines
}
const isoDate = (d: Date): string => d.toISOString().slice(0, 10)
function daysAgo(days: number): string {
  return isoDate(new Date(TODAY.getTime() - days * 86_400_000))
}

// ---------- SVG üreticiler ----------
function textLines(lines: string[], x: number, y: number, size: number, color: string, weight = 700, anchor = 'middle'): string {
  return lines
    .map(
      (l, i) =>
        `<text x="${x}" y="${y + i * size * 1.25}" font-family="Poppins, Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${escapeXml(l)}</text>`,
    )
    .join('')
}
/** Üç kapak düzeni: aynı fotoğrafı kullanan kitaplar da birbirinden farklı görünsün */
function bookCoverSvg(title: string, author: string, publisher: string, hue: number): string {
  const photo = coverPhoto(title)
  const image = (x: number, y: number, w: number, h: number) =>
    `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><image href="${photo}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/></svg>`
  const lines = wrap(title, 16)
  const layouts = [
    // Tam sayfa fotoğraf, altta koyu geçiş
    () => `${image(0, 0, 400, 600)}
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.35" stop-color="#000" stop-opacity="0"/><stop offset="0.75" stop-color="hsl(${hue} 45% 10%)" stop-opacity="0.88"/></linearGradient></defs>
<rect width="400" height="600" fill="url(#g)"/>
${textLines(lines, 200, 500 - (lines.length - 1) * 42, 34, '#fff')}
${textLines([author], 200, 540, 19, '#fff', 500)}
${textLines([publisher], 200, 576, 14, '#fff', 400)}`,
    // Üstte renkli başlık alanı, altta fotoğraf
    () => `<rect width="400" height="600" fill="hsl(${hue} 50% 26%)"/>
${image(0, 250, 400, 350)}
${textLines([author], 200, 46, 18, '#fff', 500)}
${textLines(lines, 200, 150 - (lines.length - 1) * 20, 33, '#fff')}
<rect y="560" width="400" height="40" fill="hsl(${hue} 50% 18%)" opacity="0.85"/>
${textLines([publisher], 200, 585, 14, '#fff', 400)}`,
    // Açık zemin, çerçeveli fotoğraf
    () => `<rect width="400" height="600" fill="hsl(${hue} 35% 94%)"/>
${image(40, 40, 320, 320)}
${textLines(lines, 200, 430 - (lines.length - 1) * 8, 31, `hsl(${hue} 55% 22%)`)}
${textLines([author], 200, 542, 18, '#444', 500)}
${textLines([publisher], 200, 576, 14, '#666', 400)}`,
  ]
  const layout = layouts[hue % layouts.length] ?? layouts[0]
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="400" height="600">
${layout?.()}
<rect width="10" height="600" fill="#000" opacity="0.12"/>
</svg>`
}
function backCoverSvg(title: string, hue: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="400" height="600">
<rect width="400" height="600" fill="hsl(${hue} 40% 92%)"/>
<rect x="40" y="60" width="320" height="300" rx="8" fill="hsl(${hue} 40% 85%)"/>
${textLines(['Arka Kapak'], 200, 130, 22, `hsl(${hue} 50% 30%)`)}
${textLines(wrap(title, 22), 200, 190, 18, `hsl(${hue} 50% 25%)`, 500)}
<rect x="130" y="470" width="140" height="70" fill="#fff"/>
${Array.from({ length: 24 }, (_, i) => `<rect x="${136 + i * 5.4}" y="478" width="${i % 3 === 0 ? 3 : 1.5}" height="50" fill="#222"/>`).join('')}
</svg>`
}
function productSvg(title: string, brand: string, zoom: boolean): string {
  // İkinci görsel aynı fotoğrafın yakın planıdır
  const view = zoom ? '100 150 200 225' : '0 60 400 450'
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="400" height="600">
<rect width="400" height="600" fill="#fff"/>
<svg y="0" width="400" height="450" viewBox="${view}"><image href="${coverPhoto(title)}" width="400" height="600" preserveAspectRatio="xMidYMid slice"/></svg>
${textLines(wrap(title, 24), 200, 495, 23, '#333')}
${textLines([brand], 200, 575, 16, '#666', 500)}
</svg>`
}
function wideSvg(slug: string, w: number, h: number, title: string, subtitle: string): string {
  const size = w > 700 ? 52 : 34
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#10131a" stop-opacity="0.82"/><stop offset="0.75" stop-color="#10131a" stop-opacity="0.12"/></linearGradient></defs>
<image href="${widePhoto(slug)}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>
<rect width="${w}" height="${h}" fill="url(#g)"/>
${textLines(wrap(title, w > 700 ? 28 : 18), w * 0.07, h * 0.42, size, '#fff', 700, 'start')}
${textLines(wrap(subtitle, w > 700 ? 50 : 30), w * 0.07, h * 0.42 + size * 1.25 * wrap(title, w > 700 ? 28 : 18).length + 10, size * 0.42, '#fff', 400, 'start')}
</svg>`
}
function logoSvg(name: string, hue: number): string {
  const initials = name.split(' ').slice(0, 2).map((w) => w[0]).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 150" width="300" height="150">
<rect width="300" height="150" fill="#fff"/>
<circle cx="60" cy="75" r="38" fill="hsl(${hue} 55% 42%)"/>
${textLines([initials], 60, 87, 32, '#fff')}
${textLines(wrap(name, 16), 112, 70, 18, '#333', 600, 'start')}
</svg>`
}
function avatarSvg(name: string, hue: number): string {
  const initials = name.split(' ').map((w) => w[0]).join('').slice(0, 2)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
<rect width="200" height="200" fill="hsl(${hue} 45% 88%)"/>
<circle cx="100" cy="80" r="38" fill="hsl(${hue} 45% 60%)"/>
<path d="M30 200c10-50 45-70 70-70s60 20 70 70z" fill="hsl(${hue} 45% 60%)"/>
${textLines([initials], 100, 93, 30, '#fff')}
</svg>`
}

const files: Array<{ path: string; content: string }> = []
const addImage = (rel: string, content: string): string => {
  files.push({ path: join(IMG_DIR, rel), content })
  return `/images/${rel.replace(/\\/g, '/')}`
}

// ---------- Kategoriler ----------
interface CatSeed {
  name: string
  type: ProductType
  description: string
  children: Array<{ name: string; count: number; pre: string[]; post: string[] }>
}
const CATEGORY_SEEDS: CatSeed[] = [
  {
    name: 'Edebiyat', type: 'book', description: 'Roman, öykü, şiir ve denemelerden oluşan edebiyat seçkisi.',
    children: [
      { name: 'Roman', count: 12, pre: ['Kayıp', 'Son', 'Sessiz', 'Uzak', 'Kırmızı', 'Yarım', 'Gizli', 'Eski', 'Rüzgârlı', 'Unutulmuş'], post: ['Mektuplar', 'Şehir', 'Bahçe', 'Liman', 'Kuyu', 'Köprü', 'Kış', 'Ev', 'Ada', 'Saat'] },
      { name: 'Öykü', count: 6, pre: ['Akşamüstü', 'Kıyıda', 'Pencere', 'Tren', 'Yağmur'], post: ['Öyküleri', 'Hikâyeleri', 'Defteri', 'Notları'] },
      { name: 'Şiir', count: 5, pre: ['Gökyüzü', 'Mavi', 'Gece', 'Kuş', 'Toprak'], post: ['Şiirleri', 'Dizeleri', 'Türküsü', 'Sesi'] },
      { name: 'Deneme', count: 5, pre: ['Okumak', 'Yazmak', 'Yürümek', 'Beklemek', 'Hatırlamak'], post: ['Üzerine', 'Üstüne Notlar', 'Hakkında', 've Zaman'] },
    ],
  },
  {
    name: 'Çocuk', type: 'book', description: 'Okul öncesinden ilk gençliğe çocuk kitapları.',
    children: [
      { name: 'Masal', count: 6, pre: ['Uykucu', 'Meraklı', 'Cesur', 'Küçük', 'Neşeli', 'Sihirli'], post: ['Tavşan', 'Ayıcık', 'Bulut', 'Fil', 'Ejderha', 'Kaplumbağa'] },
      { name: 'İlk Okuma', count: 5, pre: ['Ali ile', 'Ece ile', 'Can ile', 'Defne ile', 'Mert ile'], post: ['Okul Yolu', 'Parkta Bir Gün', 'Kayıp Top', 'Yaz Tatili', 'Bahçe Partisi'] },
      { name: 'Boyama ve Etkinlik', count: 4, pre: ['Hayvanlar', 'Mevsimler', 'Uzay', 'Deniz'], post: ['Boyama Kitabı', 'Etkinlik Kitabı', 'Çıkartmalı Etkinlik'] },
    ],
  },
  {
    name: 'Eğitim', type: 'book', description: 'Okula yardımcı kaynaklar ve yabancı dil kitapları.',
    children: [
      { name: 'Okula Yardımcı', count: 5, pre: ['4. Sınıf', '5. Sınıf', '6. Sınıf', '7. Sınıf', '8. Sınıf'], post: ['Matematik Soru Bankası', 'Türkçe Konu Anlatımı', 'Fen Bilimleri Deneme', 'Sosyal Bilgiler Kitabı'] },
      { name: 'Yabancı Dil', count: 4, pre: ['Adım Adım', 'Pratik', 'Temel', 'Günlük'], post: ['İngilizce', 'Almanca', 'İspanyolca', 'İngilizce Gramer'] },
    ],
  },
  {
    name: 'KPSS', type: 'book', description: 'KPSS hazırlık kitapları, soru bankaları ve denemeler.',
    children: [
      { name: 'KPSS Genel Kültür', count: 5, pre: ['KPSS Tarih', 'KPSS Coğrafya', 'KPSS Vatandaşlık', 'KPSS Güncel Bilgiler', 'KPSS Genel Kültür'], post: ['Soru Bankası 2027', 'Konu Anlatımı 2027', 'Çıkmış Sorular 2027', 'Deneme Seti 2027'] },
      { name: 'KPSS Eğitim Bilimleri', count: 4, pre: ['KPSS Gelişim Psikolojisi', 'KPSS Öğrenme Psikolojisi', 'KPSS Program Geliştirme', 'KPSS Ölçme Değerlendirme'], post: ['Soru Bankası 2027', 'Konu Anlatımı 2027', 'Cep Kitabı 2027'] },
    ],
  },
  {
    name: 'Tarih', type: 'book', description: 'Yakın ve uzak geçmişe dair araştırma ve anlatılar.',
    children: [
      { name: 'Osmanlı Tarihi', count: 5, pre: ['Kuruluştan Çöküşe', 'Saray ve Şehir', 'Bir İmparatorluğun', 'Kervan Yolları', 'Lale Devrinde'], post: ['Osmanlı', 'Gündelik Hayat', 'Ekonomi', 'Sanat ve Toplum'] },
      { name: 'Dünya Tarihi', count: 4, pre: ['Kısa', 'Resimli', 'Küresel', 'Yeni Bir'], post: ['Dünya Tarihi', 'Antik Çağlar Tarihi', 'Orta Çağ Tarihi', 'Keşifler Tarihi'] },
    ],
  },
  {
    name: 'Psikoloji', type: 'book', description: 'Kişisel gelişim ve popüler psikoloji kitapları.',
    children: [
      { name: 'Kişisel Gelişim', count: 6, pre: ['Küçük Adımlar', 'Sakin Zihin', 'Odaklanmak', 'Yeniden Başlamak', 'Alışkanlıklar', 'Zamanı Yönetmek'], post: ['Rehberi', 'Kitabı', 'Sanatı', 'Üzerine'] },
      { name: 'Popüler Psikoloji', count: 4, pre: ['Duyguların', 'Belleğin', 'Kararların', 'İlişkilerin'], post: ['Dili', 'Haritası', 'Psikolojisi', 'Gizli Yüzü'] },
    ],
  },
  {
    name: 'Sağlık', type: 'book', description: 'Beslenme, spor ve sağlıklı yaşam kitapları.',
    children: [
      { name: 'Beslenme', count: 4, pre: ['Mevsiminde', 'Dengeli', 'Akdeniz Usulü', 'Pratik'], post: ['Beslenme', 'Sofralar', 'Mutfak', 'Tarifler'] },
      { name: 'Spor ve Yaşam', count: 3, pre: ['Evde', 'Her Gün', 'Yeni Başlayanlar İçin'], post: ['Yoga', 'Koşu', 'Esneme Hareketleri'] },
    ],
  },
  {
    name: 'Bilim ve Felsefe', type: 'book', description: 'Popüler bilim ve felsefeye giriş kitapları.',
    children: [
      { name: 'Popüler Bilim', count: 5, pre: ['Evrenin', 'Atomun', 'Genlerin', 'Beynin', 'Zamanın'], post: ['Kısa Tarihi', 'Hikâyesi', 'Sırları', 'Dili'] },
      { name: 'Felsefe', count: 4, pre: ['Felsefeye', 'Etiğe', 'Mantığa', 'Varlığa'], post: ['Giriş', 'İlk Adım', 'Kısa Bir Bakış'] },
    ],
  },
  {
    name: 'Gezi ve Rehber', type: 'book', description: 'Gezi yazıları ve şehir rehberleri.',
    children: [
      { name: 'Gezi Yazıları', count: 3, pre: ['Bavulumda', 'Yollarda', 'Rotasız'], post: ['Bir Yıl', 'Notlar', 'Kıtalar'] },
      { name: 'Şehir Rehberleri', count: 3, pre: ['Adım Adım', 'Cep', 'Hafta Sonu'], post: ['İstanbul', 'Kapadokya', 'Ege Kıyıları'] },
    ],
  },
  {
    name: 'Çizgi Roman', type: 'book', description: 'Yerli ve yabancı çizgi romanlar, grafik romanlar.',
    children: [
      { name: 'Grafik Roman', count: 4, pre: ['Gölge', 'Demir', 'Yıldız', 'Gece'], post: ['Bekçisi', 'Avcıları', 'Muhafızı', 'Şehri'] },
    ],
  },
  {
    name: 'Kırtasiye', type: 'stationery', description: 'Defter, ajanda, kalem ve ofis ürünleri.',
    children: [
      { name: 'Defter ve Ajanda', count: 5, pre: ['Spiralli', 'Çizgili', 'Kareli', 'Noktalı', 'Sert Kapak'], post: ['Defter A4', 'Defter A5', 'Ajanda 2027', 'Not Defteri', 'Haftalık Planlayıcı'] },
      { name: 'Kalem', count: 4, pre: ['Jel', 'Kurşun', 'Keçeli', 'Fosforlu'], post: ['Kalem Seti', 'Kalem 12\'li', 'Kalem 6\'lı'] },
    ],
  },
  {
    name: 'Hobi ve Oyuncak', type: 'hobby', description: 'Yapboz, akıl oyunları ve hobi ürünleri.',
    children: [
      { name: 'Yapboz', count: 4, pre: ['Gün Batımı', 'Dünya Haritası', 'Orman', 'Kış Köyü'], post: ['Yapboz 500 Parça', 'Yapboz 1000 Parça', 'Yapboz 100 Parça'] },
      { name: 'Akıl Oyunları', count: 3, pre: ['Ahşap', 'Manyetik', 'Cep Boy'], post: ['Zekâ Küpü', 'Labirent Oyunu', 'Strateji Oyunu'] },
    ],
  },
]

const categories: Category[] = []
let catSeq = 1
const leafSeeds: Array<{ cat: Category; parent: Category; type: ProductType } & CatSeed['children'][number]> = []
for (const seed of CATEGORY_SEEDS) {
  const slug = slugify(seed.name)
  const parent: Category = {
    id: `cat-${catSeq++}`, slug, name: seed.name, parentId: null, description: seed.description,
    image: addImage(`categories/${slug}.svg`, wideSvg(slug, 600, 400, seed.name, seed.description)),
    productCount: 0,
  }
  categories.push(parent)
  for (const child of seed.children) {
    const childSlug = slugify(child.name)
    const cat: Category = {
      id: `cat-${catSeq++}`, slug: childSlug, name: child.name, parentId: parent.id,
      description: `${child.name} kategorisindeki ürünler.`,
      image: addImage(`categories/${childSlug}.svg`, wideSvg(childSlug, 600, 400, child.name, seed.name)),
      productCount: 0,
    }
    categories.push(cat)
    leafSeeds.push({ ...child, cat, parent, type: seed.type })
  }
}

// ---------- Yayınevleri (kurmaca) ----------
const PUBLISHER_SEEDS: Array<{ name: string; city: string; focus: string }> = [
  { name: 'Kuzey Yıldızı Yayınları', city: 'İstanbul', focus: 'edebiyat' },
  { name: 'Mavi Kalem Yayınevi', city: 'İstanbul', focus: 'edebiyat' },
  { name: 'Çınaraltı Kitap', city: 'Ankara', focus: 'genel' },
  { name: 'Pergel Yayıncılık', city: 'İzmir', focus: 'genel' },
  { name: 'Ada Çocuk Yayınları', city: 'İstanbul', focus: 'cocuk' },
  { name: 'Sarmaşık Yayınları', city: 'Eskişehir', focus: 'genel' },
  { name: 'Basamak Akademi Yayınları', city: 'Ankara', focus: 'egitim' },
  { name: 'Rota Kitap', city: 'Bursa', focus: 'genel' },
  { name: 'Defterhane', city: 'İstanbul', focus: 'kirtasiye' },
  { name: 'Oyun Atölyesi', city: 'İzmir', focus: 'hobi' },
]
const publishers: Publisher[] = PUBLISHER_SEEDS.map((p, i) => {
  const slug = slugify(p.name)
  return {
    id: `pub-${i + 1}`, slug, name: p.name, city: p.city, foundedYear: int(1965, 2015),
    description: `${p.name}, ${p.city} merkezli kurmaca bir yayınevi/marka örneğidir. Bu proje için üretilmiştir.`,
    logo: addImage(`publishers/${slug}.svg`, logoSvg(p.name, hashHue(slug))),
    productCount: 0,
  }
})
const pubByFocus = (focus: string): Publisher[] =>
  publishers.filter((_, i) => PUBLISHER_SEEDS[i]?.focus === focus)

// ---------- Yazarlar (kurmaca) ----------
const FIRST = ['Elif', 'Deniz', 'Selin', 'Kerem', 'Ayşe', 'Mehmet', 'Zeynep', 'Emre', 'Nazlı', 'Burak', 'Ece', 'Okan', 'Derya', 'Tolga', 'Melis', 'Kaan', 'Sevgi', 'Arda', 'İpek', 'Cem', 'Leyla', 'Onur', 'Gizem', 'Sinan']
const LAST = ['Karaçam', 'Akyol', 'Tunalı', 'Erdemir', 'Yücesoy', 'Ilgaz', 'Sönmezler', 'Kayalar', 'Demirtaş', 'Aksoylu', 'Bayramoğlu', 'Ertunç', 'Gökdere', 'Uzunyayla', 'Çetinkaya', 'Özbilgin', 'Sarıhan', 'Tekinalp', 'Ulusoy', 'Varlıklı', 'Yazıcıoğlu', 'Zorlutuna', 'Altınbaş', 'Bilgesu']
const authors: Author[] = FIRST.map((first, i) => {
  const name = `${first} ${LAST[i] ?? 'Yılmaz'}`
  const slug = slugify(name)
  return {
    id: `aut-${i + 1}`, slug, name, birthYear: int(1950, 1995), nationality: 'Türkiye',
    bio: `${name}, bu proje için oluşturulmuş kurmaca bir yazardır. Eserlerinde gündelik hayatı sade bir dille anlatır.`,
    photo: addImage(`authors/${slug}.svg`, avatarSvg(name, hashHue(slug))),
    productCount: 0,
  }
})
const toRef = (x: { id: string; slug: string; name: string }): EntityRef => ({ id: x.id, slug: x.slug, name: x.name })

// ---------- Ürünler ----------
const DESCRIPTIONS: Record<ProductType, string[]> = {
  book: [
    'Akıcı anlatımı ve güçlü karakterleriyle okuru ilk sayfadan yakalayan bir eser.',
    'Yazarın yıllar süren çalışmasının ürünü olan bu kitap, konusuna yeni bir bakış açısı getiriyor.',
    'Sade dili ve özenli kurgusuyla her yaştan okura hitap eden bir kitap.',
    'Hem keyifli bir okuma hem de üzerine düşündüren sorular sunan bir çalışma.',
  ],
  stationery: [
    'Günlük kullanım için tasarlanmış dayanıklı ve şık bir kırtasiye ürünü.',
    'Okul, ofis ve ev için kullanışlı; kaliteli malzemeden üretilmiştir.',
  ],
  hobby: [
    'Boş zamanları keyifli ve öğretici hale getiren bir hobi ürünü.',
    'Aileyle birlikte oynanabilecek, dikkat ve sabır geliştiren bir ürün.',
  ],
}
const COLORS: Array<{ label: string; swatch: string }> = [
  { label: 'Kırmızı', swatch: '#d62828' }, { label: 'Lacivert', swatch: '#1d3557' },
  { label: 'Yeşil', swatch: '#2a9d8f' }, { label: 'Siyah', swatch: '#222222' }, { label: 'Pembe', swatch: '#e5989b' },
]
const DISCOUNTS = [0, 0, 10, 15, 20, 20, 25, 30, 35, 40] as const

function isbn13(): string {
  const digits = [9, 7, 8, 6, 0, 5, ...Array.from({ length: 6 }, () => int(0, 9))]
  const sum = digits.reduce((acc, d, i) => acc + d * (i % 2 === 0 ? 1 : 3), 0)
  return [...digits, (10 - (sum % 10)) % 10].join('')
}
const money = (n: number): number => Math.round(n * 100) / 100

const products: Product[] = []
const usedSlugs = new Set<string>()
const authorQueue: Author[] = []
const nextAuthor = (): Author => {
  if (authorQueue.length === 0) authorQueue.push(...shuffle(authors))
  const a = authorQueue.pop()
  if (!a) throw new Error('Yazar yok')
  return a
}

let prodSeq = 1
for (const leaf of leafSeeds) {
  const titles = shuffle(leaf.pre.flatMap((a) => leaf.post.map((b) => `${a} ${b}`)))
  for (let n = 0; n < leaf.count; n++) {
    const title = titles[n] ?? `${leaf.cat.name} ${n + 1}`
    let slug = slugify(title)
    while (usedSlugs.has(slug)) slug = `${slug}-${prodSeq}`
    usedSlugs.add(slug)

    const topSlug = leaf.parent.slug
    let publisher: Publisher
    if (leaf.type === 'stationery') publisher = pick(pubByFocus('kirtasiye'))
    else if (leaf.type === 'hobby') publisher = pick(pubByFocus('hobi'))
    else if (topSlug === 'cocuk') publisher = pick(pubByFocus('cocuk'))
    else if (topSlug === 'kpss' || topSlug === 'egitim') publisher = pick(pubByFocus('egitim'))
    else if (topSlug === 'edebiyat') publisher = pick([...pubByFocus('edebiyat'), ...pubByFocus('genel')])
    else publisher = pick(pubByFocus('genel'))

    const productAuthors: Author[] = []
    if (leaf.type === 'book') {
      productAuthors.push(nextAuthor())
      if (rand() < 0.12) {
        const second = nextAuthor()
        if (second.id !== productAuthors[0]?.id) productAuthors.push(second)
      }
    }

    const range = leaf.type === 'book' ? [90, 650] : leaf.type === 'stationery' ? [40, 400] : [150, 900]
    const listPrice = Math.round(int(range[0] ?? 0, range[1] ?? 0) / 10) * 10 - 0.1
    const discountRate = pick(DISCOUNTS)
    const price = money(listPrice * (1 - discountRate / 100))
    const stock = rand() < 0.08 ? 0 : int(3, 250)

    const variants: ProductVariant[] = []
    if (leaf.type === 'book' && rand() < 0.3) {
      variants.push({ id: `${slug}-karton`, kind: 'binding', label: 'Karton Kapak', priceDelta: 0, stock })
      variants.push({ id: `${slug}-ciltli`, kind: 'binding', label: 'Ciltli', priceDelta: 60, stock: Math.min(stock, int(0, 40)) })
    } else if (leaf.type === 'stationery') {
      for (const c of shuffle(COLORS).slice(0, int(2, 4))) {
        variants.push({ id: `${slug}-${slugify(c.label)}`, kind: 'color', label: c.label, priceDelta: 0, stock: int(0, 80), swatch: c.swatch })
      }
    }

    const hue = hashHue(slug)
    const authorName = productAuthors.map((a) => a.name).join(', ')
    const images =
      leaf.type === 'book'
        ? [
            addImage(`products/${slug}-1.svg`, bookCoverSvg(title, authorName, publisher.name, hue)),
            addImage(`products/${slug}-2.svg`, backCoverSvg(title, hue)),
          ]
        : [
            addImage(`products/${slug}-1.svg`, productSvg(title, publisher.name, false)),
            addImage(`products/${slug}-2.svg`, productSvg(title, publisher.name, true)),
          ]

    const publishedDaysAgo = rand() < 0.2 ? int(1, 60) : int(61, 2500)
    const salesCount = int(0, 5000)
    const bookDetails: BookDetails | undefined =
      leaf.type === 'book'
        ? {
            isbn: isbn13(), pageCount: int(48, 640), language: 'Türkçe', coverType: 'Karton Kapak',
            paperType: pick(['2. Hamur', 'Şamua', '1. Hamur']), dimensions: pick(['13,5 x 21 cm', '16 x 24 cm', '19,5 x 27,5 cm']),
            edition: int(1, 15),
          }
        : undefined

    const tags: string[] = []
    if (publishedDaysAgo <= 60) tags.push('yeni')
    if (salesCount >= 3500) tags.push('cok-satan')
    if (discountRate >= 30) tags.push('super-indirim')

    const product: Product = {
      id: `p-${String(prodSeq).padStart(3, '0')}`, slug, title, type: leaf.type,
      category: toRef(leaf.cat), categoryPath: [leaf.parent.slug, leaf.cat.slug],
      publisher: toRef(publisher), authors: productAuthors.map(toRef),
      price, listPrice, discountRate, stock, images,
      description: `${pick(DESCRIPTIONS[leaf.type])} ${pick(DESCRIPTIONS[leaf.type])}`,
      rating: 0, reviewCount: 0, salesCount, publishedAt: daysAgo(publishedDaysAgo), tags, variants,
    }
    if (bookDetails) product.bookDetails = bookDetails
    products.push(product)
    prodSeq++
  }
}

// ---------- Örnek yorumlar (rating ve reviewCount buradan hesaplanır) ----------
const REVIEWERS = ['Ahmet K.', 'Büşra T.', 'Cansu D.', 'Doğan A.', 'Esra Y.', 'Furkan S.', 'Gamze Ö.', 'Hakan B.', 'Irmak E.', 'Kübra M.']
const REVIEW_TEXTS: Record<number, Array<{ title: string; comment: string }>> = {
  5: [
    { title: 'Kesinlikle tavsiye ederim', comment: 'Beklentimin çok üzerindeydi, elime aldığım gibi bitirdim.' },
    { title: 'Harika', comment: 'Paketleme özenliydi, ürün tam anlatıldığı gibi.' },
    { title: 'Çok beğendim', comment: 'Hediye olarak aldım, çok beğenildi.' },
  ],
  4: [
    { title: 'Güzel', comment: 'Genel olarak memnun kaldım, fiyatına göre gayet iyi.' },
    { title: 'Başarılı', comment: 'Birkaç küçük eksik dışında keyifle kullandım.' },
  ],
  3: [{ title: 'Fena değil', comment: 'Ortalama bir ürün, beklentimi tam karşılamadı.' }],
  2: [{ title: 'Beklediğim gibi değil', comment: 'Açıklamadaki kadar iyi bulmadım.' }],
}
const reviews: Review[] = []
let revSeq = 1
for (const p of products) {
  if (rand() < 0.25) continue
  const count = int(1, 6)
  let total = 0
  for (let i = 0; i < count; i++) {
    const r = pick([5, 5, 5, 4, 4, 4, 3, 2])
    const text = pick(REVIEW_TEXTS[r] ?? [])
    total += r
    reviews.push({
      id: `r-${revSeq++}`, productId: p.id, productSlug: p.slug, productTitle: p.title,
      userId: `seed-user-${int(1, 10)}`, userName: pick(REVIEWERS), rating: r,
      title: text.title, comment: text.comment, createdAt: daysAgo(int(1, 400)),
    })
  }
  p.reviewCount = count
  p.rating = Math.round((total / count) * 10) / 10
}

// ---------- Kampanyalar ----------
const byTop = (slug: string): Product[] => products.filter((p) => p.categoryPath[0] === slug)
const CAMPAIGN_SEEDS: Array<{ title: string; description: string; badge: string; startsAt: string; endsAt: string; products: Product[] }> = [
  { title: 'Yeni Yıla Özel İndirimler', description: 'Yılın son günlerine özel seçili kitaplarda büyük indirim.', badge: 'Yılbaşı Fırsatı', startsAt: '2026-12-01', endsAt: '2027-01-05', products: products.filter((p) => p.discountRate >= 25) },
  { title: 'Çocuk Kitaplarında 3 Al 2 Öde', description: 'Tüm çocuk kitaplarında sepette 3 al 2 öde fırsatı.', badge: '3 Al 2 Öde', startsAt: '2026-12-10', endsAt: '2027-01-31', products: byTop('cocuk') },
  { title: 'KPSS Hazırlık Seti Fırsatları', description: 'KPSS 2027 hazırlık kitaplarında avantajlı fiyatlar.', badge: 'KPSS Fırsatı', startsAt: '2026-11-15', endsAt: '2027-02-28', products: [...byTop('kpss'), ...byTop('egitim')] },
  { title: 'Kırtasiyede Kış Fırsatı', description: 'Defter, ajanda ve kalemlerde kış indirimi.', badge: 'Kış Fırsatı', startsAt: '2026-12-01', endsAt: '2027-01-15', products: byTop('kirtasiye') },
  { title: 'Çok Satan Romanlar', description: 'Okurların en çok tercih ettiği romanlar bir arada.', badge: 'Çok Satan', startsAt: '2026-10-01', endsAt: '2027-03-31', products: [...byTop('edebiyat')].sort((a, b) => b.salesCount - a.salesCount).slice(0, 14) },
  { title: 'Sonbahar Okuma Şenliği', description: 'Sona ermiş örnek kampanya (durum filtresini göstermek için).', badge: 'Sona Erdi', startsAt: '2026-09-01', endsAt: '2026-11-30', products: [...byTop('tarih'), ...byTop('bilim-ve-felsefe')] },
]
const campaigns: Campaign[] = CAMPAIGN_SEEDS.map((c, i) => {
  const slug = slugify(c.title)
  return {
    id: `cmp-${i + 1}`, slug, title: c.title, description: c.description, badge: c.badge,
    startsAt: c.startsAt, endsAt: c.endsAt, productIds: c.products.map((p) => p.id),
    image: addImage(`campaigns/${slug}.svg`, wideSvg(slug, 800, 400, c.title, c.description)),
  }
})

// ---------- Bannerlar ----------
const BANNER_SEEDS: Array<{ title: string; subtitle: string; href: string; cta: string }> = [
  { title: 'Yeni Yıla Kitapla Gir', subtitle: 'Seçili kitaplarda %40\'a varan indirim', href: '/kampanyalar/yeni-yila-ozel-indirimler', cta: 'Fırsatları Gör' },
  { title: 'Çocuk Kitaplarında 3 Al 2 Öde', subtitle: 'Masallar, ilk okuma ve etkinlik kitapları', href: '/kampanyalar/cocuk-kitaplarinda-3-al-2-ode', cta: 'Hemen İncele' },
  { title: 'KPSS 2027 Hazırlık', subtitle: 'Soru bankaları ve denemeler bir arada', href: '/kategori/kpss', cta: 'Kitaplara Göz At' },
  { title: 'Kırtasiyede Kış Fırsatı', subtitle: '2027 ajandaları raflarda', href: '/kampanyalar/kirtasiyede-kis-firsati', cta: 'Alışverişe Başla' },
  { title: 'Ayın Yeni Çıkanları', subtitle: 'Edebiyattan bilime en yeni kitaplar', href: '/kategori/edebiyat?sort=newest', cta: 'Yenileri Keşfet' },
]
const banners: Banner[] = BANNER_SEEDS.map((b, i) => {
  const key = `banner-${i + 1}`
  return {
    id: key, title: b.title, subtitle: b.subtitle, href: b.href, cta: b.cta, order: i + 1,
    image: addImage(`banners/${key}.svg`, wideSvg(key, 1200, 400, b.title, b.subtitle)),
    imageMobile: addImage(`banners/${key}-mobil.svg`, wideSvg(key, 600, 400, b.title, b.subtitle)),
  }
})

// ---------- Yaz ----------
for (const sub of ['products', 'categories', 'publishers', 'authors', 'campaigns', 'banners']) {
  rmSync(join(IMG_DIR, sub), { recursive: true, force: true })
  mkdirSync(join(IMG_DIR, sub), { recursive: true })
}
for (const f of files) writeFileSync(f.path, f.content)

mkdirSync(DATA_DIR, { recursive: true })
const out: Record<string, unknown> = { categories, publishers, authors, products, reviews, campaigns, banners }
for (const [name, value] of Object.entries(out)) {
  writeFileSync(join(DATA_DIR, `${name}.json`), JSON.stringify(value, null, 2) + '\n')
}
console.log(
  `[data] ${products.length} ürün, ${categories.length} kategori (${CATEGORY_SEEDS.length} ana), ${publishers.length} yayınevi, ` +
    `${authors.length} yazar, ${reviews.length} yorum, ${campaigns.length} kampanya, ${banners.length} banner, ${files.length} görsel`,
)
