/**
 * Tarayıcı deposuna güvenli okuma/yazma. Bozuk veya beklenmeyen veri sessizce yok sayılır.
 * Yalnızca istemcide çağrılır (store'ların restore/persist işlemleri).
 */
type StorageKind = 'local' | 'session'

function getStorage(kind: StorageKind): Storage | null {
  if (!import.meta.client) return null
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage
  } catch {
    return null // gizli mod vb. durumlarda depo kapalı olabilir
  }
}

export function readStorage<T>(key: string, isValid: (value: unknown) => value is T, kind: StorageKind = 'local'): T | null {
  const raw = getStorage(kind)?.getItem(key)
  if (!raw) return null
  try {
    const parsed: unknown = JSON.parse(raw)
    return isValid(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function writeStorage(key: string, value: unknown, kind: StorageKind = 'local'): void {
  try {
    getStorage(kind)?.setItem(key, JSON.stringify(value))
  } catch {
    // Depo doluysa veri yalnızca bu oturumda kalır
  }
}

/** Basit tip koruyucular */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function isArrayOf<T>(guard: (item: unknown) => item is T) {
  return (value: unknown): value is T[] => Array.isArray(value) && value.every(guard)
}
