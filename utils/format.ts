/** Saf biçimlendirme yardımcıları (Nuxt tarafından otomatik import edilir). */

const priceFormatter = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** 1234.5 → "1.234,50 TL" */
export function formatPrice(value: number): string {
  return `${priceFormatter.format(value)} TL`
}

/** "2026-12-19" → "19 Aralık 2026" */
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(iso),
  )
}

/** Sepet rozeti gibi dar alanlar için: 120 → "99+" */
export function formatCount(value: number, max = 99): string {
  return value > max ? `${max}+` : String(value)
}

/** Kuruş hassasiyetine yuvarlar (kayan nokta hatalarını önler: 0.1 + 0.2) */
export function roundPrice(value: number): number {
  return Math.round(value * 100) / 100
}

/** Sipariş zamanı: "19 Aralık 2026 21:05" (Türkiye saati) */
export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Istanbul',
  }).format(new Date(iso))
}

/** Herkese açık yorumlarda soyadı saklanmaz: "Ayşe Nur Kaya" → "Ayşe Nur K." */
export function publicName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  const last = parts.length > 1 ? parts.pop() : undefined
  return [...parts, last && `${last.charAt(0).toLocaleUpperCase('tr-TR')}.`].filter(Boolean).join(' ') || 'Kullanıcı'
}

/** "5321234567" → "0532 123 45 67" */
export function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '').replace(/^0?/, '0')
  return digits.replace(/^(\d{4})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4')
}

/** Yazarken kart numarasını dörderli gruplar */
export function formatCardNumber(value: string): string {
  return value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ')
}

/** Yazarken "1228" → "12/28" */
export function formatCardExpiry(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}
