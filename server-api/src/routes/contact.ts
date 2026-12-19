import { randomInt } from 'node:crypto'
import { Router } from 'express'
import type { ApiResponse, ContactReceipt, ContactSubject } from '../../../types/index.js'
import { ApiError } from '../middleware/errors.js'

export const contactRouter = Router()

const SUBJECTS: readonly ContactSubject[] = ['siparis', 'iade', 'urun', 'uyelik', 'diger']

function textField(body: Record<string, unknown>, key: string, label: string, min: number, max: number): string {
  const value = body[key]
  const text = typeof value === 'string' ? value.trim() : ''
  if (text.length < min || text.length > max) {
    throw new ApiError(400, 'BAD_REQUEST', `${label} ${min}–${max} karakter olmalı ("${key}")`)
  }
  return text
}

/**
 * POST /api/contact: iletişim formu. Tarayıcı doğrulaması atlanabileceği için alanlar burada da denetlenir.
 * Eğitim projesi: kişisel veri içerdiğinden mesaj kaydedilmez ve loglanmaz, yalnızca talep numarası döner.
 */
contactRouter.post('/', (req, res) => {
  const raw: unknown = req.body
  if (typeof raw !== 'object' || raw === null) throw new ApiError(400, 'BAD_REQUEST', 'JSON gövdesi bekleniyor')
  const body = raw as Record<string, unknown>

  textField(body, 'name', 'Ad soyad', 3, 80)
  const email = textField(body, 'email', 'E-posta', 5, 120)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new ApiError(400, 'BAD_REQUEST', 'Geçerli bir e-posta adresi girin ("email")')
  if (!SUBJECTS.some((s) => s === body.subject)) throw new ApiError(400, 'BAD_REQUEST', 'Geçersiz konu ("subject")')
  if (body.phone !== undefined && body.phone !== '') {
    const digits = textField(body, 'phone', 'Telefon', 10, 20).replace(/\D/g, '')
    if (!/^0?5\d{9}$/.test(digits)) throw new ApiError(400, 'BAD_REQUEST', 'Geçerli bir cep telefonu girin ("phone")')
  }
  textField(body, 'message', 'Mesaj', 20, 1000)

  const response: ApiResponse<ContactReceipt> = { data: { ticketNo: `KK-${randomInt(100000, 1000000)}` } }
  res.status(201).json(response)
})
