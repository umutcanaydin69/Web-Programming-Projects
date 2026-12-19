import type { ErrorRequestHandler, RequestHandler } from 'express'

/** Tüm hata yanıtları aynı gövdeyi kullanır: { error: { code, message } } */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message)
  }
}

export const notFoundHandler: RequestHandler = (req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: `Uç bulunamadı: ${req.method} ${req.path}` } })
}

export const errorHandler: ErrorRequestHandler = (err: unknown, _req, res, _next) => {
  if (err instanceof ApiError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message } })
    return
  }
  // express.json() bozuk gövdede SyntaxError fırlatır: sunucu değil istemci hatasıdır
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ error: { code: 'BAD_REQUEST', message: 'Geçersiz JSON gövdesi' } })
    return
  }
  console.error('[api] Beklenmeyen hata:', err)
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Sunucu hatası' } })
}
