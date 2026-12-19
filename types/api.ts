/** Express API'nin tüm başarılı yanıtları `{ data }` gövdesiyle döner. */
export interface ApiResponse<T> {
  data: T
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

/** Sayfalamalı liste yanıtı: `{ data: T[], meta }` */
export interface PaginatedResponse<T> {
  data: T[]
  meta: PaginationMeta
}

export type ApiErrorCode = 'BAD_REQUEST' | 'NOT_FOUND' | 'INTERNAL_ERROR'

/** Tüm hata yanıtlarının gövdesi */
export interface ApiErrorBody {
  error: {
    code: ApiErrorCode
    message: string
  }
}
