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
