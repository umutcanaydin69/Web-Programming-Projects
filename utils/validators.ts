/**
 * Form doğrulama kuralları. Her kural geçerse `true`, geçmezse Türkçe hata mesajı döndürür.
 * `values` ikinci parametre olarak tüm formu verir (ör. "şifreler eşleşmeli").
 */
export type ValidationRule<V = unknown, F = Record<string, unknown>> = (value: V, values: F) => true | string

function isEmpty(value: unknown): boolean {
  return value === undefined || value === null || (typeof value === 'string' && value.trim() === '') || value === false
}

const asText = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')
const digitsOf = (value: unknown): string => asText(value).replace(/\D/g, '')

export const rules = {
  required:
    (message = 'Bu alan zorunludur.'): ValidationRule =>
    (value) =>
      isEmpty(value) ? message : true,

  email:
    (message = 'Geçerli bir e-posta adresi girin.'): ValidationRule =>
    (value) =>
      isEmpty(value) || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(asText(value)) ? true : message,

  minLength:
    (min: number, message?: string): ValidationRule =>
    (value) =>
      isEmpty(value) || asText(value).length >= min ? true : (message ?? `En az ${min} karakter olmalı.`),

  maxLength:
    (max: number, message?: string): ValidationRule =>
    (value) =>
      asText(value).length <= max ? true : (message ?? `En fazla ${max} karakter olabilir.`),

  /** En az bir harf ve bir rakam */
  password:
    (message = 'Şifre en az bir harf ve bir rakam içermeli.'): ValidationRule =>
    (value) =>
      isEmpty(value) || (/\p{L}/u.test(asText(value)) && /\d/.test(asText(value))) ? true : message,

  /** Başka bir alanla aynı olmalı (ör. şifre tekrarı) */
  sameAs:
    (field: string, message = 'Alanlar eşleşmiyor.'): ValidationRule =>
    (value, values) =>
      value === values[field] ? true : message,

  /** 05XX XXX XX XX biçiminde Türkiye cep telefonu */
  phone:
    (message = 'Geçerli bir cep telefonu girin (05XX XXX XX XX).'): ValidationRule =>
    (value) =>
      isEmpty(value) || /^0?5\d{9}$/.test(digitsOf(value)) ? true : message,

  postalCode:
    (message = 'Posta kodu 5 haneli olmalı.'): ValidationRule =>
    (value) =>
      isEmpty(value) || /^\d{5}$/.test(asText(value)) ? true : message,

  /** Kart numarası: 16 hane + Luhn kontrolü (kart bilgisi hiçbir yere kaydedilmez) */
  cardNumber:
    (message = 'Geçerli bir kart numarası girin.'): ValidationRule =>
    (value) => {
      const digits = digitsOf(value)
      if (isEmpty(value)) return true
      if (digits.length !== 16) return message
      let sum = 0
      for (let i = 0; i < digits.length; i++) {
        let d = Number(digits[digits.length - 1 - i])
        if (i % 2 === 1) {
          d *= 2
          if (d > 9) d -= 9
        }
        sum += d
      }
      return sum % 10 === 0 ? true : message
    },

  /** AA/YY, geçmiş tarih olamaz */
  cardExpiry:
    (message = 'Son kullanma tarihi geçersiz (AA/YY).', now: Date = new Date()): ValidationRule =>
    (value) => {
      if (isEmpty(value)) return true
      const match = /^(\d{2})\s*\/\s*(\d{2})$/.exec(asText(value))
      if (!match) return message
      const month = Number(match[1])
      const year = 2000 + Number(match[2])
      if (month < 1 || month > 12) return message
      const endOfMonth = new Date(year, month, 1)
      return endOfMonth > now ? true : 'Kartın son kullanma tarihi geçmiş.'
    },

  cvc:
    (message = 'CVC 3 haneli olmalı.'): ValidationRule =>
    (value) =>
      isEmpty(value) || /^\d{3}$/.test(asText(value)) ? true : message,
}
