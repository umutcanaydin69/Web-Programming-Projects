/** Statik bilgi sayfalarının (SSG) içerik tipleri ve iletişim formu */

export interface InfoSection {
  /** Sayfa içi bağlantı (#id) */
  id: string
  title: string
  paragraphs?: string[]
  items?: string[]
}

export interface FaqItem {
  question: string
  answer: string
}

export interface FaqGroup {
  id: string
  title: string
  items: FaqItem[]
}

export interface StoreLocation {
  id: string
  name: string
  city: string
  address: string
  phone: string
  hours: string
  services: string[]
}

export type ContactSubject = 'siparis' | 'iade' | 'urun' | 'uyelik' | 'diger'

/** POST /api/contact gövdesi */
export interface ContactRequest {
  name: string
  email: string
  phone?: string
  subject: ContactSubject
  message: string
}

export interface ContactReceipt {
  ticketNo: string
}
