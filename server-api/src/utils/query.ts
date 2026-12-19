import type { PaginatedResponse } from '../../../types/index.js'
import { ApiError } from '../middleware/errors.js'

/** Express sorgu değeri string, dizi veya nesne olabilir; yalnızca ilk string değeri alır. */
export function queryString(value: unknown): string | undefined {
  const v = Array.isArray(value) ? value[0] : value
  if (typeof v !== 'string') return undefined
  const trimmed = v.trim()
  return trimmed === '' ? undefined : trimmed
}

export function queryInt(value: unknown, name: string, opts: { min: number; max: number; fallback: number }): number {
  const raw = queryString(value)
  if (raw === undefined) return opts.fallback
  const n = Number(raw)
  if (!Number.isInteger(n) || n < opts.min || n > opts.max) {
    throw new ApiError(400, 'BAD_REQUEST', `"${name}" ${opts.min} ile ${opts.max} arasında bir tam sayı olmalı`)
  }
  return n
}

export function queryNumber(value: unknown, name: string): number | undefined {
  const raw = queryString(value)
  if (raw === undefined) return undefined
  const n = Number(raw)
  if (!Number.isFinite(n) || n < 0) throw new ApiError(400, 'BAD_REQUEST', `"${name}" sıfır veya pozitif bir sayı olmalı`)
  return n
}

export function queryBoolean(value: unknown, name: string): boolean | undefined {
  const raw = queryString(value)
  if (raw === undefined) return undefined
  if (raw === 'true' || raw === '1') return true
  if (raw === 'false' || raw === '0') return false
  throw new ApiError(400, 'BAD_REQUEST', `"${name}" true veya false olmalı`)
}

export function queryEnum<T extends string>(value: unknown, name: string, allowed: readonly T[]): T | undefined {
  const raw = queryString(value)
  if (raw === undefined) return undefined
  if (!(allowed as readonly string[]).includes(raw)) {
    throw new ApiError(400, 'BAD_REQUEST', `"${name}" şunlardan biri olmalı: ${allowed.join(', ')}`)
  }
  return raw as T
}

export function paginate<T>(items: readonly T[], page: number, limit: number): PaginatedResponse<T> {
  const total = items.length
  const start = (page - 1) * limit
  return {
    data: items.slice(start, start + limit),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  }
}

/** Türkçe karakterleri sadeleştirip küçük harfe çevirir: "Çocuk Kitabı" → "cocuk kitabi" */
export function normalizeText(text: string): string {
  return text
    .toLocaleLowerCase('tr-TR')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .replace(/[âà]/g, 'a')
    .replace(/[îì]/g, 'i')
    .replace(/[ûù]/g, 'u')
}

export function findBySlug<T extends { slug: string }>(list: readonly T[], slug: string, label: string): T {
  const item = list.find((x) => x.slug === slug)
  if (!item) throw new ApiError(404, 'NOT_FOUND', `${label} bulunamadı: ${slug}`)
  return item
}
